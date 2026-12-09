import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";

interface MasonryGridProps<T> {
  items: T[];
  getKey: (item: T) => string;
  // Proporción ancho / alto de la imagen de cada elemento.
  getRatio: (item: T) => number;
  renderItem: (item: T, index: number) => ReactNode;
  // Ancho mínimo aproximado de cada columna (px) y cantidad máxima de columnas.
  minColumnPx?: number;
  maxColumns?: number;
  // Alto aproximado de la parte de texto de cada tarjeta, medido en "anchos de columna".
  footerUnits?: number;
  gapPx?: number;
}

export function MasonryGrid<T>({
  items,
  getKey,
  getRatio,
  renderItem,
  minColumnPx = 220,
  maxColumns = 6,
  footerUnits = 0.33,
  gapPx = 12,
}: MasonryGridProps<T>) {
  const ref = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(2);

  // Cuenta cuántas columnas entran según el ancho disponible (mínimo 2, también en celular).
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const update = () => {
      const fit = Math.floor((element.clientWidth + gapPx) / (minColumnPx + gapPx));
      setColumns(Math.min(maxColumns, Math.max(2, fit)));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [gapPx, minColumnPx, maxColumns]);

  // Cada elemento va a la columna más corta; en empate, a la de la izquierda.
  const lanes = useMemo(() => {
    const result: { item: T; index: number }[][] = Array.from({ length: columns }, () => []);
    const heights: number[] = Array.from({ length: columns }, () => 0);

    items.forEach((item, index) => {
      let target = 0;
      let lowest = Number.POSITIVE_INFINITY;
      heights.forEach((height, laneIndex) => {
        if (height < lowest) {
          lowest = height;
          target = laneIndex;
        }
      });
      result[target]?.push({ item, index });
      heights[target] = (heights[target] ?? 0) + 1 / Math.max(0.1, getRatio(item)) + footerUnits;
    });

    return result;
  }, [items, columns, getRatio, footerUnits]);

  return (
    <div ref={ref} role="list" className="flex items-start" style={{ gap: gapPx }}>
      {lanes.map((lane, laneIndex) => (
        <div key={laneIndex} className="flex min-w-0 flex-1 flex-col" style={{ gap: gapPx }}>
          {lane.map(({ item, index }) => (
            <div key={getKey(item)} role="listitem">
              {renderItem(item, index)}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}