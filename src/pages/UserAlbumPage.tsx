import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Link, getRouteApi } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { AnimatedBar } from "@/components/AnimatedBar";
import { PageHeader } from "@/components/PageHeader";
import { EmptySlot, StickerCard } from "@/components/StickerCard";
import { supabase } from "@/integrations/supabase/client";
import {
  KIND_LABELS,
  KIND_ORDER,
  RARITY_RANK,
  cardEdition,
  editionLabel,
  statBool,
  type AlbumEntry,
  type CardKind,
  type Rarity,
} from "@/lib/album";
import { cn } from "@/lib/utils";

const route = getRouteApi("/_privado/album-de/$id");

interface AlbumRow {
  card_id: string;
  kind: string;
  name: string;
  subtitle: string | null;
  rarity: string;
  stats: Record<string, unknown> | null;
  quantity: number;
  foil_quantity: number;
}

interface Payload {
  owner: { user_id: string; username: string | null; display_name: string | null; avatar_url: string | null };
  cards: AlbumRow[];
}

type KindFilter = "all" | "event" | CardKind;
type ModeFilter = "owned" | "all" | "foil";

const MODES: { value: ModeFilter; label: string }[] = [
  { value: "owned", label: "Obtenidas" },
  { value: "all", label: "Todas" },
  { value: "foil", label: "Foil ✨" },
];

const KIND_PLURAL: Record<CardKind, string> = {
  driver: "Pilotos",
  team: "Escuderías",
  livery: "Liveries",
  helmet: "Cascos",
  circuit: "Circuitos",
  manager: "Jefes de equipo",
  engineer: "Ingenieros",
};

const owned = (entry: AlbumEntry) => entry.quantity + entry.foil_quantity > 0;
const total = (entry: AlbumEntry) => entry.quantity + entry.foil_quantity;
const isEvent = (entry: AlbumEntry) => cardEdition(entry.stats) !== null;

// La edición está cerrada cuando la base avisa que ya terminó su ventana (edition_open = false).
const isClosed = (entries: AlbumEntry[]) =>
  entries.length > 0 && entries.every((entry) => statBool(entry.stats, "edition_open") === false);

// Mismo orden y misma numeración que en tu álbum: por tipo, de más rara a más común y por nombre.
// Las cartas de edición especial se numeran aparte, para no cambiar los números del resto.
function buildEntries(rows: AlbumRow[]): AlbumEntry[] {
  const mapped = rows.map((row) => ({
    card_id: row.card_id,
    kind: row.kind as CardKind,
    name: row.name,
    subtitle: row.subtitle,
    rarity: row.rarity as Rarity,
    stats: row.stats ?? {},
    quantity: row.quantity,
    foil_quantity: row.foil_quantity,
  }));

  mapped.sort(
    (a, b) =>
      KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) ||
      RARITY_RANK[a.rarity] - RARITY_RANK[b.rarity] ||
      a.name.localeCompare(b.name, "es"),
  );

  const counters: Record<CardKind, number> = {
    driver: 0,
    team: 0,
    livery: 0,
    helmet: 0,
    circuit: 0,
    manager: 0,
    engineer: 0,
  };
  const editionCounters = new Map<string, number>();

  return mapped.map((row) => {
    const edition = cardEdition(row.stats);
    if (edition) {
      const next = (editionCounters.get(edition) ?? 0) + 1;
      editionCounters.set(edition, next);
      return { ...row, number: next };
    }
    return { ...row, number: ++counters[row.kind] };
  });
}

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-3 py-1.5 text-sm font-semibold transition active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100",
        active
          ? "border-primary/60 bg-primary/15 text-primary"
          : "bg-secondary/40 text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function CardGrid({ items }: { items: AlbumEntry[] }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,10.5rem),1fr))] gap-3">
      {items.map((entry, index) => (
        <li
          key={entry.card_id}
          className="fade-up"
          style={{ "--i": Math.min(index, 10) } as CSSProperties}
          aria-label={`${entry.name}, ${KIND_LABELS[entry.kind]}`}
        >
          {owned(entry) ? (
            <StickerCard card={entry} foil={entry.foil_quantity > 0} quantity={total(entry)} />
          ) : (
            <EmptySlot number={entry.number} kind={entry.kind} rarity={entry.rarity} />
          )}
        </li>
      ))}
    </ul>
  );
}

