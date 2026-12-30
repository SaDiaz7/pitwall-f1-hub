import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { TeamLogo } from "@/components/TeamLogo";
import { Input } from "@/components/ui/input";
import { useSession } from "@/hooks/useSession";
import { supabase } from "@/integrations/supabase/client";
import { nationalityEs } from "@/lib/higher-lower";
import { DriverAvatar } from "@/components/DriverAvatar";
import { useDriverPhotos } from "@/hooks/useDriverPhotos";
import { Confetti } from "@/components/Confetti";

interface Driver {
  id: string;
  name: string;
}

interface State {
  started: boolean;
  difficulty?: string;
  max_attempts?: number;
  finished?: boolean;
  solved?: boolean;
  points?: number;
  stints?: { team_id: string; team: string; from?: number; to?: number }[];
  mates?: { id: string; name: string; team_id?: string; wiki?: string | null; team?: string; from?: number; to?: number }[] | null;
  nationality?: string | null;
  guesses?: Driver[];
  answer?: Driver | null;
}

const LEVELS = [
  { id: "easy", label: "Fácil", years: "2019 a hoy" },
  { id: "medium", label: "Medio", years: "2006 a 2018" },
  { id: "hard", label: "Difícil", years: "1990 a 2005" },
  { id: "legend", label: "Leyenda", years: "1950 a 1989" },
];

const CARD = "rounded-2xl border bg-card p-5";
const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function PathGame({ game = "path" }: { game?: "path" | "mates" }) {
  const { session, loading } = useSession();
  const userId = session?.user.id;
  const [state, setState] = useState<State | null>(null);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const photos = useDriverPhotos((state?.mates ?? []).map((mate) => ({ id: mate.id, wikiUrl: mate.wiki })));

  const run = useCallback(async (request: PromiseLike<{ data: unknown; error: { message: string } | null }>) => {
    setBusy(true);
    const { data, error: rpcError } = await request;
    setBusy(false);
    if (rpcError) {
      console.error("Trayectoria:", rpcError);
      setError("No pudimos completar la jugada. Probá de nuevo.");
      return;
    }
    setError(null);
    setQuery("");
    setState(data as State);
  }, []);

  useEffect(() => {
    if (!userId) return;
    void run(supabase.rpc("arcade_state", { p_game: game }));
    supabase.rpc("arcade_drivers").then(({ data }) => setDrivers((data ?? []) as unknown as Driver[]));
  }, [userId, run, game]);

  if (loading) return <div className="skeleton h-72 w-full" />;

  if (!userId) {
    return (
      <p className={CARD}>
        <Link to="/registro" className="font-semibold text-primary hover:underline">
          Creá una cuenta gratis
        </Link>{" "}
        para jugar.
      </p>
    );
  }

  const problem = error && <p className="rounded-md bg-destructive/15 p-2 text-sm text-destructive">{error}</p>;

  if (!state) return problem || <div className="skeleton h-72 w-full" />;

  if (!state.started) {
    return (
      <div className="space-y-3">
        {problem}
        <p className="text-sm text-muted-foreground">
          Elegí la dificultad. Una vez que empezás, no se puede cambiar hasta mañana.
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {LEVELS.map((level, index) => (
            <button
              key={level.id}
              type="button"
              disabled={busy}
              onClick={() => void run(supabase.rpc("arcade_start", { p_game: game, p_difficulty: level.id }))}
              className={`${CARD} fade-up card-link text-left active:scale-95 disabled:opacity-50`}
              style={{ "--i": index } as CSSProperties}
            >
              <span className="block font-display text-2xl font-bold uppercase">{level.label}</span>
              <span className="text-sm text-muted-foreground">
                {level.years} · +{index} pts
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const guesses = state.guesses ?? [];
  const used = new Set(guesses.map((guess) => guess.id));
  const term = normalize(query.trim());
  const suggestions =
    term.length < 2 ? [] : drivers.filter((d) => !used.has(d.id) && normalize(d.name).includes(term)).slice(0, 6);

  return (
    <div className="space-y-4">
      {problem}
      {state.solved && <Confetti />}

      <ol className="flex flex-wrap items-center gap-3">
        {(state.stints ?? []).map((stint, index) => (
          <li
            key={index}
            title={stint.team}
            className={`${CARD} fade-up flex w-32 flex-col items-center gap-1 text-center`}
            style={{ "--i": index } as CSSProperties}
          >
            <TeamLogo
              id={stint.team_id}
              name={stint.team}
              className="h-20 w-20 rounded-xl"
              fallback={<span className="text-center text-sm leading-tight">{stint.team}</span>}
            />
            <span className="sr-only">{stint.team}</span>
            {stint.from && (
              <span className="text-xs tabular-nums text-muted-foreground">
                {stint.from === stint.to ? stint.from : `${stint.from}–${stint.to}`}
              </span>
            )}
          </li>
        ))}
      </ol>

      {state.mates && (
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {state.mates.map((mate) => {
            return (
              <li key={mate.id} className={`${CARD} fade-up flex flex-col items-center gap-2 text-center`}>
                <DriverAvatar name={mate.name} photo={photos[mate.id] ?? null} size="lg" />
                <span className="text-sm font-semibold">{mate.name}</span>
                {mate.from && (
                  <span className="text-xs text-muted-foreground">
                    {mate.team} · {mate.from === mate.to ? mate.from : `${mate.from}–${mate.to}`}
                  </span>
                )}
              </li>
            );
          })}
          {Array.from({ length: Math.max(6 - state.mates.length, 0) }, (_, index) => (
            <li key={index} className="flex min-h-32 items-center justify-center rounded-2xl border border-dashed text-2xl text-muted-foreground">
              ?
            </li>
          ))}
        </ol>
      )}

      <p className="text-sm text-muted-foreground">
        {state.nationality ? `Nacionalidad: ${nationalityEs(state.nationality)}. ` : ""}
        Intentos: {guesses.length}/{state.max_attempts}
        {!state.finished && " · Más datos al tercer y cuarto error."}
      </p>

      {state.finished ? (
        <section className={`${CARD} fade-up max-w-xl text-center`}>
          <h2 className="font-display text-3xl font-bold uppercase">
            {state.solved ? "¡Lo adivinaste!" : "No salió"}
          </h2>
          <p className="text-muted-foreground">
            Era <span className="font-semibold text-foreground">{state.answer?.name}</span>.
            {state.solved && ` Sumaste ${state.points} pts.`}
          </p>
        </section>
      ) : (
        <div className="max-w-xl space-y-2">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Escribí el apellido del piloto…"
            aria-label="Piloto"
            autoComplete="off"
            disabled={busy}
          />
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {suggestions.map((driver) => (
              <li key={driver.id}>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void run(supabase.rpc("arcade_guess", { p_game: game, p_guess: driver.id }))}
                  className="w-full rounded-lg border bg-card px-3 py-2 text-left text-sm font-semibold hover:bg-accent/40 active:scale-95"
                >
                  {driver.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ul className="flex flex-wrap gap-2">
        {guesses.map((guess) => (
          <li key={guess.id} className="rounded-full border px-3 py-1 text-sm">
            {state.solved && guess.id === guesses[guesses.length - 1]?.id ? "✅" : "❌"} {guess.name}
          </li>
        ))}
      </ul>
    </div>
  );
}