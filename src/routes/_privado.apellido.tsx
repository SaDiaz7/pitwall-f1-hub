import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { WordGame } from "@/components/WordGame";

export const Route = createFileRoute("/_privado/apellido")({
  head: () => ({ meta: [{ title: "Apellido oculto — PitWall" }] }),
  component: () => (
    <>
      <PageHeader title="Apellido oculto" subtitle="Un piloto, un apellido, seis intentos." />
      <WordGame />
    </>
  ),
});