import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { PathGame } from "@/components/PathGame";

export const Route = createFileRoute("/_privado/companeros")({
  head: () => ({ meta: [{ title: "Compañeros — PitWall" }] }),
  component: () => (
    <>
      <PageHeader title="Compañeros" subtitle="¿Quién compartió equipo con todos ellos?" />
      <PathGame game="mates" />
    </>
  ),
});