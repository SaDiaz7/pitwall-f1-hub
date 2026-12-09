import { useMemo, useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { MasonryGrid } from "@/components/MasonryGrid";
import { WallpaperModal } from "@/components/WallpaperModal";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useSession } from "@/hooks/useSession";
import { useWallpapers } from "@/hooks/useWallpapers";
import { getWallpaperUrls, type Wallpaper } from "@/lib/wallpapers";

const MAX = 12;

// Proporción de cada fondo (con un límite para que ninguno quede enorme).
const ratioOf = (w: Wallpaper) => Math.min(2, Math.max(0.5, w.width / w.height));

export function ColapintoWallpapers({ driverId }: { driverId: string }) {
  const { session } = useSession();
  const isAdmin = useIsAdmin();
  const { wallpapers, loading, reload } = useWallpapers();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const mine = useMemo(() => wallpapers.filter((w) => w.driver_id === driverId), [wallpapers, driverId]);
  const shown = useMemo(() => mine.slice(0, MAX), [mine]);
  const selected = selectedId ? (mine.find((w) => w.id === selectedId) ?? null) : null;

  if (loading) {
    return (
      <section>
        <div className="skeleton mb-3 h-8 w-56" />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i} className="skeleton aspect-[3/4]" />
          ))}
        </ul>
      </section>
    );
  }

  if (mine.length === 0) return null;

  return (
    <section>
      <div className="mb-3 flex items-end justify-between gap-4">
        <h2 className="text-2xl font-bold uppercase">Fondos de Franco</h2>
        <Link to="/fondos" className="text-sm font-semibold text-primary hover:underline">
          Ver todos los fondos
        </Link>
      </div>

      <MasonryGrid
        items={shown}
        getKey={(w) => w.id}
        getRatio={ratioOf}
        minColumnPx={170}
        maxColumns={6}
        footerUnits={0}
        renderItem={(w, index) => (
          <div className="fade-up" style={{ "--i": Math.min(index, 8) } as CSSProperties}>
            <button
              type="button"
              onClick={() => setSelectedId(w.id)}
              aria-label={`Ver fondo de ${w.driver_name ?? "Franco"} (${w.year})`}
              className="card-link group relative block w-full overflow-hidden rounded-2xl border bg-secondary"
              style={{ aspectRatio: String(ratioOf(w)) }}
            >
              <img
                src={getWallpaperUrls(w.id).thumb}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
              <span className="absolute bottom-2 left-2 rounded-md bg-background/80 px-2 py-0.5 text-xs font-bold backdrop-blur">
                {w.year}
              </span>
            </button>
          </div>
        )}
      />

      {selected && (
        <WallpaperModal
          wallpaper={selected}
          isAdmin={isAdmin}
          canDownload={Boolean(session)}
          onClose={() => setSelectedId(null)}
          onUpdated={() => {
            void reload();
          }}
          onDeleted={() => {
            setSelectedId(null);
            void reload();
          }}
        />
      )}
    </section>
  );
}