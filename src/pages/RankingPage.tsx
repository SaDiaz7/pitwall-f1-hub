import { useEffect, useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { Flame } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useLeaderboards } from "@/hooks/useLeaderboards";
import { getInitials } from "@/hooks/useProfile";
import { useSession } from "@/hooks/useSession";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface Row {
  user_id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  values: number[];
}

interface GameRow extends Omit<Row, "values"> {
  streak: number;
  won: number;
  points: number;
}

const PERIODS = [
  ["day", "Diario"],
  ["month", "Mensual"],
  ["year", "Anual"],
] as const;

const nameOf = (row: Row) => row.display_name || row.username || "Sin nombre";

function Toggle({ options, value, onChange }: {
  options: readonly (readonly [string, string])[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="inline-flex rounded-xl border bg-card p-1 text-sm">
      {options.map(([id, label]) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          aria-pressed={value === id}
          className={cn(
            "rounded-lg px-4 py-2 font-semibold active:scale-95",
            value === id ? "bg-primary text-primary-foreground" : "text-muted-foreground",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// La última columna es la que ordena (puntos).
function Table({ columns, rows, userId }: { columns: string[]; rows: Row[]; userId: string | undefined }) {
  const points = (row: Row) => row.values[row.values.length - 1];
  const rankOf = (index: number): number => {
    let i = index;
    while (i > 0 && points(rows[i - 1] as Row) === points(rows[i] as Row)) i--;
    return i + 1;
  };
  const myIndex = rows.findIndex((row) => row.user_id === userId);
  const mine = rows[myIndex];

  if (rows.length === 0) {
    return <p className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground">Todavía no hay nadie acá.</p>;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-4 rounded-2xl border border-primary/60 bg-hero p-5">
        <div>
          <p className="font-display text-3xl font-bold">{mine ? `#${rankOf(myIndex)}` : "—"}</p>
          <p className="text-xs text-muted-foreground">{mine ? "Tu puesto" : "Sin puesto en este ranking"}</p>
        </div>
        <p className="font-display text-3xl font-bold tabular-nums">
          {mine ? points(mine) : 0} <span className="text-sm text-muted-foreground">pts</span>
        </p>
        <Link to="/juego" className="rounded-lg bg-gradient-primary px-4 py-2 text-sm font-bold text-primary-foreground">
          Jugar
        </Link>
      </div>
      <div className="overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-secondary/60 text-xs uppercase sm:tracking-wider text-muted-foreground">
            <tr>
              <th className="w-10 px-2 py-3 text-left">P°</th>
              <th className="px-2 py-3 text-left">Jugador</th>
              {columns.map((column) => (
                <th key={column} className="px-2 py-3 text-right sm:px-3">
                  {column === "Ganados" ? (
                    <>
                      <span className="sm:hidden">Gan.</span>
                      <span className="hidden sm:inline">Ganados</span>
                    </>
                  ) : (
                    column
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr
                key={row.user_id}
                className={cn("fade-up border-t hover:bg-accent/40", row.user_id === userId && "bg-primary/10")}
                style={{ "--i": Math.min(index, 10) } as CSSProperties}
              >
                <td className="px-3 py-3 font-display text-lg font-bold">
                  {rankOf(index) <= 3 ? ["🥇", "🥈", "🥉"][rankOf(index) - 1] : String(rankOf(index)).padStart(2, "0")}
                </td>
                <td className="px-3 py-3">
                  <Link to="/usuario/$id" params={{ id: row.user_id }} className="flex items-center gap-2 font-semibold">
                    <Avatar className="h-8 w-8">
                      {row.avatar_url && <AvatarImage src={row.avatar_url} alt="" />}
                      <AvatarFallback className="bg-secondary text-xs font-bold">{getInitials(nameOf(row))}</AvatarFallback>
                    </Avatar>
                    <span className="max-w-24 truncate sm:max-w-none">{nameOf(row)}</span>
                  </Link>
                </td>
                {row.values.map((value, i) => (
                  <td
                    key={i}
                    className={cn("px-2 py-3 text-right tabular-nums sm:px-3", i === row.values.length - 1 && "font-display text-xl font-bold")}
                  >
                    {columns[i] === "Racha" ? (
                      <span className="inline-flex items-center gap-1">
                        <Flame className="h-4 w-4 text-orange-400" /> {value}
                      </span>
                    ) : (
                      value
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function RankingPage() {
  const { session } = useSession();
  const userId = session?.user.id;
  const [tab, setTab] = useState("games");
  const [period, setPeriod] = useState("day");
  const [scope, setScope] = useState("all");
  const [games, setGames] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);
  const predictions = useLeaderboards(new Date().getFullYear());

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    setGames(null);
    supabase.rpc("games_ranking", { p_period: period, p_friends: scope === "friends" }).then(({ data, error }) => {
      if (cancelled) return;
      if (error) console.error("Ranking de juegos:", error);
      setFailed(Boolean(error));
      setGames(
        ((data ?? []) as unknown as GameRow[]).map((row) => ({ ...row, values: [row.streak, row.won, row.points] })),
      );
    });
    return () => {
      cancelled = true;
    };
  }, [userId, period, scope]);

  const predictionRows: Row[] = (scope === "friends" ? predictions.friends : predictions.everyone).map((row) => ({
    ...row,
    values: [row.scored_races, row.total_points],
  }));

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Ranking"
        subtitle={new Date().toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Toggle options={[["games", "Juegos"], ["predictions", "Predicciones"]]} value={tab} onChange={setTab} />
        <Toggle options={[["all", "Todos"], ["friends", "Amigos"]]} value={scope} onChange={setScope} />
      </div>

      {tab === "games" ? (
        <div className="space-y-3">
          <Toggle options={PERIODS} value={period} onChange={setPeriod} />
          {failed && <p className="text-sm text-destructive">No pudimos cargar el ranking.</p>}
          {games === null ? (
            <div className="skeleton h-72 w-full" />
          ) : (
            <Table columns={["Racha", "Ganados", "Puntos"]} rows={games} userId={userId} />
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">Temporada {predictions.season}.</p>
          {predictions.loading ? (
            <div className="skeleton h-72 w-full" />
          ) : (
            <Table columns={["Carreras", "Puntos"]} rows={predictionRows} userId={userId} />
          )}
        </div>
      )}
    </div>
  );
}