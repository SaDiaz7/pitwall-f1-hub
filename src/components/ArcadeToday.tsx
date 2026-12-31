import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

const GAMES = [
  ["path", "/trayectoria", "Trayectoria"],
  ["mates", "/companeros", "Compañeros"],
  ["odd", "/intruso", "El impostor"],
  ["word", "/apellido", "Wordle de apellido"],
  ["grid", "/grilla", "La grilla"],
] as const;

export function ArcadeToday() {
  const [status, setStatus] = useState<Record<string, { finished: boolean; solved: boolean }>>({});

  useEffect(() => {
    supabase.rpc("arcade_status").then(({ data, error }) => {
      if (error) console.error("Juegos de hoy:", error);
      else setStatus((data ?? {}) as unknown as Record<string, { finished: boolean; solved: boolean }>);
    });
  }, []);

  return (
    <section className="flex-1 rounded-2xl border bg-card p-5">
      <h3 className="mb-3 text-xl font-bold uppercase">Más para jugar hoy</h3>
      <ul className="space-y-2">
        {GAMES.map(([id, to, name]) => {
          const game = status[id];
          return (
            <li key={id}>
              <Link
                to={to}
                className="card-link flex items-center justify-between gap-3 rounded-xl bg-secondary/60 px-3 py-2.5 text-sm font-semibold"
              >
                {name}
                <span className={game?.finished ? "text-muted-foreground" : "text-primary"}>
                  {game?.finished ? (game.solved ? "✓ Ganado" : "✗ Perdido") : game ? "Seguir →" : "Jugar →"}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}