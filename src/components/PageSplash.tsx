import { useEffect, useState, type CSSProperties } from "react";

// Tiene que ser un poco más que la duración de .splash en styles.css (1.6 s):
// el CSS hace el fundido y esto saca el elemento de la página.
const REMOVE_AFTER_MS = 1700;

const CELESTE = "#74acdf";

type Variant = "pitwall" | "colapinto";

export function PageSplash({ variant = "pitwall" }: { variant?: Variant }) {
  const [visible, setVisible] = useState(true);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), REMOVE_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      onClick={() => setVisible(false)}
      className="splash fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-background bg-hero px-6"
    >
      {variant === "pitwall" ? (
        <div className="flex items-center gap-3 font-display text-6xl font-bold uppercase italic tracking-wide md:gap-4 md:text-8xl">
          <span className="splash-bar h-14 w-4 rounded-sm bg-gradient-primary shadow-glow md:h-20 md:w-5" />
          <span>
            <span className="fade-up inline-block" style={{ "--i": 3 } as CSSProperties}>
              Pit
            </span>
            <span className="fade-up inline-block text-primary" style={{ "--i": 4 } as CSSProperties}>
              Wall
            </span>
          </span>
        </div>
      ) : (
        <div className="flex flex-col items-center">
          {imageFailed ? (
            <span
              className="splash-pop font-display text-9xl font-bold italic leading-none md:text-[12rem]"
              style={{ color: CELESTE }}
            >
              43
            </span>
          ) : (
            <img
              src="/carga_colapinto43.png"
              alt=""
              decoding="async"
              onError={() => setImageFailed(true)}
              className="splash-pop h-40 w-auto object-contain md:h-60"
            />
          )}
          <p
            className="fade-up mt-3 font-display text-3xl font-bold uppercase italic tracking-wide md:text-5xl"
            style={{ "--i": 4 } as CSSProperties}
          >
            Franco Colapinto
          </p>
        </div>
      )}

      <div
        className="splash-stripe mt-6 h-1.5 w-48 rounded-full md:w-72"
        style={
          variant === "pitwall"
            ? { backgroundImage: "repeating-linear-gradient(-45deg, var(--primary) 0 6px, transparent 6px 12px)" }
            : { backgroundImage: `linear-gradient(to bottom, ${CELESTE} 0 33.3%, #ffffff 33.3% 66.6%, ${CELESTE} 66.6%)` }
        }
      />
    </div>
  );
}