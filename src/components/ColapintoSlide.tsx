import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

const CELESTE = "#74acdf";

export function ColapintoSlide() {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section
      className="relative flex h-full min-h-[19rem] overflow-hidden rounded-2xl border bg-hero md:min-h-[21rem]"
      style={{ borderColor: `color-mix(in oklab, ${CELESTE} 55%, transparent)` }}
    >
      {!imageFailed && (
        <img
          src="/hero_colapinto.jpg"
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-[72%_center]"
        />
      )}
      <div aria-hidden="true" className="champion-overlay absolute inset-0" />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1.5"
        style={{
          backgroundImage: `linear-gradient(to bottom, ${CELESTE} 0 33.3%, #ffffff 33.3% 66.6%, ${CELESTE} 66.6%)`,
        }}
      />

      <div className="relative flex flex-col justify-end gap-3 p-6 md:max-w-md md:justify-center md:p-8">
        <h2 className="font-display text-4xl font-bold uppercase italic leading-none text-white md:text-6xl">
          Zona Colapinto
        </h2>
        <p className="max-w-xs text-sm text-white/80 md:text-base">
          Resultados, próxima carrera, noticias y fondos de Franco.
        </p>
        <Link
          to="/colapinto"
          className="mt-1 inline-flex w-fit items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold text-slate-900 transition-transform hover:scale-105 active:scale-95 motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100"
          style={{ backgroundColor: CELESTE }}
        >
          Entrar a la Zona Colapinto <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}