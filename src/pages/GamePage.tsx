import { useEffect, useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpDown, Grid3x3, MapPin, Route as RouteIcon, Search, Type, UserX, Users } from "lucide-react";
import { ChallengesPanel } from "@/components/ChallengesPanel";
import { GameLeaderboard } from "@/components/GameLeaderboard";
import { PageHeader } from "@/components/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSession } from "@/hooks/useSession";
import { useTodayGame } from "@/hooks/useTodayGame";
import { useTodayProgress } from "@/hooks/useTodayProgress";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

const DAILY = [
  { id: "circuit", name: "Adiviná el circuito", text: "Reconocelo por su trazado.", icon: MapPin, color: "#27f4d2" },
  { id: "hl", name: "¿Más o menos?", text: "10 duelos de estadísticas.", icon: ArrowUpDown, color: "#ff8000" },
  { id: "dg", name: "Adiviná el piloto", text: "Cada intento da pistas.", icon: Search, color: "#6692ff" },
];

const ARCADE = [
  { id: "path", to: "/trayectoria", name: "Trayectoria", text: "Adiviná el piloto por sus equipos.", icon: RouteIcon, color: "#d961d3" },
  { id: "mates", to: "/companeros", name: "Compañeros", text: "Adiviná el piloto por quienes corrieron con él.", icon: Users, color: "#f4c542" },
  { id: "odd", to: "/intruso", name: "El impostor", text: "Encontrá al que no encaja.", icon: UserX, color: "#ff4a4f" },
  { id: "word", to: "/apellido", name: "Wordle de apellido", text: "Adivinalo letra por letra.", icon: Type, color: "#52e252" },
  { id: "grid", to: "/grilla", name: "La grilla", text: "Completá las casillas.", icon: Grid3x3, color: "#27f4d2" },
] as const;

const DAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const CARD = "flex h-full flex-col gap-2 rounded-2xl border border-t-4 bg-card p-5";

type Status = Record<string, { finished: boolean; solved: boolean }>;

