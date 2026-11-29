import { createFileRoute, notFound } from "@tanstack/react-router";
import { DataError } from "@/components/DataError";
import { getSchedule } from "@/lib/f1";
import { GpWallPage } from "@/pages/GpWallPage";

export const Route = createFileRoute("/_privado/muro/$round")({
  head: () => ({
    meta: [{ title: "Muro del Gran Premio — PitWall" }],
  }),
  loader: async ({ params }) => {
    const round = Number(params.round);
    const schedule = await getSchedule();
    const gp = schedule.find((item) => item.round === round);
    if (!gp) throw notFound();
    return { gp };
  },
  errorComponent: DataError,
  notFoundComponent: () => (
    <div className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground">
      No encontramos ese Gran Premio.
    </div>
  ),
  component: GpWallPage,
});