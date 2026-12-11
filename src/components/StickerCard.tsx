import { useState, type CSSProperties } from "react";
import { Car, ClipboardList, HardHat, MapPin, User, Wrench, type LucideIcon } from "lucide-react";
import { CountryFlag } from "@/components/CountryFlag";
import { getInitials } from "@/hooks/useProfile";
import {
  KIND_LABELS,
  RARITY_LABELS,
  cardImageUrl,
  statNum,
  statStr,
  type CardFace,
  type CardKind,
  type Rarity,
} from "@/lib/album";
import { MAP_HEIGHT, MAP_WIDTH } from "@/lib/circuits";
import { getTeamColor } from "@/lib/team-colors";
import { cn } from "@/lib/utils";

const RATIO = "5 / 7";

const FRAME: Record<Rarity, { from: string; to: string; label: string; glow: string }> = {
  common: { from: "#a1a1aa", to: "#52525b", label: "#d4d4d8", glow: "rgba(0,0,0,0)" },
  rare: { from: "#7dd3fc", to: "#0369a1", label: "#bae6fd", glow: "rgba(56,189,248,0.35)" },
  epic: { from: "#e9d5ff", to: "#7e22ce", label: "#e9d5ff", glow: "rgba(192,132,252,0.4)" },
  legendary: { from: "#fef3c7", to: "#b45309", label: "#fde68a", glow: "rgba(251,191,36,0.5)" },
  mythic: { from: "#67e8f9", to: "#c026d3", label: "#f5d0fe", glow: "rgba(217,70,239,0.55)" },
};

// Los tamaños se miden en "cqw" (porcentaje del ancho de la carta), así escala sola.
const box = { containerType: "inline-size", aspectRatio: RATIO } as const;

function CarSilhouette({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 200 60" className="w-full" aria-hidden="true">
      <path d="M12 8h26v6h-9v24h-8V14h-9z" fill={color} />
      <path d="M22 40l8-14 32-3 22-8 22 1 20 9 44 7 18 6v4H22z" fill={color} />
      <path d="M86 15l16-1 8 8H80z" fill="rgba(0,0,0,0.35)" />
      <circle cx="96" cy="14" r="5" fill="#f4f4f5" />
      <path d="M176 38h22v6h-26z" fill={color} />
      <circle cx="50" cy="42" r="13" fill="#111113" />
      <circle cx="50" cy="42" r="6" fill="#52525b" />
      <circle cx="150" cy="42" r="11" fill="#111113" />
      <circle cx="150" cy="42" r="5" fill="#52525b" />
    </svg>
  );
}

export function statStrip(card: CardFace): { label: string; value: string }[] {
    if (card.kind === "livery") {
    const season = card.card_id.split(":")[1];
    const team = statStr(card.stats, "team_code") ?? statStr(card.stats, "team_name");
    return [
      { label: "Año", value: season ?? "—" },
      { label: "Equipo", value: team ?? "—" },
      { label: "Edición", value: "Especial" },
    ];
  }

  if (card.kind === "helmet") {
    const season = card.card_id.split(":")[1];
    const team = statStr(card.stats, "team_code") ?? statStr(card.stats, "team_name");
    return [
      { label: "Piloto", value: statStr(card.stats, "driver_code") ?? "—" },
      { label: "Año", value: season ?? "—" },
      { label: "Equipo", value: team ?? "—" },
    ];
  }

  if (card.kind === "manager" || card.kind === "engineer") {
    const since = statNum(card.stats, "since");
    const titles = statNum(card.stats, "titles");
    const team = statStr(card.stats, "team_code") ?? statStr(card.stats, "team_name");
    return [
      { label: "Equipo", value: team ?? "—" },
      { label: "Desde", value: since === null ? "—" : String(since) },
      { label: "Títulos", value: titles === null ? "—" : String(titles) },
    ];
  }

  if (card.kind === "circuit") {
    const length = statNum(card.stats, "length_m");
    const altitude = statNum(card.stats, "altitude_m");
    const opened = statNum(card.stats, "opened");
    return [
      {
        label: "Largo",
        value:
          length === null
            ? "—"
            : `${(length / 1000).toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} km`,
      },
      { label: "Altitud", value: altitude === null ? "—" : `${altitude} m` },
      { label: "Desde", value: opened === null ? "—" : String(opened) },
    ];
  }

  const points = statNum(card.stats, "points");
  const wins = statNum(card.stats, "wins");
  const position = statNum(card.stats, "position");
  return [
    { label: "Pts", value: points === null ? "—" : String(points) },
    { label: "Vict.", value: wins === null ? "—" : String(wins) },
    { label: "Pos.", value: position === null ? "—" : `P${position}` },
  ];
}



