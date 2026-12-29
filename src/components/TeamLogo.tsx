import { useState, type ReactNode } from "react";
import { getInitials } from "@/hooks/useProfile";
import { cn } from "@/lib/utils";

export function TeamLogo({
  id,
  name,
  className,
  fallback,
}: {
  id: string;
  name: string;
  className?: string;
  fallback?: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  // "mclaren-ford" o "McLaren/Ford" usan el logo de McLaren.
  const base = id.split(/[-/]/)[0] ?? id;

  return (
    <span
      className={cn(
        "flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full font-display text-lg font-bold",
        className,
      )}
    >
      {failed ? (
        (fallback ?? getInitials(name))
      ) : (
        <img
          src={`/logos/teams/${base}.png`}
          alt=""
          onError={() => setFailed(true)}
          className="h-full w-full object-contain p-2"
        />
      )}
    </span>
  );
}