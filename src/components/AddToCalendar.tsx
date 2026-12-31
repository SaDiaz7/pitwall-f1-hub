import type { GrandPrix } from "@/lib/types";

const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const hours = (name: string) => (name === "Carrera" ? 2 : 1);
const BUTTON = "rounded-lg border px-3 py-1.5 text-xs font-bold active:scale-95";

export function AddToCalendar({ gp }: { gp: GrandPrix }) {
  const race = gp.sessions.find((s) => s.name === "Carrera");
  if (!race) return null;

  const start = Date.parse(race.start);
  const google = `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: "TEMPLATE",
    text: `F1: ${gp.name}`,
    dates: `${stamp(start)}/${stamp(start + 2 * 3_600_000)}`,
    location: gp.circuit,
  }).toString()}`;

  // Archivo .ics con todas las sesiones y aviso 30 minutos antes.
  const download = () => {
    const events = gp.sessions.flatMap((session) => {
      const from = Date.parse(session.start);
      return [
        "BEGIN:VEVENT",
        `UID:${gp.round}-${from}@pitwall`,
        `DTSTAMP:${stamp(Date.now())}`,
        `DTSTART:${stamp(from)}`,
        `DTEND:${stamp(from + hours(session.name) * 3_600_000)}`,
        `SUMMARY:F1 ${gp.name} - ${session.name}`,
        "BEGIN:VALARM",
        "TRIGGER:-PT30M",
        "ACTION:DISPLAY",
        "DESCRIPTION:PitWall",
        "END:VALARM",
        "END:VEVENT",
      ];
    });
    const text = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//PitWall//ES", ...events, "END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `pitwall-gp-${gp.round}.ics`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs text-muted-foreground">Agregar al calendario:</span>
      <a href={google} target="_blank" rel="noopener noreferrer" className={BUTTON}>
        Google (carrera)
      </a>
      <button type="button" onClick={download} className={BUTTON}>
        iPhone y otros (todo el finde)
      </button>
    </div>
  );
}