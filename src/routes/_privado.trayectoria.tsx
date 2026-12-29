import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { PathGame } from "@/components/PathGame";

export const Route = createFileRoute("/_privado/trayectoria")({
  head: () => ({ meta: [{ title: "Trayectoria — PitWall" }] }),
  component: () => (
    <>
      <PageHeader title="Trayectoria" subtitle="Seguí los equipos y descubrí al piloto." />
      <PathGame />
    </>
  ),
});