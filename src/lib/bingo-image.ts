import { BINGO_THEMES, CELL_COLORS, freeIndex, type BingoCell, type BingoStyle } from "@/lib/bingo";
import { localDriverPhoto } from "@/lib/driver-assets";

// Si una foto no carga, la imagen sale igual sin ella.
const loadImage = (src: string) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= width) {
      line = next;
      continue;
    }
    if (line) lines.push(line);
    line = word;
    while (ctx.measureText(line).width > width && line.length > 1) {
      let cut = line.length - 1;
      while (cut > 1 && ctx.measureText(line.slice(0, cut)).width > width) cut--;
      lines.push(line.slice(0, cut));
      line = line.slice(cut);
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function shareBingo(cells: (BingoCell | null)[], style: BingoStyle, title: string) {
  const theme = BINGO_THEMES[style.theme];
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1300;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  await document.fonts.ready;
  const photos = await Promise.all(
    Array.from({ length: style.size * style.size }, (_, i) => {
      const id = style.cells[String(i)]?.p;
      const src = id ? localDriverPhoto(id) : null;
      return src ? loadImage(src) : Promise.resolve(null);
    }),
  );

  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, 1080, 1300);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = theme.ink;
  ctx.font = "700 88px 'Barlow Condensed', sans-serif";
  ctx.fillText(title.toUpperCase(), 540, 95, 1000);

  const gap = 12;
  const side = (1020 - gap * (style.size - 1)) / style.size;
  const free = freeIndex(style);

  for (let i = 0; i < style.size * style.size; i++) {
    const x = 30 + (i % style.size) * (side + gap);
    const y = 190 + Math.floor(i / style.size) * (side + gap);
    const decor = style.cells[String(i)];
    const color = decor?.c ? CELL_COLORS[decor.c] : null;
    const isFree = i === free;

    ctx.fillStyle = isFree ? theme.accent : (color?.bg ?? theme.cell);
    ctx.fillRect(x, y, side, side);
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, side, side);

    const text = isFree ? "LIBRE" : (cells[i]?.text ?? "");
    const fontSize = Math.round(side / (text.length > 40 ? 11 : 9));
    ctx.fillStyle = isFree ? theme.bg : (color?.ink ?? theme.ink);
    ctx.font = `600 ${fontSize}px 'Titillium Web', sans-serif`;
    const lines = wrap(ctx, text, side - 20).slice(0, decor?.p ? 3 : 6);
    const sticker = isFree ? "🏁" : decor?.s;
    const lineHeight = fontSize * 1.15;
    const photo = isFree ? null : photos[i];
    const stickerHeight = photo ? side / 2 : sticker ? side / 4 : 0;
    let cursor = y + (side - stickerHeight - lines.length * lineHeight) / 2;
    if (photo) {
      const scale = Math.min((side - 16) / photo.width, stickerHeight / photo.height);
      const w = photo.width * scale;
      const h = photo.height * scale;
      ctx.drawImage(photo, x + (side - w) / 2, cursor + stickerHeight - h, w, h);
      cursor += stickerHeight;
    } else if (sticker) {
      ctx.font = `${Math.round(side / 5)}px sans-serif`;
      ctx.fillText(sticker, x + side / 2, cursor + stickerHeight / 2);
      cursor += stickerHeight;
      ctx.font = `600 ${fontSize}px 'Titillium Web', sans-serif`;
    }
    for (const line of lines) {
      ctx.fillText(line, x + side / 2, cursor + lineHeight / 2);
      cursor += lineHeight;
    }

    if (cells[i]?.marked && !isFree) {
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 12;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x + 18, y + 18);
      ctx.lineTo(x + side - 18, y + side - 18);
      ctx.moveTo(x + side - 18, y + 18);
      ctx.lineTo(x + 18, y + side - 18);
      ctx.stroke();
    }
  }

  ctx.fillStyle = theme.ink;
  ctx.font = "600 32px 'Titillium Web', sans-serif";
  ctx.fillText("pitwallff1.netlify.app", 540, 1255);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) return;
  const file = new File([blob], "mi-bingo-f1.png", { type: "image/png" });

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return;
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return; // canceló
    }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  URL.revokeObjectURL(url);
}