import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { timeAgo } from "@/components/HomeNews";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useGpWallPreview } from "@/hooks/useGpWallPreview";
import { useNow } from "@/hooks/useNow";
import { getInitials } from "@/hooks/useProfile";
import { useSession } from "@/hooks/useSession";
import { wallState } from "@/lib/gp-wall";
import type { GrandPrix } from "@/lib/types";
import { cn } from "@/lib/utils";

// Vista previa del muro del Gran Premio que está en juego (el próximo, o el último si todavía está abierto).
export function GpWallPreview({
  next,
  last,
  className,
}: {
  next: GrandPrix | undefined;
  last: GrandPrix | undefined;
  className?: string | undefined;
}) {
  const { session, loading: sessionLoading } = useSession();
  const now = useNow(60_000);

  const gp = [next, last].find((item) => item !== undefined && wallState(item, now) === "open") ?? null;
  const season = gp ? Number(gp.date.slice(0, 4)) : null;
  const { posts, loading } = useGpWallPreview(season, gp ? gp.round : null);

  if (sessionLoading || !session || !gp) return null;

  const wallLink = (
    <Link
      to="/gp/$round"
      params={{ round: String(gp.round) }}
      hash="muro"
      className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-primary px-3 py-1.5 text-sm font-bold text-primary-foreground transition-transform hover:scale-105 active:scale-95 motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100"
    >
      {posts.length === 0 ? "Escribir en el muro" : "Ir al muro →"}
    </Link>
  );

  return (
    <section className={cn("fade-up rounded-2xl border bg-card p-4 md:p-5", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold uppercase">Muro del {gp.name}</h2>
        </div>
        {wallLink}
      </div>

      {loading ? (
        <div className="mt-3 grid gap-2 md:grid-cols-3">
          <div className="skeleton h-20" />
          <div className="skeleton h-20" />
          <div className="skeleton h-20" />
        </div>
      ) : posts.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Todavía no hay mensajes. ¡Escribí el primero!</p>
      ) : (
        <ul className="mt-3 grid gap-2 md:grid-cols-3">
          {posts.map((post, index) => {
            const name = post.display_name || post.username || "Sin nombre";

            return (
              <li
                key={post.post_id}
                className="fade-up rounded-xl border bg-background/40 p-3"
                style={{ "--i": index } as CSSProperties}
              >
                <div className="flex items-center gap-2">
                  <Avatar className="h-7 w-7 shrink-0">
                    {post.avatar_url && <AvatarImage src={post.avatar_url} alt="" />}
                    <AvatarFallback className="bg-secondary text-[10px] font-bold">{getInitials(name)}</AvatarFallback>
                  </Avatar>
                  <p className="min-w-0 flex-1 truncate text-sm font-semibold">{name}</p>
                  <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(post.created_at, now)}</span>
                </div>
                <p className="mt-1.5 line-clamp-2 break-words text-sm text-muted-foreground">{post.body}</p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}