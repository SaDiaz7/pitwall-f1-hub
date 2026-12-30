// Arma scripts/career-stats.sql con victorias y títulos de cada piloto.
import { writeFileSync } from "node:fs";

const BASE = "https://api.jolpi.ca/ergast/f1";
const LAST_CHAMPION = 2026;

async function get(path) {
  for (let attempt = 1; attempt <= 6; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, 900));
    const response = await fetch(`${BASE}/${path}`, {
      headers: { "User-Agent": "PitWall-data-script/1.0 (https://pitwallff1.netlify.app)" },
    });
    if (response.ok) return (await response.json()).MRData;
    console.log(`La API respondió ${response.status}. Espero 1 minuto…`);
    await new Promise((resolve) => setTimeout(resolve, 60_000));
  }
  throw new Error("La API no responde. Probá más tarde.");
}

const stats = new Map();
const touch = (id) => {
  if (!stats.has(id)) stats.set(id, { wins: 0, titles: 0 });
  return stats.get(id);
};

let total = Infinity;
for (let offset = 0; offset < total; offset += 100) {
  const data = await get(`results/1.json?limit=100&offset=${offset}`);
  total = Number(data.total);
  for (const race of data.RaceTable.Races) {
    for (const result of race.Results) touch(result.Driver.driverId).wins++;
  }
  console.log(`Victorias: ${Math.min(offset + 100, total)}/${total}`);
}

for (let year = 1950; year <= LAST_CHAMPION; year++) {
  const data = await get(`${year}/driverStandings/1.json`);
  const champion = data.StandingsTable.StandingsLists[0]?.DriverStandings?.[0];
  if (champion) touch(champion.Driver.driverId).titles++;
  process.stdout.write(`\rTítulos: ${year}   `);
}

const rows = [...stats].map(([id, s]) => `  ('${id}', ${s.wins}, ${s.titles})`).join(",\n");
writeFileSync(
  "scripts/career-stats.sql",
  `alter table public.career_drivers add column if not exists wins integer not null default 0;
alter table public.career_drivers add column if not exists titles integer not null default 0;

update public.career_drivers c
set wins = v.wins, titles = v.titles
from (values
${rows}
) as v(id, wins, titles)
where c.id = v.id;
`,
);
console.log("\nListo: scripts/career-stats.sql");