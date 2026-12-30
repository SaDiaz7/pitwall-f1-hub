import { useCallback, useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSession } from "@/hooks/useSession";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { Confetti } from "@/components/Confetti";

interface State {
  started: boolean;
  length?: number;
  rows?: { word: string; marks: string }[];
  finished?: boolean;
  solved?: boolean;
  points?: number;
  answer?: string | null;
}

const LEVELS = [
  ["easy", "Fácil", "2019 a hoy"],
  ["medium", "Medio", "2006 a 2018"],
  ["hard", "Difícil", "1990 a 2005"],
  ["legend", "Leyenda", "1950 a 1989"],
] as const;

const COLORS: Record<string, string> = {
  g: "border-emerald-500 bg-emerald-600 text-white",
  y: "border-amber-500 bg-amber-500 text-black",
  x: "border-secondary bg-secondary text-muted-foreground",
};

const KNOWN = ["Ese apellido no está en la lista", "Ya probaste ese apellido"];

export function WordGame() {
  const { session, loading } = useSession();
  const userId = session?.user.id;
  const [state, setState] = useState<State | null>(null);
  const [word, setWord] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (request: PromiseLike<{ data: unknown; error: { message: string } | null }>) => {
    setBusy(true);
    const { data, error: rpcError } = await request;
    setBusy(false);
    if (rpcError) {
      console.error("Apellido oculto:", rpcError);
      setError(KNOWN.find((text) => rpcError.message.includes(text)) ?? "Algo falló. Probá de nuevo.");
      return;
    }
    setError(null);
    setWord("");
    setState(data as State);
  }, []);

  useEffect(() => {
    if (userId) void run(supabase.rpc("word_state"));
  }, [userId, run]);

  if (loading) return <div className="skeleton h-72 w-full" />;
  if (!userId) return <p className="text-sm text-muted-foreground">Iniciá sesión para jugar.</p>;

  const problem = error && <p className="rounded-md bg-destructive/15 p-2 text-sm text-destructive">{error}</p>;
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
              onClick={() => void run(supabase.rpc("word_start", { p_difficulty: id }))}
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

  const size = state.length ?? 0;
  const rows = state.rows ?? [];

  // Mejor color que tuvo cada letra probada.
  const letters = new Map<string, string>();
  for (const row of rows) {
    [...row.word].forEach((letter, i) => {
      const mark = row.marks[i] ?? "x";
      const previous = letters.get(letter);
      if (previous !== "g" && (mark !== "x" || !previous)) letters.set(letter, mark);
    });
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (word.length === size && !busy) void run(supabase.rpc("word_guess", { p_word: word }));
  };

  return (
    <div className="max-w-xl space-y-4">
      {problem}
      {state.solved && <Confetti />}

      <div className="space-y-1.5" aria-label="Intentos">
        {Array.from({ length: 6 }, (_, r) => (
          <div key={r} className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 3rem))` }}>
            {Array.from({ length: size }, (_, i) => {
              const row = rows[r];
              return (
                <span
                  key={i}
                  className={cn(
                    "flex aspect-square items-center justify-center rounded-md border font-display text-2xl font-bold",
                    row && `fade-up ${COLORS[row.marks[i] ?? "x"]}`,
                  )}
                  style={{ "--i": i } as CSSProperties}
                >
                  {row?.word[i] ?? (r === rows.length && !state.finished ? (word[i] ?? "") : "")}
                </span>
              );
            })}
          </div>
        ))}
      </div>

      {state.finished ? (
        <p className="fade-up font-display text-2xl font-bold uppercase">
          {state.solved ? `¡Lo sacaste! +${state.points} pts` : "No salió."} Era {state.answer}.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="flex gap-2">
          <Input
            value={word}
            onChange={(event) => setWord(event.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, size))}
            placeholder={`Apellido de ${size} letras`}
            aria-label="Apellido"
            autoComplete="off"
            disabled={busy}
          />
          <Button type="submit" disabled={busy || word.length !== size} className="active:scale-95">
            Probar
          </Button>
        </form>
      )}

      <ul className="flex flex-wrap gap-1" aria-label="Letras probadas">
        {[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((letter) => (
          <li
            key={letter}
            className={cn(
              "flex h-8 w-7 items-center justify-center rounded border text-sm font-bold",
              COLORS[letters.get(letter) ?? ""],
            )}
          >
            {letter}
          </li>
        ))}
      </ul>
    </div>
  );
}