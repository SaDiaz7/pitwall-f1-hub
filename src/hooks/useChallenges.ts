import { useCallback, useEffect, useState } from "react";
import { useSession } from "@/hooks/useSession";
import { supabase } from "@/integrations/supabase/client";
import type { ChallengesData } from "@/lib/challenges";

const KNOWN_ERRORS = [
  "Solo podés retar a tus amigos",
  "No podés retarte a vos mismo",
  "Hoy no hay juego diario",
  "Tu amigo ya empezó el juego de hoy",
  "Llegaste al límite de retos de hoy",
  "Ya hay un reto con esta persona para hoy",
  "No encontramos ese reto",
  "Este reto ya fue respondido",
  "Este reto ya venció",
  "Ya empezaste el juego de hoy, no podés aceptar este reto",
  "Necesitás iniciar sesión",
];

export type ChallengeResponse = { ok: true } | { ok: false; message: string };

export function useChallenges(refreshKey = 0) {
  const { session, loading: sessionLoading } = useSession();
  const userId = session?.user.id;

  const [data, setData] = useState<ChallengesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    const { data: payload, error: rpcError } = await supabase.rpc("get_my_challenges");
    if (rpcError) {
      console.error("Cargar retos:", rpcError);
      setError(true);
      setLoading(false);
      return;
    }
    setData(payload as unknown as ChallengesData);
    setError(false);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (sessionLoading) return;
    if (!userId) {
      setData(null);
      setLoading(false);
      return;
    }
    void load();
  }, [sessionLoading, userId, load, refreshKey]);

  const challenge = useCallback(
    async (friendId: string): Promise<ChallengeResponse> => {
      const { error: rpcError } = await supabase.rpc("game_challenge_friend", { p_friend: friendId });
      if (rpcError) {
        console.error("Retar a un amigo:", rpcError);
        const known = KNOWN_ERRORS.find((text) => rpcError.message.includes(text));
        void load();
        return { ok: false, message: known ?? "No pudimos enviar el reto. Probá de nuevo." };
      }
      await load();
      return { ok: true };
    },
    [load],
  );

  const respond = useCallback(
    async (challengeId: string, accept: boolean): Promise<ChallengeResponse> => {
      const { error: rpcError } = await supabase.rpc("game_challenge_respond", {
        p_challenge: challengeId,
        p_accept: accept,
      });
      if (rpcError) {
        console.error("Responder un reto:", rpcError);
        const known = KNOWN_ERRORS.find((text) => rpcError.message.includes(text));
        void load();
        return { ok: false, message: known ?? "No pudimos responder el reto. Probá de nuevo." };
      }
      await load();
      return { ok: true };
    },
    [load],
  );

  return { data, loading, error, challenge, respond, reload: load };
}