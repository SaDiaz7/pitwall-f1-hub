import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  BookOpen,
  CalendarDays,
  ChevronDown,
  UserRound,
  Flag,
  Gauge,
  Gift,
  GraduationCap,
  Home,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Lock,
  LogIn,
  LogOut,
  Medal,
  Newspaper,
  Puzzle,
  Settings,
  Sparkles,
  Star,
  Target,
  Trophy,
  Users,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { ProfileGate } from "@/components/ProfileGate";
import { countryFromMetadata } from "@/lib/countries";
import { NewsDialog } from "@/components/NewsDialog";
import { NavProgress } from "@/components/NavProgress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials, useProfile } from "@/hooks/useProfile";
import { useSession } from "@/hooks/useSession";
import { supabase } from "@/integrations/supabase/client";
import { clearPendingInvite, readPendingInvite } from "@/lib/leagues";
import { cn } from "@/lib/utils";

const inicio = { to: "/inicio", label: "Inicio", icon: Home, public: true } as const;

// "public: true" = se puede ver sin iniciar sesión.
export const navGroups = [
  {
    key: "temporada",
    label: "Temporada",
    items: [
      { to: "/calendario", label: "Calendario", icon: CalendarDays, public: true },
      { to: "/campeonato", label: "Campeonato", icon: Trophy, public: true },
      { to: "/analisis", label: "Análisis", icon: Activity, public: true },
      { to: "/guia", label: "Guía de la F1", icon: BookOpen, public: true },
      { to: "/noticias", label: "Noticias", icon: Newspaper, public: true },
      { to: "/colapinto", label: "Zona Colapinto", icon: Sparkles, public: true },
    ],
  },
  {
    key: "juego",
    label: "Juego",
    items: [
      { to: "/juego", label: "Juegos diarios", icon: Puzzle, public: true },
      { to: "/predicciones", label: "Predicciones", icon: Target, public: false },
      { to: "/ranking", label: "Ranking", icon: Medal, public: false },
      { to: "/ligas", label: "Ligas", icon: Flag, public: false },
      { to: "/bingo", label: "Bingo Card", icon: LayoutGrid, public: false },
      { to: "/quiz", label: "Quiz de F1", icon: GraduationCap, public: true },
      { to: "/album", label: "Álbum", icon: Layers, public: false },
    ],
  },
  {
    key: "comunidad",
    label: "Comunidad",
    items: [
      { to: "/amigos", label: "Amigos", icon: Users, public: false },
      { to: "/fondos", label: "Fondos", icon: ImageIcon, public: true },
    ],
  },
  {
    key: "espacio",
    label: "Mi espacio",
    items: [
      { to: "/mi-piloto", label: "Mi piloto", icon: Gauge, public: false },
      { to: "/mi-temporada", label: "Mi temporada", icon: Gift, public: false },
      { to: "/favoritos", label: "Favoritos", icon: Star, public: false },
      { to: "/ajustes", label: "Ajustes", icon: Settings, public: false },
    ],
  },
] as const;

// Lista plana (la usan el Inicio y otras pantallas).
export const navItems = [
  inicio,
  ...navGroups[0].items,
  ...navGroups[1].items,
  ...navGroups[2].items,
  ...navGroups[3].items,
] as const;

type NavItem = (typeof navItems)[number];

// Páginas que se ven sin cuenta. Las demás redirigen al login.
const PUBLIC_PATHS: string[] = [...navItems.filter((item) => item.public).map((item) => item.to), "/gp", "/piloto"];

// Páginas "hijas" que cuentan como parte de un ítem del menú.
const EXTRA_PREFIXES: Record<string, string[]> = {
  "/calendario": ["/gp"],
  "/campeonato": ["/piloto"],
  "/ligas": ["/liga"],
  "/amigos": ["/usuario"],
  "/album": ["/repetidas"],
};

// Ítems que a un visitante no le sirve ver ni bloqueados.
const GUEST_HIDDEN = new Set<string>(["/ajustes"]);

function matches(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function isActive(pathname: string, to: string): boolean {
  return [to, ...(EXTRA_PREFIXES[to] ?? [])].some((prefix) => matches(pathname, prefix));
}

export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((prefix) => matches(pathname, prefix));
}

function NavEntry({
  item,
  locked,
  active,
  onNavigate,
}: {
  item: NavItem;
  locked: boolean;
  active: boolean;
  onNavigate?: (() => void) | undefined;
}) {
  const Icon = item.icon;

  return (
    <Link
      to={locked ? "/login" : item.to}
      onClick={onNavigate}
      title={locked ? "Iniciá sesión para acceder" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
        active
          ? "bg-primary/15 text-primary"
          : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
      )}
    >
      <Icon className="h-5 w-5" />
      <span className="flex-1">{item.label}</span>
      {locked && <Lock className="h-3.5 w-3.5 opacity-60" />}
    </Link>
  );
}

