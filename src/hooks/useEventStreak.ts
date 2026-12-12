import { useCallback, useEffect, useState } from "react";
import { useSession } from "@/hooks/useSession";
import { supabase } from "@/integrations/supabase/client";
import type { AlbumCard } from "@/lib/album";

export type EventStreak =
  | { active: false }
  | {
      active: true;
      edition: string;
      label: string;
      target: number;
      streak: number;
      claimable: boolean;
      free_claimed_today: boolean;
      ends_on: string;
      rewards_claimed: number;
    };

const KNOWN_ERRORS = [
  "Todavía no completaste la racha",
  "No hay una edición especial activa",
  "No hay cartas disponibles",
  "Necesitás iniciar sesión",
];

export type StreakClaimResponse = { ok: true; cards: AlbumCard[] } | { ok: false; message: string };

export function useEventStreak() {
  const { session, loading: sessionLoading } = useSession();
  const userId = session?.user.id;

  const [data, setData] = useState<EventStreak | null>(null);

  const refresh = useCallback(async () => {
    const { data: payload, error } = await supabase.rpc("album_event_streak_status");
    if (error) {
      console.error("Racha de evento:", error);
      return;
    }
    setData(payload as unknown as EventStreak);
  }, []);

  useEffect(() => {
    if (sessionLoading || !userId) return;
    void refresh();
  }, [sessionLoading, userId, refresh]);

  const claim = useCallback(async (): Promise<StreakClaimResponse> => {
    const { data: payload, error } = await supabase.rpc("album_claim_event_streak");
    if (error) {
      console.error("Reclamar sobre de la racha:", error);
      void refresh();
      return {
        ok: false,
        message: KNOWN_ERRORS.find((text) => error.message.includes(text)) ?? "No pudimos reclamar el sobre. Probá de nuevo.",
      };
    }

    const result = payload as unknown as { cards?: AlbumCard[] };
    await refresh();
    return { ok: true, cards: result.cards ?? [] };
  }, [refresh]);

  return { data, claim };
}