// Estrellitas que titilan sobre la imagen de las cartas míticas (posiciones en % del recuadro).
const MYTHIC_SPARKLES = [
  { x: 12, y: 14, size: 5, delay: 0, duration: 2.6 },
  { x: 80, y: 10, size: 4, delay: 0.7, duration: 3.1 },
  { x: 28, y: 40, size: 3, delay: 1.4, duration: 2.4 },
  { x: 88, y: 36, size: 5.5, delay: 0.3, duration: 3.4 },
  { x: 8, y: 66, size: 4, delay: 1.9, duration: 2.8 },
  { x: 66, y: 56, size: 3, delay: 1.1, duration: 2.5 },
  { x: 52, y: 8, size: 3.5, delay: 2.2, duration: 3 },
  { x: 40, y: 82, size: 4.5, delay: 0.9, duration: 3.3 },
  { x: 84, y: 82, size: 4, delay: 1.6, duration: 2.7 },
];

function MythicSparkles() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {MYTHIC_SPARKLES.map((sparkle, index) => (
        <svg
          key={index}
          viewBox="0 0 100 100"
          className="mythic-sparkle absolute"
          style={
            {
              left: `${sparkle.x}%`,
              top: `${sparkle.y}%`,
              width: `${sparkle.size}cqw`,
              height: `${sparkle.size}cqw`,
              filter: "drop-shadow(0 0 1.2cqw #f0abfc)",
              "--d": `${sparkle.duration}s`,
              "--delay": `${sparkle.delay}s`,
            } as CSSProperties
          }
        >
          <path d="M50 0C54 36 64 46 100 50C64 54 54 64 50 100C46 64 36 54 0 50C36 46 46 36 50 0Z" fill="#ffffff" />
        </svg>
      ))}
    </div>
  );
}


const CHRISTMAS_STRIPES = "repeating-linear-gradient(45deg, #dc2626 0 3.2cqw, #fafafa 3.2cqw 6.4cqw)";

// Las cartas de una edición de Navidad llevan un dato "edition" que empieza con "navidad" (ej. navidad2026).
function isChristmas(card: Pick<CardFace, "stats">): boolean {
  return statStr(card.stats, "edition")?.startsWith("navidad") ?? false;
}

// Copos que caen sobre la imagen de las cartas navideñas (x en % del ancho; tamaños y desvíos en cqw).
const SNOWFLAKES = [
  { x: 6, size: 3, duration: 7.5, delay: -1.2, drift: 3, y: 10 },
  { x: 16, size: 5, duration: 9, delay: -6, drift: -4, y: 44 },
  { x: 26, size: 2.5, duration: 6.5, delay: -3.4, drift: 2, y: 22 },
  { x: 36, size: 4, duration: 8.5, delay: -0.4, drift: 4, y: 60 },
  { x: 46, size: 3, duration: 7, delay: -5.1, drift: -3, y: 8 },
  { x: 56, size: 5.5, duration: 10, delay: -2.2, drift: 5, y: 36 },
  { x: 66, size: 2.5, duration: 6, delay: -4.4, drift: -2, y: 70 },
  { x: 74, size: 4, duration: 8, delay: -7, drift: 3, y: 28 },
  { x: 83, size: 3, duration: 7.2, delay: -1.8, drift: -4, y: 52 },
  { x: 91, size: 5, duration: 9.5, delay: -3.1, drift: 2, y: 14 },
  { x: 11, size: 2.5, duration: 6.8, delay: -5.6, drift: 3, y: 66 },
  { x: 60, size: 3.5, duration: 8.8, delay: -8, drift: -3, y: 76 },
];

