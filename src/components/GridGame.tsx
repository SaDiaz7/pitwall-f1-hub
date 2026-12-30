import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { TeamLogo } from "@/components/TeamLogo";
import { Input } from "@/components/ui/input";
import { useSession } from "@/hooks/useSession";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface Named {
  id: string;
  name: string;
}

interface State {
  started: boolean;
  rows?: Named[];
  cols?: Named[];
  cells?: (Named | null)[];
  misses?: string[];
  examples?: (string | null)[] | null;
  used?: number;
  finished?: boolean;
  solved?: boolean;
  points?: number;
}

const LEVELS = [
  ["easy", "Fácil", "2019 a hoy"],
  ["medium", "Medio", "2006 a 2018"],
  ["hard", "Difícil", "1990 a 2005"],
  ["legend", "Leyenda", "1950 a 1989"],
] as const;

const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function Team({ team }: { team: Named }) {
  return (
    <div title={team.name} className="flex min-w-0 items-center justify-center">
      <TeamLogo
        id={team.id}
        name={team.name}
        className="rounded-xl"
        fallback={<span className="break-words text-center text-xs leading-tight">{team.name}</span>}
      />
      <span className="sr-only">{team.name}</span>
    </div>
  );
}

export function GridGame() {
  const { session, loading } = useSession();
  const userId = session?.user.id;
  const [state, setState] = useState<State | null>(null);
  const [drivers, setDrivers] = useState<Named[]>([]);
  const [cell, setCell] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const run = useCallback(async (request: PromiseLike<{ data: unknown; error: unknown }>) => {
    setBusy(true);
    const { data, error: rpcError } = await request;
    setBusy(false);
    setError(Boolean(rpcError));
    if (rpcError) {
      console.error("La grilla:", rpcError);
      return;
    }
    setState(data as State);
    setCell(null);
    setQuery("");
  }, []);

  useEffect(() => {
    if (!userId) return;
    void run(supabase.rpc("grid_state"));
    supabase.rpc("arcade_drivers").then(({ data }) => setDrivers((data ?? []) as unknown as Named[]));
  }, [userId, run]);

  if (loading) return <div className="skeleton h-72 w-full" />;
  if (!userId) return <p className="text-sm text-muted-foreground">Iniciá sesión para jugar.</p>;

  const problem = error && (
    <p className="rounded-md bg-destructive/15 p-2 text-sm text-destructive">No se pudo hacer esa jugada.</p>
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
              onClick={() => void run(supabase.rpc("grid_start", { p_difficulty: id }))}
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

  const cells = state.cells ?? [];
  const used = new Set(cells.flatMap((item) => (item ? [item.id] : [])));
  const term = normalize(query.trim());
  const suggestions =
    term.length < 2 ? [] : drivers.filter((d) => !used.has(d.id) && normalize(d.name).includes(term)).slice(0, 6);
  const filled = cells.filter(Boolean).length;

  return (
    <div className="max-w-2xl space-y-4">
      {problem}
      <p className="text-sm text-muted-foreground">
        Casillas: {filled}/9 · Intentos: {state.used}/12. Tocá una casilla y escribí un piloto.
      </p>

      <div className="grid grid-cols-4 gap-2">
        <span />
        {(state.cols ?? []).map((team) => (
          <Team key={team.id} team={team} />
        ))}
        {(state.rows ?? []).map((row, r) => (
          <div key={row.id} className="contents">
            <Team team={row} />
            {[0, 1, 2].map((c) => {
              const index = r * 3 + c;
              const item = cells[index];
              return (
                <button
                  key={c}
                  type="button"
                  disabled={busy || state.finished || Boolean(item)}
                  onClick={() => setCell(index)}
                  aria-label={`${row.name} y ${state.cols?.[c]?.name}`}
                  className={cn(
                    "fade-up flex aspect-square min-w-0 items-center justify-center break-words rounded-xl border bg-card p-1 text-center text-xs font-semibold transition active:scale-95 sm:text-sm",
                    item && "border-emerald-400 bg-emerald-500/15",
                    cell === index && "border-primary bg-primary/15",
                  )}
                  style={{ "--i": index } as CSSProperties}
                >
                  {item?.name ??
                    (state.finished ? (
                      <span className="text-muted-foreground">{state.examples?.[index]}</span>
                    ) : (
                      "?"
                    ))}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {state.finished ? (
        <p className="fade-up font-display text-2xl font-bold uppercase">
          {state.solved ? `¡Bien! ${filled}/9 · +${state.points} pts` : `${filled}/9. Hacían falta 5 para sumar.`}
        </p>
      ) : (
        cell !== null && (
          <div className="space-y-2">
            <Input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Escribí el apellido…"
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
                    onClick={() => void run(supabase.rpc("grid_guess", { p_cell: cell, p_driver: driver.id }))}
                    className="w-full rounded-lg border bg-card px-3 py-2 text-left text-sm font-semibold hover:bg-accent/40 active:scale-95"
                  >
                    {driver.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )
      )}

      {(state.misses?.length ?? 0) > 0 && (
        <p className="text-sm text-muted-foreground">Fallados: {state.misses?.join(", ")}</p>
      )}
    </div>
  );
}