// Cuánto falta para la medianoche de Argentina (UTC-3).
function Countdown() {
  const [text, setText] = useState("--:--:--");

  useEffect(() => {
    const update = () => {
      const day = 86_400_000;
      const left = day - ((Date.now() - 3 * 3_600_000) % day);
      const two = (n: number) => String(Math.floor(n)).padStart(2, "0");
      setText(`${two(left / 3_600_000)}:${two((left / 60_000) % 60)}:${two((left / 1000) % 60)}`);
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return <span className="tabular-nums">{text}</span>;
}

export function GamePage() {
  const { session, loading: sessionLoading } = useSession();
  const userId = session?.user.id;
  const { info, loading } = useTodayGame();
  const { progress } = useTodayProgress();
  const [status, setStatus] = useState<Status>({});

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    supabase.rpc("arcade_status").then(({ data, error }) => {
      if (error) console.error("Estado de los juegos:", error);
      else if (!cancelled) setStatus((data ?? {}) as unknown as Status);
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const today = info?.today ?? null;
  const hero = DAILY.find((game) => game.id === today);
  const heroDone = progress?.finished ?? false;
  const done = ARCADE.filter((game) => status[game.id]?.finished).length;

  const nextDay = (id: string) => {
    for (let offset = 1; offset <= 7; offset++) {
      const weekday = ((info?.weekday ?? 0) + offset) % 7;
      if (info?.week.some((item) => item.weekday === weekday && item.game === id)) return `Vuelve el ${DAYS[weekday]}`;
    }
    return "Sin fecha";
  };

  return (
    <>
      <PageHeader title="Juegos" subtitle="Jugá, sumá puntos y completá tu álbum." />

      {loading || sessionLoading ? (
        <div className="skeleton h-44 w-full" />
      ) : hero ? (
        <Link
          to="/juego-hoy"
          className="card-link fade-up flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-primary/60 bg-hero p-6 md:p-8"
        >
          <span className="flex items-center gap-5">
            <hero.icon className="h-14 w-14 text-primary" aria-hidden="true" />
            <span>
              <span className="block text-xs font-bold uppercase tracking-widest text-primary">
                {heroDone ? "Ya jugaste el de hoy" : "Hoy da sobre"}
              </span>
              <span className="block font-display text-4xl font-bold uppercase italic md:text-5xl">{hero.name}</span>
              <span className="text-sm text-muted-foreground">
                {heroDone ? (
                  <>
                    El próximo en <Countdown />
                  </>
                ) : (
                  hero.text
                )}
              </span>
            </span>
          </span>
          <span className="rounded-full bg-gradient-primary px-6 py-3 text-sm font-bold text-primary-foreground">
            {heroDone ? "Ver resultado" : progress?.started ? "Seguir jugando" : "Jugar ahora"} →
          </span>
        </Link>
      ) : (
        <p className="text-sm text-muted-foreground">Hoy no hay juego con sobre.</p>
      )}

      <div className="mb-3 mt-8 flex items-end justify-between gap-3">
        <h2 className="text-2xl font-bold uppercase">Más juegos</h2>
        {session && (
          <p className="text-sm font-semibold tabular-nums text-muted-foreground">
            {done}/{ARCADE.length} jugados
          </p>
        )}
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ARCADE.map((game, index) => {
          const state = status[game.id];
          const finished = state?.finished ?? false;
          return (
            <li key={game.id} className="fade-up" style={{ "--i": index } as CSSProperties}>
              <Link
                to={game.to}
                className={cn(CARD, "card-link", finished && "bg-card/40")}
                style={{ borderTopColor: game.color }}
              >
                <span className="flex items-center justify-between gap-2">
                  <game.icon className={cn("h-8 w-8", finished && "opacity-50")} style={{ color: game.color }} aria-hidden="true" />
                  {finished && (
                    <span
                      className={cn(
                        "rounded-full px-3 py-1 text-xs font-bold",
                        state?.solved ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/15 text-red-400",
                      )}
                    >
                      {state?.solved ? "✓ Ganado" : "✗ Perdido"}
                    </span>
                  )}
                </span>
                <span className={cn("font-display text-2xl font-bold uppercase", finished && "text-muted-foreground")}>
                  {game.name}
                </span>
                <span className="text-sm text-muted-foreground">{game.text}</span>
                {finished ? (
                  <span className="mt-auto flex flex-wrap justify-between gap-2 text-sm font-bold">
                    <span>
                      Vuelve en <Countdown />
                    </span>
                    <span className="text-primary">Ver resultado →</span>
                  </span>
                ) : (
                  <span className="mt-auto text-sm font-bold text-primary">{state ? "Seguir →" : "Jugar →"}</span>
                )}
              </Link>
            </li>
          );
        })}

        {DAILY.filter((game) => game.id !== today).map((game) => (
          <li key={game.id} className="fade-up">
            <div className={cn(CARD, "opacity-50")} style={{ borderTopColor: game.color }}>
              <game.icon className="h-8 w-8" style={{ color: game.color }} aria-hidden="true" />
              <span className="font-display text-2xl font-bold uppercase">{game.name}</span>
              <span className="text-sm text-muted-foreground">{game.text}</span>
              <span className="mt-auto text-sm font-bold">{nextDay(game.id)}</span>
            </div>
          </li>
        ))}
      </ul>

      <Tabs key={session ? "in" : "out"} defaultValue={session ? "retos" : "ranking"} className="mt-10">
        <TabsList>
          {session && <TabsTrigger value="retos">Retos</TabsTrigger>}
          <TabsTrigger value="ranking">Ranking</TabsTrigger>
        </TabsList>
        {session && (
          <TabsContent value="retos">
            <ChallengesPanel refreshKey={0} canChallenge={Boolean(today)} />
          </TabsContent>
        )}
        <TabsContent value="ranking" className="[&>section]:mt-4">
          <GameLeaderboard />
        </TabsContent>
      </Tabs>
    </>
  );
}