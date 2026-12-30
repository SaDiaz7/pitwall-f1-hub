import { createFileRoute } from "@tanstack/react-router";
import { GridGame } from "@/components/GridGame";
import { PageHeader } from "@/components/PageHeader";

export const Route = createFileRoute("/_privado/grilla")({
  head: () => ({ meta: [{ title: "La grilla — PitWall" }] }),
  component: () => (
    <>
      <PageHeader title="La grilla" subtitle="Un piloto que haya corrido en los dos equipos." />
      <GridGame />
    </>
  ),
});