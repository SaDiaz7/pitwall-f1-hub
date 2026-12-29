import { useState } from "react";
import { getInitials } from "@/hooks/useProfile";
import { cn } from "@/lib/utils";

export function TeamLogo({ id, name, className }: { id: string; name: string; className?: string }) {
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
        getInitials(name)
      ) : (
        <img
          src={`/logos/teams/${base}.png`}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain p-2"
        />
      )}
    </span>
  );
}