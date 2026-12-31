import { useEffect, useState } from "react";
import { useSession } from "@/hooks/useSession";
import { supabase } from "@/integrations/supabase/client";

export interface LeaderboardRow {
  user_id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  total_points: number;
  scored_races: number;
}

// Mismos puntos, mismo lugar.
export function computeRanks(rows: LeaderboardRow[]): number[] {
  const ranks: number[] = [];
  rows.forEach((row, index) => {
    const previous = rows[index - 1];
    ranks.push(previous && previous.total_points === row.total_points ? (ranks[index - 1] ?? index + 1) : index + 1);
  });
  return ranks;
}

export function useLeaderboards(requested: number) {
  const { session, loading: sessionLoading } = useSession();
  const userId = session?.user.id;

  const [everyone, setEveryone] = useState<LeaderboardRow[]>([]);
  const [friends, setFriends] = useState<LeaderboardRow[]>([]);
  const [season, setSeason] = useState(requested);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (sessionLoading) return;
    if (!userId) {
      setLoading(false);
      return;
    }
    let cancelled = false;

    async function load() {
      let shown = requested;
      let all = await supabase.rpc("get_leaderboard", { p_season: shown });
      // Si todavía no se puntuó ninguna carrera, se sigue mostrando la temporada anterior.
      if (!all.error && !(all.data ?? []).some((row) => row.scored_races > 0)) {
        shown = requested - 1;
        all = await supabase.rpc("get_leaderboard", { p_season: shown });
      }
      const mine = await supabase.rpc("get_friends_leaderboard", { p_season: shown });
      if (cancelled) return;

      if (all.error || mine.error) {
        console.error("Cargar ranking:", all.error ?? mine.error);
        setError(true);
      } else {
        setEveryone(all.data ?? []);
        setFriends(mine.data ?? []);
        setSeason(shown);
        setError(false);
      }
      setLoading(false);
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [sessionLoading, userId, requested]);

  return { userId, season, everyone, friends, loading, error };
}