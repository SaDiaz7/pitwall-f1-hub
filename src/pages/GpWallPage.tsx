import { Link, getRouteApi } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { GpWall } from "@/components/GpWall";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { useNow } from "@/hooks/useNow";
import { useSession } from "@/hooks/useSession";
import { formatDate } from "@/lib/format";
import { wallState } from "@/lib/gp-wall";

const route = getRouteApi("/_privado/muro/$round");

export function GpWallPage() {
  const { gp } = route.useLoaderData();
  const { session, loading } = useSession();
  const now = useNow(30_000);

  const season = Number(gp.date.slice(0, 4));
  const state = wallState(gp, now);
  const canPost = state === "open";
  const closedNote =
    state === "before"
      ? "El muro se abre 5 días antes de la carrera. ¡Volvé en esos días!"
      : "El muro de este Gran Premio ya cerró. Podés leer los mensajes.";

  return (
    <>
      <Link
        to="/gp/$round"
        params={{ round: String(gp.round) }}
        className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Volver al Gran Premio
      </Link>

      <PageHeader title="Muro" subtitle={`${gp.name} · ${gp.circuit}`} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,42rem)_20rem] lg:items-start">
        <div className="min-w-0">
          {loading ? (
            <div className="skeleton h-40" />
          ) : !session ? (
            <div className="rounded-2xl border bg-card p-5 text-sm text-muted-foreground">
              <Link to="/login" className="font-semibold text-primary hover:underline">
                Iniciá sesión
              </Link>{" "}
              para leer y escribir en el muro de este Gran Premio.
            </div>
          ) : (
            <GpWall
              season={season}
              round={gp.round}
              userId={session.user.id}
              canPost={canPost}
              closedNote={closedNote}
            />
          )}
        </div>

        <aside className="fade-up space-y-3 rounded-2xl border bg-card p-5 lg:sticky lg:top-6">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <StatusBadge status={gp.status} />
            <span className="text-muted-foreground">Ronda {gp.round}</span>
          </div>
          <p className="text-sm text-muted-foreground">
            {formatDate(gp.date, { day: "numeric", month: "long", year: "numeric" })}
          </p>
          <ul className="space-y-1.5 text-sm text-muted-foreground">
            <li>Abierto desde 5 días antes de la carrera hasta 3 días después.</li>
            <li>Hasta 280 caracteres, sin links.</li>
            <li>Podés reaccionar con emojis y borrar tus mensajes.</li>
          </ul>
          <Link
            to="/gp/$round"
            params={{ round: String(gp.round) }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            Ver horarios y clasificación <ArrowRight className="h-4 w-4" />
          </Link>
        </aside>
      </div>
    </>
  );
}