type SheetKey = (typeof navGroups)[number]["key"];

const GAME_PAGES = ["/juego", "/juego-hoy", "/trayectoria", "/companeros", "/intruso", "/apellido", "/grilla"];

export function AppShell() {
  const { session, loading } = useSession();
  const { profile, loading: profileLoading, save: saveProfile } = useProfile();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const navigating = useRouterState({ select: (state) => state.isLoading });
  // Cambia recién cuando la página nueva terminó de cargar (así la animación de entrada se ve en el momento justo).
  const pageKey = useRouterState({
    select: (state) => state.resolvedLocation?.pathname ?? state.location.pathname,
  });

  const [sheet, setSheet] = useState<SheetKey | null>(null);

  const guest = !session;

  // Si la nacionalidad ya viene del registro, se guarda sola y no hace falta preguntarla.
  const metaCountry = countryFromMetadata(session?.user.user_metadata);
  const countryApplied = useRef(false);
  const [countryApplyFailed, setCountryApplyFailed] = useState(false);

  useEffect(() => {
    if (guest || profileLoading || countryApplied.current) return;
    if (profile.country || !metaCountry) return;
    countryApplied.current = true;
    saveProfile({ country: metaCountry }).then((result) => {
      if (!result.ok) setCountryApplyFailed(true);
    });
  }, [guest, profileLoading, profile.country, metaCountry, saveProfile]);

  // Quien inició sesión tiene que tener nombre de usuario, nombre visible y nacionalidad antes de seguir.
  const needsProfile =
    !guest &&
    !profileLoading &&
    (!profile.username ||
      !profile.display_name?.trim() ||
      (!profile.country && (!metaCountry || countryApplyFailed)));

  const publicPath = isPublicPath(pathname);
  // En una página privada, no mostramos el contenido hasta confirmar que hay sesión.
  const blocked = !publicPath && (loading || guest);

  // Sin sesión en una página privada: va al login.
  useEffect(() => {
    if (!loading && !session && !publicPath) {
      navigate({ to: "/login" });
    }
  }, [loading, session, publicPath, navigate]);

  // El panel del celular se cierra al cambiar de página.
  useEffect(() => {
    setSheet(null);
  }, [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSheet(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Si la persona venía de un link de invitación, la une a la liga apenas entra.
  const inviteHandled = useRef(false);
  useEffect(() => {
    if (loading || !session || inviteHandled.current) return;
    const code = readPendingInvite();
    if (!code) return;

    inviteHandled.current = true;
    clearPendingInvite();

    supabase.rpc("join_league", { p_code: code }).then(({ data }) => {
      const leagueId = data?.[0]?.joined_league_id;
      if (leagueId) navigate({ to: "/liga/$id", params: { id: leagueId } });
      else navigate({ to: "/ligas" });
    });
  }, [loading, session, navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/login" });
  };

  const shownName = profile.display_name || profile.username || "Tu cuenta";

  const authBox = session ? (
    <div className="space-y-3">
      <div className="flex items-center gap-3 px-3">
        <Avatar className="h-8 w-8">
          {profile.avatar_url && <AvatarImage src={profile.avatar_url} alt="Tu avatar" />}
          <AvatarFallback className="bg-gradient-primary text-xs font-bold text-primary-foreground">
            {getInitials(profile.display_name || profile.username || session.user.email)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{shownName}</p>
          <p className="truncate text-xs text-muted-foreground">{session.user.email}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={handleLogout}
        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
      >
        <LogOut className="h-5 w-5" />
        Cerrar sesión
      </button>
    </div>
  ) : (
    <div className="space-y-2">
      <Link
        to="/login"
        className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-colors hover:bg-sidebar-accent"
      >
        <LogIn className="h-4 w-4" /> Iniciar sesión
      </Link>
      <Link
        to="/registro"
        className="flex h-10 w-full items-center justify-center rounded-xl bg-gradient-primary text-sm font-bold uppercase tracking-wide text-primary-foreground"
      >
        Crear cuenta
      </Link>
    </div>
  );

  const renderGroup = (key: SheetKey) => {
    const group = navGroups.find((entry) => entry.key === key);
    if (!group) return null;
    const all: readonly NavItem[] = group.items;

    return (
      <div>
        <p className="px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-muted-foreground/80">
          {group.label}
        </p>
        <div className="mt-1 flex flex-col gap-1">
          {all
            .filter((item) => !(guest && GUEST_HIDDEN.has(item.to)))
            .map((item) => (
              <NavEntry
                key={item.to}
                item={item}
                locked={guest && !item.public}
                active={isActive(pathname, item.to)}
                onNavigate={() => setSheet(null)}
              />
            ))}
        </div>
      </div>
    );
  };
  // Secciones de la barra flotante del celular. Cada una abre su grupo del menú.
  const sections: { key: SheetKey; label: string; icon: typeof Home }[] = [
    { key: "juego", label: "Jugar", icon: Puzzle },
    { key: "temporada", label: "Temporada", icon: Flag },
    { key: "comunidad", label: "Comunidad", icon: Users },
    { key: "espacio", label: "Perfil", icon: UserRound },
  ];
  const activeGroup = navGroups.find((group) => {
    const items: readonly NavItem[] = group.items;
    return items.some((item) => isActive(pathname, item.to));
  })?.key;
  const tabClass = (selected: boolean) =>
    cn(
      "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-full py-2 text-[10px] font-semibold transition active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100",
      selected ? "bg-primary text-primary-foreground" : "text-muted-foreground",
    );

  const topClass = (selected: boolean) =>
    cn(
      "flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100",
      selected ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
    );

  return (
    <div className="min-h-screen">
      <NavProgress />
      {sheet && (
        <button
          type="button"
          aria-label="Cerrar menú"
          tabIndex={-1}
          className="fixed inset-0 z-20 hidden cursor-default md:block"
          onClick={() => setSheet(null)}
        />
      )}
      <header className="sticky top-0 z-30 hidden border-b bg-sidebar/95 backdrop-blur md:block">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-8 py-3 2xl:max-w-[1500px]">
          <Logo to="/inicio" />
          <nav aria-label="Secciones" className="ml-4 flex flex-1 items-center gap-1">
            <Link
              to="/inicio"
              onClick={() => setSheet(null)}
              className={topClass(!sheet && isActive(pathname, "/inicio"))}
            >
              Inicio
            </Link>
            {sections.map(({ key, label }) => (
              <div key={key} className={cn("relative", key === "espacio" && "ml-auto")}>
                <button
                  type="button"
                  onClick={() => setSheet(sheet === key ? null : key)}
                  aria-expanded={sheet === key}
                  className={topClass(sheet ? sheet === key : activeGroup === key)}
                >
                  {label}
                  <ChevronDown className={cn("h-4 w-4 transition-transform", sheet === key && "rotate-180")} />
                </button>
                {sheet === key && (
                  <div
                    className={cn(
                      "fade-up absolute top-full mt-2 max-h-[75vh] w-64 overflow-y-auto rounded-2xl border bg-sidebar p-2 shadow-2xl",
                      key === "espacio" ? "right-0" : "left-0",
                    )}
                  >
                    {renderGroup(key)}
                    {key === "espacio" && <div className="mt-2 border-t pt-3">{authBox}</div>}
                  </div>
                )}
              </div>
            ))}
          </nav>
          {guest && !loading && (
            <Link
              to="/registro"
              className="rounded-full bg-gradient-primary px-4 py-2 text-sm font-bold text-primary-foreground transition-transform active:scale-95"
            >
              Crear cuenta
            </Link>
          )}
        </div>
      </header>

      <div className="flex-1">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b bg-background/85 px-4 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top))] backdrop-blur md:hidden">          
        <Logo to="/inicio" />
          {session ? (
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Cerrar sesión"
              className="rounded-xl p-2 text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-5 w-5" />
            </button>
          ) : (
            <Link to="/login" className="rounded-lg px-3 py-1.5 text-sm font-semibold text-primary">
              Ingresar
            </Link>
          )}
        </header>
        <main
          data-game={GAME_PAGES.includes(pathname) || undefined}
          data-navigating={navigating ? "true" : "false"}
          className="nav-dim mx-auto w-full max-w-7xl px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-6 md:px-8 md:pb-10 md:pt-10 2xl:max-w-[1500px]"
        >
          {blocked ? (
            <p className="text-sm text-muted-foreground">Cargando…</p>
          ) : (
            <div key={pageKey} className="page-enter">
              <Outlet />
            </div>
          )}
        </main>
      </div>

      <nav
        aria-label="Secciones"
        className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 flex gap-1 rounded-full border bg-sidebar/95 p-1.5 shadow-2xl backdrop-blur md:hidden"
      >
        <Link to="/inicio" className={tabClass(!sheet && isActive(pathname, "/inicio"))}>
          <Home className="h-5 w-5" />
          Inicio
        </Link>
        {sections.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setSheet(key)}
            aria-expanded={sheet === key}
            className={tabClass(sheet ? sheet === key : activeGroup === key)}
          >
            <Icon className="h-5 w-5" />
            {label}
          </button>
        ))}
      </nav>

      {sheet && (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true" aria-label="Menú">
          <button
            type="button"
            aria-label="Cerrar menú"
            className="absolute inset-0 bg-black/70"
            onClick={() => setSheet(null)}
          />
          <div className="fade-up absolute inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] max-h-[75vh] space-y-3 overflow-y-auto rounded-3xl border bg-sidebar p-4">
            {renderGroup(sheet)}
            {sheet === "espacio" && <div className="border-t pt-3">{authBox}</div>}
          </div>
        </div>
      )}

      {session && !profileLoading && (needsProfile ? <ProfileGate /> : <NewsDialog />)}
    </div>
  );
}