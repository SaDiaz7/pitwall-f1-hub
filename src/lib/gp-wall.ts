import type { GrandPrix } from "@/lib/types";

const DAY_MS = 24 * 3_600_000;

// El muro de un Gran Premio se abre 5 días antes de la carrera y se cierra 3 días después.
export const WALL_OPEN_BEFORE_MS = 5 * DAY_MS;
export const WALL_CLOSE_AFTER_MS = 3 * DAY_MS;

export type WallState = "unknown" | "before" | "open" | "closed";

function raceStartMs(gp: Pick<GrandPrix, "sessions">): number | null {
  const iso = gp.sessions.find((session) => session.name === "Carrera")?.start;
  const ms = iso ? Date.parse(iso) : Number.NaN;
  return Number.isFinite(ms) ? ms : null;
}

export function wallState(gp: Pick<GrandPrix, "sessions">, now: number | null): WallState {
  const start = raceStartMs(gp);
  if (now === null || start === null) return "unknown";
  if (now < start - WALL_OPEN_BEFORE_MS) return "before";
  if (now > start + WALL_CLOSE_AFTER_MS) return "closed";
  return "open";
}