import { createFileRoute } from "@tanstack/react-router";
import { OddGame } from "@/components/OddGame";
import { PageHeader } from "@/components/PageHeader";

export const Route = createFileRoute("/_privado/intruso")({
  head: () => ({ meta: [{ title: "El intruso — PitWall" }] }),
  component: () => (
    <>
      <PageHeader title="El intruso" subtitle="Diez pilotos y uno que no encaja." />
      <OddGame />
    </>
  ),
});