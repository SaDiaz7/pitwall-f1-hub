import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

export interface PodiumEntry {
  key: string;
  // Si se pasa, al tocar se abre la ficha del piloto.
  driverId?: string;
  position: number;
  name: string;
  detail: string;
  color: string;
  avatar: ReactNode;
}

const HEIGHTS = ["h-20", "h-14", "h-10"];

// Recibe las entradas en orden (1.º, 2.º, 3.º) y las muestra como 2.º, 1.º, 3.º.
export function Podium({ entries }: { entries: PodiumEntry[] }) {
  const order = [1, 0, 2];

  return (
    <ol className="grid grid-cols-3 items-end gap-2">
      {order.map((index) => {
        const entry = entries[index];
        if (!entry) return <li key={index} />;

                const content = (
          <>
            <div className="flex rounded-full border-4" style={{ borderColor: entry.color }}>
              {entry.avatar}
            </div>
            <p className="mt-1 w-full truncate text-sm font-bold">{entry.name}</p>
            <p className="text-xs tabular-nums text-muted-foreground">{entry.detail}</p>
            <div className={`relative mt-2 w-full overflow-hidden rounded-t-xl ${HEIGHTS[index] ?? "h-10"}`}>
              <div className="absolute inset-0 opacity-40" style={{ backgroundColor: entry.color }} />
              <span className="relative font-display text-3xl font-bold">{entry.position}</span>
            </div>
          </>
        );
        const column = "flex w-full min-w-0 flex-col items-center text-center";

        return (
          <li key={entry.key} className="min-w-0">
            {entry.driverId ? (
              <Link
                to="/piloto/$id"
                params={{ id: entry.driverId }}
                aria-label={`Ver la ficha de ${entry.name}`}
                className={`${column} transition hover:brightness-125 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100`}
              >
                {content}
              </Link>
            ) : (
              <div className={column}>{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}