import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { Confetti } from "@/components/Confetti";
import { CountryFlag } from "@/components/CountryFlag";
import { Input } from "@/components/ui/input";
import { useSession } from "@/hooks/useSession";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface Named {
  id: string;
  name: string;
  nat?: string;
}

interface State {
  started: boolean;
  rows?: Named[];
  cols?: { label: string }[];
  cells?: (Named | null)[];
  misses?: string[];
  examples?: (string | null)[] | null;
  errors?: number;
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

const CODES: Record<string, string> = {
  American: "US", Argentine: "AR", Australian: "AU", Austrian: "AT", Belgian: "BE", Brazilian: "BR", British: "GB",
  Canadian: "CA", Chilean: "CL", Chinese: "CN", Colombian: "CO", Czech: "CZ", Danish: "DK", Dutch: "NL",
  Finnish: "FI", French: "FR", German: "DE", Hungarian: "HU", Indian: "IN", Indonesian: "ID", Irish: "IE",
  Italian: "IT", Japanese: "JP", Malaysian: "MY", Mexican: "MX", Monegasque: "MC", "New Zealander": "NZ",
  Polish: "PL", Portuguese: "PT", Russian: "RU", "South African": "ZA", Spanish: "ES", Swedish: "SE",
  Swiss: "CH", Thai: "TH", Uruguayan: "UY", Venezuelan: "VE",
};

function Flag({ nat }: { nat?: string | undefined }) {
  const code = nat ? CODES[nat] : undefined;
  return code ? <CountryFlag code={code} className="h-3.5" /> : null;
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
  const [giveUp, setGiveUp] = useState(false);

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
    setGiveUp(false);
  }, []);

  useEffect(() => {
    if (!userId) return;
    void run(supabase.rpc("grid_state"));
    supabase.rpc("arcade_drivers").then(({ data }) => setDrivers((data ?? []) as unknown as Named[]));
  }, [userId, run]);

  if (loading) return <div className="skeleton h-72 w-full" />;
  if (!userId) return <p className="text-center text-sm text-muted-foreground">Iniciá sesión para jugar.</p>;

  const problem = error && (
    <p className="rounded-md bg-destructive/15 p-2 text-sm text-destructive">No se pudo hacer esa jugada.</p>
  );
  if (!state) return problem || <div className="skeleton h-72 w-full" />;

  if (!state.started) {
    return (
      <div className="space-y-3">
        {problem}
        <p className="text-center text-sm text-muted-foreground">
          Elegí la dificultad. No se puede cambiar hasta mañana.
        </p>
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
    term.length < 2 ? [] : drivers.filter((d) => !used.has(d.id) && normalize(d.name).includes(term)).slice(0, 8);
  const filled = cells.filter(Boolean).length;
  const header =
    "flex min-w-0 items-center justify-center break-words rounded-xl bg-secondary/60 p-1.5 text-center text-xs font-bold sm:text-sm";

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {problem}
      {state.solved && <Confetti />}
      <p className="text-center text-sm text-muted-foreground">
        Casillas: {filled}/9 · Errores: {state.errors}/5
      </p>

      <div className="grid grid-cols-4 gap-2">
        <span />
        {(state.cols ?? []).map((col) => (
          <div key={col.label} className={header}>
            {col.label}
          </div>
        ))}
        {(state.rows ?? []).map((row, r) => (
          <div key={row.id} className="contents">
            <div className={header}>{row.name}</div>
            {[0, 1, 2].map((c) => {
              const index = r * 3 + c;
              const item = cells[index];
              return (
                <div key={c} className="fade-up relative min-w-0" style={{ "--i": index } as CSSProperties}>
                  <button
                    type="button"
                    disabled={busy || state.finished || Boolean(item)}
                    onClick={() => setCell(index)}
                    aria-label={`${row.name} y ${state.cols?.[c]?.label}`}
                    className={cn(
                      "flex aspect-square w-full flex-col items-center justify-center gap-1 break-words rounded-xl border bg-card p-1 text-center text-xs font-semibold sm:text-sm",
                      item && "border-emerald-400 bg-emerald-500/15",
                      cell === index && "border-primary bg-primary/15",
                    )}
                  >
                    {item ? (
                      <>
                        <Flag nat={item.nat} />
                        {item.name}
                      </>
                    ) : state.finished ? (
                      <span className="text-muted-foreground">{state.examples?.[index]}</span>
                    ) : (
                      "?"
                    )}
                  </button>
                  {item && !state.finished && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void run(supabase.rpc("grid_remove", { p_cell: index }))}
                      aria-label={`Quitar a ${item.name}`}
                      className="!absolute right-1 top-1 h-6 w-6 rounded-full bg-background/80 text-sm"
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {state.finished ? (
        <p className="fade-up text-center font-display text-2xl font-bold uppercase">
          {state.solved ? `¡Bien! ${filled}/9 · +${state.points} pts` : `Terminado: ${filled}/9`}
        </p>
      ) : (
        <>
          {cell !== null && (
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
                      className="flex w-full items-center gap-2 rounded-lg border bg-card px-3 py-2 text-left text-sm font-semibold"
                    >
                      <Flag nat={driver.nat} />
                      {driver.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => (giveUp ? void run(supabase.rpc("grid_surrender")) : setGiveUp(true))}
            className="mx-auto block rounded-lg border border-destructive/60 px-5 py-2 text-sm font-bold text-destructive"
          >
            {giveUp ? "¿Seguro? Tocá otra vez" : "Rendirme"}
          </button>
        </>
      )}

      {(state.misses?.length ?? 0) > 0 && (
        <p className="text-center text-sm text-muted-foreground">Fallados: {state.misses?.join(", ")}</p>
      )}
    </div>
  );
}