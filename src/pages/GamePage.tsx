import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpDown, Grid3x3, MapPin, Route as RouteIcon, Search, Type, Users, UserX } from "lucide-react";
import { ChallengesPanel } from "@/components/ChallengesPanel";
import { GameLeaderboard } from "@/components/GameLeaderboard";
import { PageHeader } from "@/components/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSession } from "@/hooks/useSession";
import { useTodayGame } from "@/hooks/useTodayGame";
import { useTodayProgress } from "@/hooks/useTodayProgress";

const GAMES = [
  { id: "circuit", name: "Adiviná el circuito", text: "Reconocelo por su trazado.", icon: MapPin, color: "#27f4d2" },
  { id: "hl", name: "¿Más o menos?", text: "10 duelos de estadísticas.", icon: ArrowUpDown, color: "#ff8000" },
  { id: "dg", name: "Adiviná el piloto", text: "Cada intento da pistas.", icon: Search, color: "#6692ff" },
];

const DAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const CARD = "flex h-full flex-col gap-2 rounded-2xl border bg-card p-5";

export function GamePage() {
  const { session, loading: sessionLoading } = useSession();
  const { info, loading } = useTodayGame();
  const { progress } = useTodayProgress();

  const today = info?.today ?? null;
  const hero = GAMES.find((game) => game.id === today);

  const nextDay = (id: string) => {
    for (let offset = 1; offset <= 7; offset++) {
      const weekday = ((info?.weekday ?? 0) + offset) % 7;
      if (info?.week.some((item) => item.weekday === weekday && item.game === id)) return `Vuelve el ${DAYS[weekday]}`;
    }
    return "Sin fecha";
  };

  const action = progress?.finished ? "Ver resultado" : progress?.started ? "Seguir jugando" : "Jugar ahora";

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
              <span className="block text-xs font-bold uppercase tracking-widest text-primary">Hoy da sobre</span>
              <span className="block font-display text-4xl font-bold uppercase italic md:text-5xl">{hero.name}</span>
              <span className="text-sm text-muted-foreground">{hero.text}</span>
            </span>
          </span>
          <span className="rounded-full bg-gradient-primary px-6 py-3 text-sm font-bold text-primary-foreground">
            {action} →
          </span>
        </Link>
      ) : (
        <p className="text-sm text-muted-foreground">Hoy no hay juego con sobre.</p>
      )}

      <h2 className="mb-3 mt-8 text-2xl font-bold uppercase">Más juegos</h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <li className="fade-up" style={{ "--i": 0 } as CSSProperties}>
          <Link to="/trayectoria" className={`${CARD} card-link border-t-4`} style={{ borderTopColor: "#d961d3" }}>
            <RouteIcon className="h-8 w-8" style={{ color: "#d961d3" }} aria-hidden="true" />
            <span className="font-display text-2xl font-bold uppercase">Trayectoria</span>
            <span className="text-sm text-muted-foreground">Adiviná el piloto por sus equipos.</span>
            <span className="mt-auto text-sm font-bold text-primary">Jugar →</span>
          </Link>
        </li>

        <li className="fade-up">
          <Link to="/companeros" className={`${CARD} card-link border-t-4`} style={{ borderTopColor: "#f4c542" }}>
            <Users className="h-8 w-8" style={{ color: "#f4c542" }} aria-hidden="true" />
            <span className="font-display text-2xl font-bold uppercase">Compañeros</span>
            <span className="text-sm text-muted-foreground">Adiviná el piloto por quienes corrieron con él.</span>
            <span className="mt-auto text-sm font-bold text-primary">Jugar →</span>
          </Link>
        </li>

        <li className="fade-up">
          <Link to="/intruso" className={`${CARD} card-link border-t-4`} style={{ borderTopColor: "#ff4a4f" }}>
            <UserX className="h-8 w-8" style={{ color: "#ff4a4f" }} aria-hidden="true" />
            <span className="font-display text-2xl font-bold uppercase">El impostor</span>
            <span className="text-sm text-muted-foreground">Encontrá al que no encaja.</span>
            <span className="mt-auto text-sm font-bold text-primary">Jugar →</span>
          </Link>
        </li>

        <li className="fade-up">
          <Link to="/apellido" className={`${CARD} card-link border-t-4`} style={{ borderTopColor: "#52e252" }}>
            <Type className="h-8 w-8" style={{ color: "#52e252" }} aria-hidden="true" />
            <span className="font-display text-2xl font-bold uppercase">Wordle de apellido</span>
            <span className="text-sm text-muted-foreground">Adivinalo letra por letra.</span>
            <span className="mt-auto text-sm font-bold text-primary">Jugar →</span>
          </Link>
        </li>

        <li className="fade-up">
          <Link to="/grilla" className={`${CARD} card-link border-t-4`} style={{ borderTopColor: "#27f4d2" }}>
            <Grid3x3 className="h-8 w-8" style={{ color: "#27f4d2" }} aria-hidden="true" />
            <span className="font-display text-2xl font-bold uppercase">La grilla</span>
            <span className="text-sm text-muted-foreground">Cruzá equipos y completá las casillas.</span>
            <span className="mt-auto text-sm font-bold text-primary">Jugar →</span>
          </Link>
        </li>

        {GAMES.filter((game) => game.id !== today).map((game, index) => (
          <li key={game.id} className="fade-up" style={{ "--i": index + 1 } as CSSProperties}>
            <div className={`${CARD} border-t-4 opacity-60`} style={{ borderTopColor: game.color }}>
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