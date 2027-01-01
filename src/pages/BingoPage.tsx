import { useEffect, useState, type CSSProperties } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useBingo } from "@/hooks/useBingo";
import { useBingoStyle } from "@/hooks/useBingoStyle";
import {
  BINGO_CELLS, BINGO_IDEAS, BINGO_THEMES, CELL_COLORS, MAX_CELL_LENGTH, MAX_TITLE_LENGTH, STICKERS,
  completedLines, freeIndex,
  type BingoStyle, type CellColorId, type CellDecor, type ThemeId,
} from "@/lib/bingo";
import { shareBingo } from "@/lib/bingo-image";
import { DRIVER_PHOTO_IDS, localDriverPhoto } from "@/lib/driver-assets";
import { cn } from "@/lib/utils";

const blankDrafts = () => Array.from({ length: BINGO_CELLS }, () => "");
const driverName = (id: string) => id.split("_").pop()?.replace(/^./, (l) => l.toUpperCase()) ?? id;
const pickIdeas = (used: string[]) =>
  BINGO_IDEAS.filter((idea) => !used.includes(idea)).sort(() => Math.random() - 0.5);

export function BingoPage() {
  const season = new Date().getFullYear();
  const { cells, loading, error, saveCard, toggle } = useBingo(season);
  const { style: saved, loading: styleLoading, saveStyle } = useBingoStyle(season);

  const [editing, setEditing] = useState(false);
  const [drafts, setDrafts] = useState<string[]>(blankDrafts);
  const [draftStyle, setDraftStyle] = useState<BingoStyle>(saved);
  const [selected, setSelected] = useState(0);
  const [popped, setPopped] = useState<number | null>(null);
  const [party, setParty] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const ready = !loading && !styleLoading;
  const hasCard = cells.some((c) => c !== null);
  const style = editing ? draftStyle : saved;
  const theme = BINGO_THEMES[style.theme];
  const total = style.size * style.size;
  const free = freeIndex(style);
  const title = style.title.trim() || `Bingo F1 ${season}`;

  const startEditing = () => {
    const texts = cells.map((c) => c?.text ?? "");
    const firstEmpty = texts.findIndex((t, i) => !t && i !== freeIndex(saved));
    setDrafts(texts);
    setDraftStyle(saved);
    setSelected(firstEmpty >= 0 && firstEmpty < saved.size * saved.size ? firstEmpty : 0);
    setMessage(null);
    setEditing(true);
  };

  // Si todavía no hay bingo, arranca directo en el editor.
  useEffect(() => {
    if (!ready || initialized) return;
    setInitialized(true);
    if (!hasCard) startEditing();
  });

  useEffect(() => {
    if (!party) return;
    const timer = setTimeout(() => setParty(0), 3200);
    return () => clearTimeout(timer);
  }, [party]);

  const marked = Array.from({ length: total }, (_, i) => i === free || cells[i]?.marked === true);
  const lines = completedLines(marked, style.size);
  const winners = new Set(lines.flat());
  const playable = cells.slice(0, total).filter((c, i) => c && i !== free).length;
  const done = cells.slice(0, total).filter((c, i) => c?.marked && i !== free).length;

  const setText = (position: number, text: string) =>
    setDrafts((current) => current.map((d, i) => (i === position ? text : d)));

  const setDecor = (patch: { c?: CellColorId | null; s?: string | null; p?: string | null }) =>
    setDraftStyle((current) => {
      const next: CellDecor = { ...current.cells[String(selected)] };
      if (patch.c === null) delete next.c;
      else if (patch.c) next.c = patch.c;
      if (patch.s === null) delete next.s;
      else if (patch.s) {
        next.s = patch.s;
        delete next.p; // sticker o foto, uno solo para que se lea
      }
      if (patch.p === null) delete next.p;
      else if (patch.p) {
        next.p = patch.p;
        delete next.s;
      }
      return { ...current, cells: { ...current.cells, [String(selected)]: next } };
    });

  const fillAll = () => {
    const pool = pickIdeas(drafts);
    setDrafts(drafts.map((d, i) => (i < total && i !== free && !d.trim() ? (pool.shift() ?? "") : d)));
  };

  const onSave = async () => {
    setMessage(null);
    const visible = drafts.slice(0, total);
    if (visible.every((d, i) => i === free || !d.trim())) {
      setMessage("Escribí al menos una casilla.");
      return;
    }
    setSaving(true);
    let result = await saveCard(visible);
    if (result.ok) result = await saveStyle(draftStyle);
    setSaving(false);
    if (result.ok) setEditing(false);
    else setMessage(result.message);
  };

  const onToggle = async (position: number) => {
    setMessage(null);
    setPopped(position);
    const nowMarked = !cells[position]?.marked;
    const after = completedLines(marked.map((m, i) => (i === position ? nowMarked : m)), style.size);
    const result = await toggle(position);
    if (!result.ok) setMessage(result.message);
    else if (after.length > lines.length) setParty(Date.now());
  };

  const ideas = BINGO_IDEAS.filter((idea) => !drafts.includes(idea)).slice(0, 6);
  const current = draftStyle.cells[String(selected)];
  const chip = "rounded-lg border px-3 py-1.5 text-sm font-semibold transition-transform active:scale-95";

  const board = (
    <div className="rounded-2xl p-3 shadow-glow sm:p-4" style={{ background: theme.bg, color: theme.ink }}>
      <h2 className="mb-3 break-words text-center text-3xl font-bold uppercase">{title}</h2>
      <ul className="grid gap-1.5 sm:gap-2" style={{ gridTemplateColumns: `repeat(${style.size}, minmax(0, 1fr))` }}>
        {Array.from({ length: total }, (_, i) => {
          const isFree = i === free;
          const text = editing ? (drafts[i] ?? "") : (cells[i]?.text ?? "");
          const decor = style.cells[String(i)];
          const color = decor?.c ? CELL_COLORS[decor.c] : null;
          const photo = !isFree && decor?.p ? localDriverPhoto(decor.p) : null;
          const isMarked = !editing && !isFree && cells[i]?.marked === true;
          return (
            <li key={`${style.size}-${i}`} className="fade-up" style={{ "--i": (i % style.size) + Math.floor(i / style.size) } as CSSProperties}>
              <button
                type="button"
                disabled={isFree || (!editing && !text)}
                onClick={() => (editing ? setSelected(i) : onToggle(i))}
                aria-pressed={editing ? selected === i : isMarked}
                aria-label={isFree ? "Casilla libre" : text || `Casilla ${i + 1} vacía`}
                title={text}
                className={cn(
                  "relative flex aspect-square w-full flex-col items-center justify-center overflow-hidden rounded-lg border-2 p-1 text-center font-semibold leading-tight transition-transform active:scale-95",
                  style.size === 5 ? "text-[10px] sm:text-xs" : "text-xs sm:text-base",
                  popped === i && !editing && "animate-like-pop",
                  !editing && winners.has(i) && "bingo-win",
                )}
                style={{
                  background: isFree ? theme.accent : (color?.bg ?? theme.cell),
                  color: isFree ? theme.bg : (color?.ink ?? theme.ink),
                  borderColor: editing && selected === i ? theme.accent : theme.border,
                  outline: editing && selected === i ? `3px solid ${theme.accent}` : "none",
                }}
              >
                {photo && <img src={photo} alt="" className="pack-pop min-h-0 w-full flex-1 object-contain" />}
                {(isFree || decor?.s) && <span className="text-lg sm:text-2xl">{isFree ? "🏁" : decor?.s}</span>}
                <span className={cn("break-words", photo ? "line-clamp-2" : "line-clamp-4")}>{isFree ? "LIBRE" : text || (editing ? "+" : "")}</span>
                {isMarked && (
                  <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
                    <path d="M14 14 L86 86" className="bingo-cross" pathLength={1} stroke={theme.accent} />
                    <path d="M86 14 L14 86" className="bingo-cross bingo-cross-2" pathLength={1} stroke={theme.accent} />
                  </svg>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <>
      <PageHeader title={`Bingo ${season}`} subtitle={editing ? "Tocá una casilla y escribí qué creés que va a pasar." : "Cuando algo pase, tocá la casilla para tacharla."} />

      {(error || message) && (
        <p role="alert" className="mb-4 rounded-md bg-destructive/15 p-2 text-sm text-destructive">{message ?? error}</p>
      )}

      {!ready ? (
        <div className="skeleton aspect-square w-full max-w-2xl" />
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,42rem)_minmax(0,1fr)]">
          {board}

          {editing ? (
            <div className="space-y-4">
              <section className="fade-up space-y-3 rounded-2xl border bg-card p-4">
                <h3 className="text-xl font-bold">Casilla {selected + 1}</h3>
                <Input value={drafts[selected] ?? ""} maxLength={MAX_CELL_LENGTH} placeholder="Ej.: Colapinto suma puntos" aria-label="Texto de la casilla" onChange={(e) => setText(selected, e.target.value)} />
                <div className="flex flex-wrap gap-1.5">
                  {ideas.map((idea) => (
                    <button key={idea} type="button" className="rounded-full border px-2.5 py-1 text-xs active:scale-95" onClick={() => setText(selected, idea)}>
                      {idea}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2" aria-label="Color de la casilla">
                  <button type="button" className={chip} onClick={() => setDecor({ c: null })}>Sin color</button>
                  {(Object.keys(CELL_COLORS) as CellColorId[]).map((id) => (
                    <button key={id} type="button" aria-label={id} aria-pressed={current?.c === id} onClick={() => setDecor({ c: id })} className={cn("h-8 w-8 rounded-full border-2 transition-transform active:scale-90", current?.c === id && "scale-110 border-foreground")} style={{ background: CELL_COLORS[id].bg }} />
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5" aria-label="Sticker de la casilla">
                  <button type="button" className={chip} onClick={() => setDecor({ s: null })}>Sin sticker</button>
                  {STICKERS.map((s) => (
                    <button key={s} type="button" aria-pressed={current?.s === s} onClick={() => setDecor({ s })} className={cn("h-9 w-9 rounded-lg border text-lg active:scale-90", current?.s === s && "border-primary bg-primary/20")}>
                      {s}
                    </button>
                  ))}
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-semibold">Foto de piloto</p>
                  <div className="grid max-h-56 grid-cols-4 gap-1.5 overflow-y-auto sm:grid-cols-6 lg:grid-cols-4 xl:grid-cols-6">
                    <button type="button" className={chip} onClick={() => setDecor({ p: null })}>Sin foto</button>
                    {DRIVER_PHOTO_IDS.map((id) => (
                      <button key={id} type="button" title={driverName(id)} aria-label={driverName(id)} aria-pressed={current?.p === id} onClick={() => setDecor({ p: id })} className={cn("aspect-square overflow-hidden rounded-lg border transition-transform active:scale-90", current?.p === id && "border-primary bg-primary/20")}>
                        <img src={localDriverPhoto(id) ?? ""} alt="" loading="lazy" className="h-full w-full object-contain" />
                      </button>
                    ))}
                  </div>
                </div>
                <Button type="button" variant="outline" size="sm" disabled={selected >= total - 1} onClick={() => setSelected(selected + 1 === free ? selected + 2 : selected + 1)}>
                  Siguiente casilla
                </Button>
              </section>

              <section className="fade-up space-y-3 rounded-2xl border bg-card p-4" style={{ "--i": 1 } as CSSProperties}>
                <h3 className="text-xl font-bold">Diseño del tablero</h3>
                <Input value={draftStyle.title} maxLength={MAX_TITLE_LENGTH} placeholder={`Título: Bingo F1 ${season}`} aria-label="Título" onChange={(e) => setDraftStyle({ ...draftStyle, title: e.target.value })} />
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(BINGO_THEMES) as ThemeId[]).map((id) => (
                    <button key={id} type="button" aria-pressed={draftStyle.theme === id} onClick={() => setDraftStyle({ ...draftStyle, theme: id })} className={cn(chip, draftStyle.theme === id && "ring-2 ring-primary")} style={{ background: BINGO_THEMES[id].bg, color: BINGO_THEMES[id].ink }}>
                      {BINGO_THEMES[id].name}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {([3, 4, 5] as const).map((size) => (
                    <button key={size} type="button" aria-pressed={draftStyle.size === size} className={cn(chip, draftStyle.size === size && "border-primary bg-primary/20")} onClick={() => { setDraftStyle({ ...draftStyle, size }); setSelected(0); }}>
                      {size} × {size}
                    </button>
                  ))}
                </div>
                {draftStyle.size !== 4 && (
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={draftStyle.free} onChange={(e) => { setDraftStyle({ ...draftStyle, free: e.target.checked }); setSelected(0); }} />
                    Casilla libre en el centro
                  </label>
                )}
              </section>

              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={onSave} disabled={saving} className="bg-gradient-primary font-semibold">
                  {saving ? "Guardando…" : "Guardar bingo"}
                </Button>
                <Button type="button" variant="outline" onClick={fillAll}>Completar vacías con ideas</Button>
                {hasCard && <Button type="button" variant="ghost" onClick={() => setEditing(false)}>Cancelar</Button>}
              </div>
            </div>
          ) : (
            <section className="fade-up space-y-3 rounded-2xl border bg-card p-4">
              <p className="text-3xl font-bold">{done} <span className="text-base font-normal text-muted-foreground">de {playable} tachadas</span></p>
              <div className="h-2 overflow-hidden rounded-full bg-secondary">
                <div className="h-full bg-gradient-primary transition-[width] duration-700 motion-reduce:transition-none" style={{ width: `${playable ? (done / playable) * 100 : 0}%` }} />
              </div>
              <p className="text-sm">{lines.length} {lines.length === 1 ? "línea completa" : "líneas completas"}</p>
              {winners.size === total && <p className="pack-pop text-2xl font-bold uppercase text-primary">¡Bingo completo!</p>}
              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={startEditing}>Editar bingo</Button>
                <Button type="button" variant="outline" onClick={() => shareBingo(cells, saved, title)}>Compartir imagen</Button>
              </div>
            </section>
          )}
        </div>
      )}

      {party > 0 && (
        <>
          <p className="pack-pop pointer-events-none fixed inset-x-0 top-1/3 z-[95] mx-auto w-fit rounded-2xl bg-gradient-primary px-8 py-4 font-display text-4xl font-bold uppercase text-primary-foreground shadow-glow">
            ¡Línea!
          </p>
          {Array.from({ length: 40 }, (_, i) => (
            <span key={`${party}-${i}`} aria-hidden className="confetti" style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 10) * 60}ms`, background: ["#e10600", "#ffd60a", "#27f4d2", "#ffffff"][i % 4] }} />
          ))}
        </>
      )}
    </>
  );
}