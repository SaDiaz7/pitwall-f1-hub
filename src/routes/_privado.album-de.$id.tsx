import { createFileRoute } from "@tanstack/react-router";
import { UserAlbumPage } from "@/pages/UserAlbumPage";

export const Route = createFileRoute("/_privado/album-de/$id")({
  head: () => ({
    meta: [{ title: "Álbum — PitWall" }],
  }),
  component: UserAlbumPage,
});