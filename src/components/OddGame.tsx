import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { DriverAvatar } from "@/components/DriverAvatar";
import { TeamLogo } from "@/components/TeamLogo";
import { useDriverPhotos } from "@/hooks/useDriverPhotos";
import { useSession } from "@/hooks/useSession";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { Confetti } from "@/components/Confetti";

interface State {
  started: boolean;
  options?: { id: string; name: string; wiki: string | null }[];
  guesses?: string[];
  finished?: boolean;
  solved?: boolean;
  points?: number;
  team?: { id: string; name: string } | null;
  answer?: string | null;
}

const LEVELS = [
  ["easy", "Fácil", "2019 a hoy"],
  ["medium", "Medio", "2006 a 2018"],
  ["hard", "Difícil", "1990 a 2005"],
  ["legend", "Leyenda", "1950 a 1989"],
] as const;

export function OddGame() {
  const { session, loading } = useSession();
  const userId = session?.user.id;
  const [state, setState] = useState<State | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const photos = useDriverPhotos((state?.options ?? []).map((o) => ({ id: o.id, wikiUrl: o.wiki })));

  const run = useCallback(async (request: PromiseLike<{ data: unknown; error: unknown }>) => {
    setBusy(true);
    const { data, error: rpcError } = await request;
    setBusy(false);
    setError(Boolean(rpcError));
    if (rpcError) console.error("El intruso:", rpcError);
    else setState(data as State);
  }, []);

  useEffect(() => {
    if (userId) void run(supabase.rpc("odd_state"));
  }, [userId, run]);

  if (loading) return <div className="skeleton h-72 w-full" />;
  if (!userId) return <p className="text-sm text-muted-foreground">Iniciá sesión para jugar.</p>;

  const problem = error && (
    <p className="rounded-md bg-destructive/15 p-2 text-sm text-destructive">Algo falló. Probá de nuevo.</p>
  );
  if (!state) return problem || <div className="skeleton h-72 w-full" />;

  if (!state.started) {
    return (
      <div className="space-y-3">
        {problem}
        <p className="text-sm text-muted-foreground">Elegí la dificultad. No se puede cambiar hasta mañana.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {LEVELS.map(([id, label, years], index) => (
            <button
              key={id}
              type="button"
              disabled={busy}
              onClick={() => void run(supabase.rpc("odd_start", { p_difficulty: id }))}
              className="card-link fade-up rounded-2xl border bg-card p-5 text-left active:scale-95"
              style={{ "--i": index } as CSSProperties}
            >
              <span className="block font-display text-2xl font-bold uppercase">{label}</span>
              <span className="text-sm text-muted-foreground">
                {years} · +{index} pts
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const guesses = state.guesses ?? [];

  return (
    <div className="space-y-4">
      {problem}
      {state.solved && <Confetti />}
      
      <div className="flex flex-wrap items-center gap-3 text-sm">
        {state.team ? (
          <>
            <TeamLogo id={state.team.id} name={state.team.name} />
            <p>
              Nueve corrieron para <span className="font-bold">{state.team.name}</span>.
            </p>
          </>
        ) : (
          <p className="text-muted-foreground">Nueve corrieron para el mismo equipo. ¿Quién nunca?</p>
        )}
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {(state.options ?? []).map((option, index) => {
          const isAnswer = state.answer === option.id;
          const wrong = guesses.includes(option.id) && !(state.solved && isAnswer);
          return (
            <li key={option.id} className="fade-up" style={{ "--i": index } as CSSProperties}>
              <button
                type="button"
                disabled={busy || state.finished || wrong}
                onClick={() => void run(supabase.rpc("odd_guess", { p_driver: option.id }))}
                className={cn(
                  "flex h-full w-full flex-col items-center gap-2 rounded-2xl border bg-card p-4 text-center transition active:scale-95",
                  wrong && "border-red-400/60 bg-red-500/10",
                  isAnswer && "border-emerald-400 bg-emerald-500/15",
                )}
              >
                <DriverAvatar name={option.name} photo={photos[option.id] ?? null} size="lg" />
                <span className="text-sm font-semibold">{option.name}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {state.finished && (
        <p className="fade-up font-display text-2xl font-bold uppercase">
          {state.solved ? `¡Lo encontraste! +${state.points} pts` : "No salió. El intruso está en verde."}
        </p>
      )}
    </div>
  );
}