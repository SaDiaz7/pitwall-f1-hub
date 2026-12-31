import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/hooks/useProfile";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface Item {
  key: string;
  day: string;
  kind: "game" | "card";
  game: string;
  detail: { tries?: number; score?: number; filled?: number; difficulty?: string; name?: string; rarity?: string };
  user: { id: string; name: string; avatar: string | null };
  reactions: Record<string, { count: number; mine: boolean }>;
}

const EMOJIS = ["🔥", "👏", "😂"];
const GAMES: Record<string, string> = {
  circuit: "Adiviná el circuito",
  hl: "¿Más o menos?",
  dg: "Adiviná el piloto",
  path: "Trayectoria",
  mates: "Compañeros",
  odd: "El impostor",
  word: "Wordle de apellido",
  grid: "La grilla",
};
const LEVELS: Record<string, string> = { easy: "fácil", medium: "medio", hard: "difícil", legend: "leyenda" };

function describe({ kind, game, detail }: Item): string {
  if (kind === "card") return `sacó una ${detail.rarity === "mythic" ? "mítica" : "legendaria"}: ${detail.name}`;
  const name = GAMES[game] ?? game;
  const level = detail.difficulty ? ` en ${LEVELS[detail.difficulty]}` : "";
  if (game === "hl") return `acertó ${detail.score} de 10 en ${name}`;
  if (game === "grid") return `completó ${detail.filled}/9 en ${name}${level}`;
  return `ganó ${name}${level} en ${detail.tries} ${detail.tries === 1 ? "intento" : "intentos"}`;
}

export function FriendActivity() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [today, setToday] = useState("");
  const [shown, setShown] = useState(6);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc("friend_activity");
    if (error) {
      console.error("Actividad:", error);
      setItems([]);
      return;
    }
    const result = data as unknown as { today: string; items: Item[] };
    setToday(result.today);
    setItems(result.items);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const react = async (key: string, emoji: string) => {
    setBusy(true);
    const { error } = await supabase.rpc("activity_react", { p_key: key, p_emoji: emoji });
    if (error) console.error("Reaccionar:", error);
    await load();
    setBusy(false);
  };

  const dayLabel = (day: string) => {
    const ago = Math.round((Date.parse(today) - Date.parse(day)) / 86_400_000);
    if (ago === 0) return "Hoy";
    if (ago === 1) return "Ayer";
    return `Hace ${ago} días`;
  };

  return (
    <section className="rounded-2xl border bg-card p-5">
      <h3 className="mb-4 text-xl font-bold uppercase">Actividad de amigos</h3>

      {items === null ? (
        <div className="skeleton h-40 w-full" />
      ) : items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Todavía no hay actividad.{" "}
          <Link to="/amigos" className="font-semibold text-primary hover:underline">
            Sumá amigos
          </Link>{" "}
          o ganá un juego.
        </p>
      ) : (
        <ul className="grid gap-2 lg:grid-cols-2">
          {items.slice(0, shown).map((item, index) => (
            <li
              key={item.key}
              className="fade-up flex gap-3 rounded-xl bg-secondary/60 p-3"
              style={{ "--i": Math.min(index, 8) } as CSSProperties}
            >
              <Link to="/usuario/$id" params={{ id: item.user.id }} className="shrink-0">
                <Avatar className="h-10 w-10">
                  {item.user.avatar && <AvatarImage src={item.user.avatar} alt="" />}
                  <AvatarFallback className="bg-secondary text-xs font-bold">
                    {getInitials(item.user.name)}
                  </AvatarFallback>
                </Avatar>
              </Link>
              <div className="min-w-0 flex-1">
                <p className="text-sm">
                  <span className="font-bold">{item.user.name}</span> {describe(item)}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {EMOJIS.map((emoji) => {
                    const reaction = item.reactions[emoji];
                    return (
                      <button
                        key={emoji}
                        type="button"
                        disabled={busy}
                        onClick={() => void react(item.key, emoji)}
                        aria-pressed={reaction?.mine ?? false}
                        aria-label={`Reaccionar con ${emoji}`}
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-xs tabular-nums transition active:scale-90",
                          reaction?.mine && "border-primary bg-primary/20",
                        )}
                      >
                        {emoji} {reaction?.count ?? ""}
                      </button>
                    );
                  })}
                  <span className="ml-auto text-xs text-muted-foreground">{dayLabel(item.day)}</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {items && items.length > shown && (
        <button
          type="button"
          onClick={() => setShown((n) => n + 10)}
          className="mt-3 text-sm font-semibold text-primary hover:underline"
        >
          Ver más
        </button>
      )}
    </section>
  );
}