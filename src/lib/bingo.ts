export const BINGO_SIZE = 5;
export const BINGO_CELLS = BINGO_SIZE * BINGO_SIZE;
export const MAX_CELL_LENGTH = 80;
export const MAX_TITLE_LENGTH = 30;

export interface BingoCell {
  text: string;
  marked: boolean;
}

export const BINGO_THEMES = {
  pitwall: { name: "PitWall", bg: "#17110f", cell: "#251d1b", ink: "#f7f3f2", accent: "#e10600", border: "#4a3a37" },
  papel: { name: "Dibujado", bg: "#fbfaf6", cell: "#ffffff", ink: "#16130f", accent: "#d90400", border: "#16130f" },
  papaya: { name: "Papaya", bg: "#ff8000", cell: "#fff1e0", ink: "#1b1208", accent: "#0067b1", border: "#1b1208" },
  plata: { name: "Plata", bg: "#06201e", cell: "#0d3330", ink: "#e8fffb", accent: "#27f4d2", border: "#1f6a62" },
  rosa: { name: "Rosa", bg: "#ffd9ea", cell: "#fff6fa", ink: "#4a0d2b", accent: "#e0297b", border: "#e88ab5" },
} as const;
export type ThemeId = keyof typeof BINGO_THEMES;

export const CELL_COLORS = {
  rojo: { bg: "#e10600", ink: "#ffffff" },
  naranja: { bg: "#ff8000", ink: "#160c00" },
  amarillo: { bg: "#ffd60a", ink: "#1a1500" },
  verde: { bg: "#2ec4a0", ink: "#03211a" },
  azul: { bg: "#1e5bd8", ink: "#ffffff" },
  violeta: { bg: "#7c3aed", ink: "#ffffff" },
} as const;
export type CellColorId = keyof typeof CELL_COLORS;

export const STICKERS = ["🏁", "🏆", "🔥", "🌧️", "💥", "🚨", "🔧", "🤬", "🐐", "🇦🇷", "❤️", "👀"];

export interface CellDecor {
  c?: CellColorId;
  s?: string;
  p?: string; // driverId de la foto
}

export interface BingoStyle {
  theme: ThemeId;
  size: 3 | 4 | 5;
  free: boolean;
  title: string;
  cells: Record<string, CellDecor>;
}

export const DEFAULT_STYLE: BingoStyle = { theme: "pitwall", size: 5, free: false, title: "", cells: {} };

export function parseStyle(raw: unknown): BingoStyle {
  if (!raw || typeof raw !== "object") return DEFAULT_STYLE;
  const v = raw as Partial<BingoStyle>;
  return {
    theme: v.theme && v.theme in BINGO_THEMES ? v.theme : DEFAULT_STYLE.theme,
    size: v.size === 3 || v.size === 4 || v.size === 5 ? v.size : 5,
    free: v.free === true,
    title: typeof v.title === "string" ? v.title.slice(0, MAX_TITLE_LENGTH) : "",
    cells: v.cells && typeof v.cells === "object" ? v.cells : {},
  };
}

// Casilla libre: solo existe en tableros impares (3x3 y 5x5). -1 si no hay.
export const freeIndex = (style: BingoStyle) =>
  style.free && style.size % 2 === 1 ? (style.size * style.size - 1) / 2 : -1;

export const BINGO_IDEAS = [
  "Safety car en la primera vuelta",
  "Carrera con lluvia",
  "Bandera roja",
  "Gana el que larga desde la pole",
  "Gana un piloto que larga fuera del top 10",
  "Un abandono en la primera vuelta",
  "Doblete de un mismo equipo",
  "Toque entre compañeros de equipo",
  "Un debutante suma puntos",
  "Carrera sin abandonos",
  "Colapinto suma puntos",
  "Un piloto gana su primera carrera",
  "Cambio de piloto durante la temporada",
  "Error grosero en boxes",
  "Drama de estrategia en Ferrari",
  "Un piloto tira el volante o el casco",
  "Radio picante con el ingeniero",
  "Podio de un equipo inesperado",
  "Auto en llamas",
  "Gana un piloto en su casa",
  "Los dos autos de un equipo afuera en Q1",
  "Un podio perdido por descalificación",
  "Pelea entre jefes de equipo",
  "La FIA saca una regla rara",
  "Adelantamiento en la última vuelta",
  "Ocho ganadores distintos",
  "Echan a un jefe de equipo",
  "Campeón definido en la última carrera",
  "Carrera con 5 o más abandonos",
  "Un campeón del mundo no puntúa",
];

// Posiciones de cada línea (filas, columnas y diagonales) que está completa.
export function completedLines(marked: boolean[], size: number = BINGO_SIZE): number[][] {
  const range = Array.from({ length: size }, (_, i) => i);
  const lines = [
    ...range.map((r) => range.map((c) => r * size + c)),
    ...range.map((c) => range.map((r) => r * size + c)),
    range.map((i) => i * size + i),
    range.map((i) => i * size + (size - 1 - i)),
  ];
  return lines.filter((line) => line.every((index) => marked[index] === true));
}

export const countLines = (marked: boolean[], size: number = BINGO_SIZE) => completedLines(marked, size).length;