import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/pages/SettingsPage";

const TABS = ["perfil", "cuenta", "privacidad", "notificaciones", "app"] as const;
export type SettingsTab = (typeof TABS)[number];

export const Route = createFileRoute("/_privado/ajustes")({
  // Permite abrir una pestaña directo: /ajustes?tab=app
  validateSearch: (search: Record<string, unknown>): { tab?: SettingsTab } => {
    const tab = search["tab"];
    return typeof tab === "string" && (TABS as readonly string[]).includes(tab)
      ? { tab: tab as SettingsTab }
      : {};
  },
  head: () => ({
    meta: [
      { title: "Ajustes — PitWall" },
      { name: "description", content: "Perfil, privacidad y notificaciones." },
      { property: "og:title", content: "Ajustes — PitWall" },
      { property: "og:description", content: "Perfil, privacidad y notificaciones." },
    ],
  }),
  component: SettingsPage,
});