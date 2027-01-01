import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { useSession } from "@/hooks/useSession";
import { DEFAULT_STYLE, parseStyle, type BingoStyle } from "@/lib/bingo";
import type { ActionResult } from "@/lib/wallpapers";

export function useBingoStyle(season: number) {
  const { session, loading: sessionLoading } = useSession();
  const userId = session?.user.id;
  const [style, setStyle] = useState<BingoStyle>(DEFAULT_STYLE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionLoading) return;
    if (!userId) {
      setStyle(DEFAULT_STYLE);
      setLoading(false);
      return;
    }
    supabase.rpc("bingo_get_style", { p_season: season }).then(({ data, error }) => {
      if (error) console.error("Cargar diseño:", error);
      else setStyle(parseStyle(data));
      setLoading(false);
    });
  }, [sessionLoading, userId, season]);

  const saveStyle = useCallback(
    async (next: BingoStyle): Promise<ActionResult> => {
      const { error } = await supabase.rpc("bingo_save_style", {
        p_season: season,
        p_style: next as unknown as Json,
      });
      if (error) {
        console.error("Guardar diseño:", error);
        return { ok: false, message: "Se guardaron los textos, pero no el diseño." };
      }
      setStyle(next);
      return { ok: true };
    },
    [season],
  );

  return { style, loading, saveStyle };
}