function Snowfall() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {SNOWFLAKES.map((flake, index) => (
        <svg
          key={index}
          viewBox="0 0 24 24"
          className="snowflake absolute top-0"
          style={
            {
              left: `${flake.x}%`,
              width: `${flake.size * 1.4}cqw`,
              height: `${flake.size * 1.4}cqw`,
              filter: "drop-shadow(0 0 1cqw rgba(186,230,253,0.9))",
              "--d": `${flake.duration}s`,
              "--delay": `${flake.delay}s`,
              "--drift": `${flake.drift}cqw`,
              "--y": `${flake.y}cqw`,
            } as CSSProperties
          }
        >
          {flake.size >= 4 ? (
            <path
              d="M12 2V22M3.3 7L20.7 17M3.3 17L20.7 7"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          ) : (
            <circle cx="12" cy="12" r="8" fill="#ffffff" />
          )}
        </svg>
      ))}
    </div>
  );
}


export function StickerCard({
  card,
  foil = false,
  quantity,
  className,
}: {
  card: CardFace;
  foil?: boolean;
  quantity?: number | undefined;
  className?: string | undefined;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = cardImageUrl(card);

  const [photoFailed, setPhotoFailed] = useState(false);

  const frame = FRAME[card.rarity];
  const teamId = statStr(card.stats, "team_id") ?? "";
  const teamName = statStr(card.stats, "team_name") ?? undefined;
  const accent = card.kind === "circuit" ? "#e10600" : getTeamColor(teamId, teamName);
  const number = statNum(card.stats, "number");
  const path = statStr(card.stats, "path");
  const countryCode = statStr(card.stats, "country_code");

  const christmas = isChristmas(card);
  const candyCane = christmas && card.rarity !== "mythic";

  return (
    <div className={cn("relative w-full select-none", className)} style={box}>
      <div
        className={cn(
          "absolute inset-0 overflow-hidden",
          (foil || card.rarity === "mythic") && "card-foil",
          card.rarity === "legendary" && "card-legendary",
          card.rarity === "mythic" && "card-mythic card-mythic-frame",
        )}
        style={{
          borderRadius: "7cqw",
          padding: "2.6cqw",
          ...(card.rarity === "mythic"
            ? {}
            : {
                backgroundImage: candyCane
                  ? CHRISTMAS_STRIPES
                  : `linear-gradient(145deg, ${frame.from}, ${frame.to})`,
              }),
          boxShadow: candyCane ? "0 6px 18px -6px rgba(220,38,38,0.6)" : `0 6px 18px -6px ${frame.glow}`,
        }}
      >
        <div
          className="relative flex h-full flex-col overflow-hidden bg-[#0b0b0d]"
          style={{
            borderRadius: "5cqw",
            // En las navideñas queda un aro finito con el color de la rareza entre el bastón y la carta.
            ...(candyCane ? { boxShadow: `0 0 0 0.8cqw ${frame.from}` } : {}),
          }}
        >
          {/* Tipo y rareza */}
          <div className="flex items-center justify-between" style={{ padding: "3cqw 4cqw 2cqw" }}>
            <span className="font-bold uppercase tracking-wider text-muted-foreground" style={{ fontSize: "3.6cqw" }}>
              {KIND_LABELS[card.kind]}
            </span>
            <span className="font-bold uppercase tracking-wider" style={{ fontSize: "3.6cqw", color: frame.label }}>
              {RARITY_LABELS[card.rarity]}
              {foil && " ✨"}
            </span>
          </div>

          {/* Ilustración */}
          <div
            className="relative min-h-0 flex-1 overflow-hidden"
            style={{
              margin: "0 3cqw",
              borderRadius: "3.5cqw",
              backgroundImage: `linear-gradient(165deg, color-mix(in oklab, ${accent} 70%, #000) 0%, #0b0b0d 92%)`,
            }}
          >
            {(card.kind === "driver" || card.kind === "manager" || card.kind === "engineer") && (
              <>
                {number !== null && (
                  <span
                    aria-hidden="true"
                    className="absolute font-display font-bold leading-none opacity-20"
                    style={{ right: "-3cqw", top: "1cqw", fontSize: "56cqw" }}
                  >
                    {number}
                  </span>
                )}
                {imageUrl && !imageFailed ? (
                  <img
                    src={imageUrl}
                    alt=""
                    loading="lazy"
                    onError={() => setImageFailed(true)}
                    className="absolute inset-0 h-full w-full object-contain object-bottom"
                    style={{ filter: "drop-shadow(0 1.5cqw 2.5cqw rgba(0,0,0,0.55))" }}
                  />
                ) : (
                  <span
                    className="absolute inset-0 flex items-center justify-center font-display font-bold opacity-70"
                    style={{ fontSize: "30cqw" }}
                  >
                    {getInitials(card.name)}
                  </span>
                )}
                {number !== null && (
                  <span
                    className="absolute font-display font-bold leading-none text-white"
                    style={{
                      left: "3cqw",
                      bottom: "3cqw",
                      padding: "1cqw 2.5cqw",
                      borderRadius: "1.5cqw",
                      fontSize: "7.5cqw",
                      backgroundColor: accent,
                    }}
                  >
                    {number}
                  </span>
                )}
              </>
            )}

            {(card.kind === "team" || card.kind === "livery") && (
              <div className="absolute inset-0 flex items-center justify-center" style={{ padding: "4cqw" }}>
                <span
                  aria-hidden="true"
                  className="absolute font-display font-bold leading-none opacity-15"
                  style={{ fontSize: "46cqw" }}
                >
                  {getInitials(card.name)}
                </span>
                {imageUrl && !imageFailed ? (
                  <img
                    src={imageUrl}
                    alt=""
                    loading="lazy"
                    onError={() => setImageFailed(true)}
                    className="relative h-full w-full object-contain"
                    style={{ filter: "drop-shadow(0 1.5cqw 2.5cqw rgba(0,0,0,0.55))" }}
                  />
                ) : (
                  <div className="relative w-full" style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.5))" }}>
                    <CarSilhouette color={accent} />
                  </div>
                )}
              </div>
            )}

            {card.kind === "circuit" && (
              <>
                {path ? (
                  <div className="absolute inset-0 flex items-center justify-center" style={{ padding: "7cqw" }}>
                    <svg
                      viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
                      className="h-full w-full"
                      style={{ filter: "drop-shadow(0 0 5px rgba(225,6,0,0.75))" }}
                      aria-hidden="true"
                    >
                      <path
                        d={path}
                        fill="none"
                        stroke="#e10600"
                        strokeWidth={3}
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>
                  </div>
                ) : (
                  <MapPin className="absolute inset-0 m-auto opacity-30" style={{ width: "30cqw", height: "30cqw" }} />
                )}
                {countryCode && (
                  <span className="absolute" style={{ right: "3cqw", top: "3cqw" }}>
                    <CountryFlag code={countryCode} className="h-[5.5cqw]" />
                  </span>
                )}
              </>
            )}

            {(card.kind === "manager" || card.kind === "engineer") && countryCode && (
              <span className="absolute" style={{ right: "3cqw", top: "3cqw" }}>
                <CountryFlag code={countryCode} className="h-[5.5cqw]" />
              </span>
            )}

            {card.kind === "helmet" && (
              <div className="absolute inset-0 flex items-center justify-center" style={{ padding: "5cqw" }}>
                <span
                  aria-hidden="true"
                  className="absolute font-display font-bold leading-none opacity-15"
                  style={{ fontSize: "46cqw" }}
                >
                  {statStr(card.stats, "driver_code") ?? getInitials(card.name)}
                </span>
                {imageUrl && !imageFailed && (
                  <img
                    src={imageUrl}
                    alt=""
                    loading="lazy"
                    onError={() => setImageFailed(true)}
                    className="relative h-full w-full object-contain"
                    style={{ filter: "drop-shadow(0 1.5cqw 2.5cqw rgba(0,0,0,0.55))" }}
                  />
                )}
              </div>
            )}

            {card.rarity === "mythic" && <MythicSparkles />}
            {christmas && <Snowfall />}
            {christmas && (
              <span
                className="absolute font-bold uppercase tracking-wider text-white"
                style={{
                  right: "3cqw",
                  bottom: "3cqw",
                  padding: "1cqw 2.4cqw",
                  borderRadius: "1.5cqw",
                  fontSize: "3.2cqw",
                  backgroundColor: "#b91c1c",
                }}
              >
                ❄ Navidad
              </span>
            )}          

            {quantity !== undefined && quantity > 1 && (
              <span
                className="absolute rounded-full bg-primary font-bold text-primary-foreground"
                style={{ left: "3cqw", top: "3cqw", padding: "0.8cqw 2.6cqw", fontSize: "4.4cqw" }}
              >
                ×{quantity}
              </span>
            )}
          </div>

          {/* Nombre */}
          <div style={{ padding: "2.5cqw 4cqw 0" }}>
            <p
              className={cn(
                "truncate font-display font-bold uppercase leading-none",
                card.rarity === "mythic" && "mythic-text",
              )}
              style={{ fontSize: "9cqw" }}
            >
              {card.name}
            </p>
            <p className="truncate text-muted-foreground" style={{ fontSize: "4cqw", marginTop: "1cqw" }}>
              {card.subtitle ?? "\u00a0"}
            </p>
          </div>

          {/* Datos */}
          <div className="mt-[2cqw] grid grid-cols-3 border-t border-white/10" style={{ padding: "2cqw 0 2.5cqw" }}>
            {statStrip(card).map((item) => (
              <div key={item.label} className="min-w-0 text-center">
                <p className="truncate font-display font-bold leading-none tabular-nums" style={{ fontSize: "6cqw" }}>
                  {item.value}
                </p>
                <p className="truncate uppercase tracking-normal text-muted-foreground" style={{ fontSize: "3cqw", marginTop: "0.8cqw" }}>
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Dorso de la carta (también sirve como el sobre cerrado).
// Si la carta es legendaria o mítica, el dorso cambia para avisar que viene una especial.
export function CardBack({
  className,
  rarity,
}: {
  className?: string | undefined;
  rarity?: Rarity | undefined;
}) {
  const legendary = rarity === "legendary";
  const mythic = rarity === "mythic";
  const special = legendary || mythic;

  return (
    <div className={cn("relative w-full select-none", className)} style={box}>
      <div
        className={cn(
          "absolute inset-0 overflow-hidden",
          !special && "bg-gradient-primary",
          legendary && "card-legendary",
          mythic && "card-mythic card-mythic-frame card-foil",
        )}
        style={{
          borderRadius: "7cqw",
          padding: "2.6cqw",
          ...(legendary ? { backgroundImage: "linear-gradient(145deg, #fef3c7, #b45309)" } : {}),
        }}
      >
        <div
          className="relative flex h-full flex-col items-center justify-center overflow-hidden"
          style={{
            borderRadius: "5cqw",
            backgroundColor: legendary ? "#1c1305" : mythic ? "#12071c" : "#140607",
          }}
        >
          {special ? (
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: `repeating-linear-gradient(-45deg, ${legendary ? "#fbbf24" : "#d946ef"} 0 6px, transparent 6px 12px)`,
              }}
            />
          ) : (
            <div aria-hidden="true" className="racing-stripe absolute inset-0 opacity-20" />
          )}

          {mythic && <MythicSparkles />}

          <span
            className={cn(
              "relative font-display font-bold italic",
              !special && "text-primary",
              legendary && "gold-text",
              mythic && "mythic-text",
            )}
            style={{ fontSize: "15cqw" }}
          >
            {special ? (
              "PITWALL"
            ) : (
              <>
                PIT<span className="text-white">WALL</span>
              </>
            )}
          </span>

          {special && rarity && (
            <span
              className={cn(
                "relative font-bold uppercase tracking-widest",
                legendary ? "text-amber-300" : "text-fuchsia-300",
              )}
              style={{ fontSize: "3.6cqw", marginTop: "3cqw" }}
            >
              ✦ {RARITY_LABELS[rarity]} ✦
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// Lugar vacío del álbum para una carta que todavía no tenés.
export function EmptySlot({ number, kind, rarity }: { number: number; kind: CardKind; rarity: Rarity }) {
  const ICONS: Record<CardKind, LucideIcon> = {
    driver: User,
    team: Car,
    livery: Car,
    helmet: HardHat,
    circuit: MapPin,
    manager: ClipboardList,
    engineer: Wrench,
  };
  const Icon = ICONS[kind];

  return (
    <div className="relative w-full select-none" style={box}>
      <div
        className="absolute inset-0 flex flex-col items-center justify-center border-2 border-dashed bg-card/30"
        style={{ borderRadius: "7cqw", borderColor: `${FRAME[rarity].from}55` }}
      >
        <Icon className="opacity-30" style={{ width: "22cqw", height: "22cqw" }} aria-hidden="true" />
        <span className="font-display font-bold text-muted-foreground/60" style={{ fontSize: "11cqw" }}>
          #{String(number).padStart(2, "0")}
        </span>
        <span className="uppercase tracking-wider text-muted-foreground/50" style={{ fontSize: "3.6cqw" }}>
          {KIND_LABELS[kind]}
        </span>
      </div>
    </div>
  );
}