export function UserAlbumPage() {
  const { id } = route.useParams();

  // undefined = cargando, null = no disponible (privado, no existe o error).
  const [data, setData] = useState<Payload | null | undefined>(undefined);
  const [kind, setKind] = useState<KindFilter>("all");
  const [mode, setMode] = useState<ModeFilter>("owned");

  useEffect(() => {
    let cancelled = false;
    setData(undefined);

    supabase.rpc("get_user_album", { p_user_id: id }).then(({ data: payload, error }) => {
      if (cancelled) return;
      if (error) {
        console.error("Cargar álbum de otra persona:", error);
        setData(null);
        return;
      }
      setData((payload ?? null) as unknown as Payload | null);
    });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const back = (
    <Link
      to="/usuario/$id"
      params={{ id }}
      className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="h-4 w-4" /> Volver al perfil
    </Link>
  );

  if (data === undefined) {
    return (
      <>
        {back}
        <div className="space-y-4">
          <div className="skeleton h-12 max-w-md" />
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,10.5rem),1fr))] gap-3">
            {Array.from({ length: 12 }, (_, index) => (
              <li key={index} className="skeleton aspect-[5/7]" />
            ))}
          </ul>
        </div>
      </>
    );
  }

  if (data === null) {
    return (
      <>
        {back}
        <div className="max-w-xl rounded-2xl border bg-card p-6 text-sm text-muted-foreground">
          Este álbum no está disponible: puede ser privado (solo lo ven sus amigos) o no existir.
        </div>
      </>
    );
  }

  const name = data.owner.display_name || data.owner.username || "Sin nombre";
  const entries = buildEntries(data.cards);

  // Las cartas de edición especial van aparte: no cuentan para completar el álbum principal.
  const regular = entries.filter((entry) => !isEvent(entry));
  const special = entries.filter(isEvent);

  const ownedCount = regular.filter(owned).length;
  const specialOwned = special.filter(owned).length;
  const foils = entries.filter((entry) => entry.foil_quantity > 0).length;
  const percent = regular.length > 0 ? Math.round((ownedCount / regular.length) * 100) : 0;

  const visible = entries.filter((entry) => {
    if (mode === "owned") return owned(entry);
    if (mode === "foil") return entry.foil_quantity > 0;
    return true;
  });

  const groups = KIND_ORDER.filter((value) => kind === "all" || kind === value)
    .map((value) => ({
      kind: value,
      items: visible.filter((entry) => !isEvent(entry) && entry.kind === value),
      all: regular.filter((entry) => entry.kind === value),
    }))
    .filter((group) => group.items.length > 0);

  // Ediciones especiales: una sección por edición, arriba de todo.
  const specialVisible = kind === "all" || kind === "event" ? visible.filter(isEvent) : [];
  const editions = [
    ...new Set(special.map((entry) => cardEdition(entry.stats)).filter((value): value is string => value !== null)),
  ];
  const editionGroups = editions
    .map((edition) => ({
      edition,
      items: specialVisible.filter((entry) => cardEdition(entry.stats) === edition),
      all: special.filter((entry) => cardEdition(entry.stats) === edition),
    }))
    .filter((group) => group.items.length > 0);

  const specialCount = isClosed(special) ? String(specialOwned) : `${specialOwned}/${special.length}`;
  const eventPillLabel = editions.length === 1 && editions[0] ? editionLabel(editions[0]) : "Ediciones especiales";

  const subtitleParts = [
    `${ownedCount} de ${regular.length} cartas`,
    specialOwned > 0 ? `${specialOwned} de edición especial ❄` : null,
    foils > 0 ? `${foils} con foil ✨` : null,
  ].filter(Boolean);

  return (
    <>
      {back}

      <PageHeader title={`Álbum de ${name}`} subtitle={subtitleParts.join(" · ")} />

      <div className="space-y-6">
        <div className="fade-up max-w-xl rounded-2xl border bg-card p-4">
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-display text-3xl font-bold tabular-nums">
              {ownedCount}
              <span className="text-lg text-muted-foreground"> / {regular.length}</span>
            </p>
            <p className="text-sm font-semibold text-muted-foreground">{percent}% completo</p>
          </div>
          <AnimatedBar percent={percent} className="mt-2 h-2" />
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <Pill active={kind === "all"} onClick={() => setKind("all")}>
              Todas {ownedCount}/{regular.length}
            </Pill>
            {special.length > 0 && (
              <Pill active={kind === "event"} onClick={() => setKind("event")}>
                ❄ {eventPillLabel} {specialCount}
              </Pill>
            )}
            {KIND_ORDER.map((value) => {
              const ofKind = regular.filter((entry) => entry.kind === value);
              if (ofKind.length === 0) return null;
              return (
                <Pill key={value} active={kind === value} onClick={() => setKind(value)}>
                  {KIND_PLURAL[value]} {ofKind.filter(owned).length}/{ofKind.length}
                </Pill>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-2">
            {MODES.map((option) => (
              <Pill key={option.value} active={mode === option.value} onClick={() => setMode(option.value)}>
                {option.label}
              </Pill>
            ))}
          </div>
        </div>

        {editionGroups.length === 0 && groups.length === 0 ? (
          <p className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground">
            No hay cartas con ese filtro todavía.
          </p>
        ) : (
          <div className="space-y-10">
            {editionGroups.map((group) => {
              const closed = isClosed(group.all);
              const ownedInEdition = group.all.filter(owned).length;
              return (
                <section
                  key={group.edition}
                  aria-label={editionLabel(group.edition)}
                  className="fade-up space-y-4 rounded-2xl border border-primary/30 bg-primary/5 p-4 md:p-5"
                >
                  <div className="space-y-1 border-b pb-2">
                    <div className="flex items-baseline gap-3">
                      <h2 className="font-display text-2xl font-bold uppercase">❄ {editionLabel(group.edition)}</h2>
                      <span className="text-sm font-semibold tabular-nums text-muted-foreground">
                        {closed ? ownedInEdition : `${ownedInEdition}/${group.all.length}`}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {closed
                        ? "Edición finalizada: ya no sale en los sobres."
                        : "Edición limitada: sale en los sobres solo mientras dure el evento."}
                    </p>
                  </div>
                  <CardGrid items={group.items} />
                </section>
              );
            })}

            {groups.map((group, groupIndex) => (
              <section key={group.kind} aria-label={KIND_PLURAL[group.kind]} className="space-y-4">
                <div
                  className="fade-up flex items-baseline gap-3 border-b pb-2"
                  style={{ "--i": Math.min(groupIndex, 3) } as CSSProperties}
                >
                  <h2 className="font-display text-2xl font-bold uppercase">{KIND_PLURAL[group.kind]}</h2>
                  <span className="text-sm font-semibold tabular-nums text-muted-foreground">
                    {group.all.filter(owned).length}/{group.all.length}
                  </span>
                </div>

                <CardGrid items={group.items} />
              </section>
            ))}
          </div>
        )}
      </div>
    </>
  );
}