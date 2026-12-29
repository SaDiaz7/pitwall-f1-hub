import { useState } from "react";
import { localDriverNumber } from "@/lib/driver-assets";
import { cn } from "@/lib/utils";

export function DriverNumber({
  id,
  number,
  local = true,
  className,
}: {
  id: string;
  number: number | string;
  local?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = local ? localDriverNumber(id) : null;

  if (!src || failed) {
    return <span className="font-display font-bold text-primary">{number}</span>;
  }

  return (
    <img
      src={src}
      alt={`Número ${number}`}
      onError={() => setFailed(true)}
      className={cn("w-auto shrink-0 object-contain", className)}
    />
  );
}