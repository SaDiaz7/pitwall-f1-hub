import { useCallback, useEffect, useState } from "react";
import { useSession } from "@/hooks/useSession";
import { supabase } from "@/integrations/supabase/client";

export interface WallPreviewPost {
  post_id: string;
  user_id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  body: string;
  created_at: string;
}

const POLL_MS = 60_000;
const PREVIEW_COUNT = 3;

// Los últimos mensajes del muro de un Gran Premio, para mostrar en Inicio.
export function useGpWallPreview(season: number | null, round: number | null) {
  const { session, loading: sessionLoading } = useSession();
  const userId = session?.user.id;

  const [posts, setPosts] = useState<WallPreviewPost[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (season === null || round === null) return;

    const { data, error } = await supabase.rpc("get_gp_wall", {
      p_season: season,
      p_round: round,
      p_limit: PREVIEW_COUNT,
    });
    if (error) {
      console.error("Vista previa del muro:", error);
      setLoading(false);
      return;
    }

    setPosts(
      (data ?? []).map((row) => ({
        post_id: row.post_id,
        user_id: row.user_id,
        username: row.username,
        display_name: row.display_name,
        avatar_url: row.avatar_url,
        body: row.body,
        created_at: row.created_at,
      })),
    );
    setLoading(false);
  }, [season, round]);

  useEffect(() => {
    if (sessionLoading) return;
    if (!userId || season === null || round === null) {
      setPosts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    void load();

    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, POLL_MS);
    return () => window.clearInterval(id);
  }, [sessionLoading, userId, season, round, load]);

  return { posts, loading };
}