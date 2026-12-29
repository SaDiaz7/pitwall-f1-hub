import { useCallback, useState } from "react";
import { Link } from "@tanstack/react-router";
import { DailyGame } from "@/components/DailyGame";
import { DailyPack } from "@/components/DailyPack";
import { GuessDriverGame } from "@/components/GuessDriverGame";
import { GuessDriverPack } from "@/components/GuessDriverPack";
import { HigherLowerGame } from "@/components/HigherLowerGame";
import { HigherLowerPack } from "@/components/HigherLowerPack";
import { PageHeader } from "@/components/PageHeader";
import { useSession } from "@/hooks/useSession";
import { useTodayGame } from "@/hooks/useTodayGame";
import { GAME_LABELS } from "@/lib/games";

export function DailyGamePage() {
  const { session, loading: sessionLoading } = useSession();
  const { info, loading } = useTodayGame();
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  const today = info?.today ?? null;

  return (
    <>
      <Link to="/juego" className="mb-4 inline-block text-sm font-semibold text-muted-foreground hover:text-foreground">
        ← Volver a Juegos
      </Link>
      <PageHeader title={GAME_LABELS[today ?? ""] ?? "Juego de hoy"} subtitle="El juego de hoy te da un sobre de cartas." />

      {loading || sessionLoading ? (
        <div className="skeleton h-72 w-full" />
      ) : !today ? (
        <p className="text-sm text-muted-foreground">Hoy no hay juego diario. ¡Volvé mañana!</p>
      ) : !session ? (
        <Link to="/registro" className="font-semibold text-primary hover:underline">
          Creá una cuenta gratis para jugar →
        </Link>
      ) : (
        <div className="space-y-6">
          {today === "circuit" && <DailyGame onFinished={refresh} />}
          {today === "hl" && <HigherLowerGame onFinished={refresh} />}
          {today === "dg" && <GuessDriverGame onFinished={refresh} />}
          <div className="max-w-3xl">
            {today === "circuit" && <DailyPack refreshKey={version} />}
            {today === "hl" && <HigherLowerPack refreshKey={version} />}
            {today === "dg" && <GuessDriverPack refreshKey={version} />}
          </div>
        </div>
      )}
    </>
  );
}