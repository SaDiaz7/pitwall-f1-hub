import { createFileRoute } from "@tanstack/react-router";
import { DailyGamePage } from "@/pages/DailyGamePage";

export const Route = createFileRoute("/_privado/juego-hoy")({
  head: () => ({ meta: [{ title: "Juego de hoy — PitWall" }] }),
  component: DailyGamePage,
});