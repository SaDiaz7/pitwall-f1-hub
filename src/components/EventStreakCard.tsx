import { useState } from "react";
import { AnimatedBar } from "@/components/AnimatedBar";
import { PackReveal } from "@/components/DailyPack";
import { Button } from "@/components/ui/button";
import { useEventStreak } from "@/hooks/useEventStreak";
import type { AlbumCard } from "@/lib/album";
import { cn } from "@/lib/utils";

const RED = "#dc2626";
const STRIPES = "repeating-linear-gradient(45deg, #dc2626 0 6px, #fafafa 6px 12px)";

export function EventStreakCard({ className }: { className?: string }) {
  const { data, claim } = useEventStreak();
  const [claiming, setClaiming] = useState(false);
  const [reward, setReward] = useState<AlbumCard[] | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  if (reward) {
    return (
      <div className={cn("fade-up space-y-3 rounded-2xl border border-red-400/40 bg-hero p-5", className)}>
        <PackReveal cards={reward} title="Tu sobre navideño" />
        <Button
          type="button"
          variant="outline"
          onClick={() => setReward(null)}
          className="transition-transform active:scale-95"
        >
          Cerrar
        </Button>
      </div>
    );
  }

  if (!data || !data.active) return null;

  const shown = Math.min(data.streak, data.target);
  const percent = Math.round((shown / data.target) * 100);
  const endLabel = new Date(`${data.ends_on}T12:00:00`).toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
  });
  const hint = data.claimable
    ? "¡Completaste la racha! Reclamá tu sobre con una carta navideña."
    : data.free_claimed_today
      ? "Volvé mañana por tu sobre gratis para sumar otro día."
      : "Reclamá tu sobre gratis de hoy para sumar un día a la racha.";

  const onClaim = async () => {
    setClaiming(true);
    setMessage(null);
    const result = await claim();
    setClaiming(false);

    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    setReward(result.cards);
  };

  return (
    <section
      className={cn(
        "fade-up relative overflow-hidden rounded-2xl border bg-card p-5 pt-6",
        data.claimable ? "border-red-400/70 shadow-glow" : "border-red-400/30",
        className,
      )}
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5" style={{ backgroundImage: STRIPES }} />

      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-display text-xl font-bold uppercase">❄ Racha navideña</h2>
        <span className="text-sm font-semibold tabular-nums text-muted-foreground">
          {shown}/{data.target} días
        </span>
      </div>

      <AnimatedBar percent={percent} color={RED} className="mt-2 h-2 max-w-md" />

      <p className="mt-2 text-sm text-muted-foreground">{hint}</p>
      <p className="text-xs text-muted-foreground">
        Cada {data.target} días seguidos con tu sobre gratis ganás un sobre con 1 carta de {data.label}. Hasta el{" "}
        {endLabel}.
      </p>

      {message && <p className="mt-2 rounded-md bg-destructive/15 p-2 text-sm text-destructive">{message}</p>}

      {data.claimable && (
        <Button
          type="button"
          disabled={claiming}
          onClick={() => void onClaim()}
          className="mt-3 bg-gradient-primary font-semibold transition-transform active:scale-95"
        >
          {claiming ? "Abriendo…" : "Reclamar sobre navideño"}
        </Button>
      )}
    </section>
  );
}