// Baja todos los resultados de Jolpica-F1 y arma scripts/career-data.sql:
// quién corrió, en qué equipo, qué año y en qué carreras.
// Uso: node scripts/build-career-data.mjs
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const BASE = "https://api.jolpi.ca/ergast/f1";
const CACHE_FILE = "scripts/.career-cache.json";
const OUT_FILE = "scripts/career-data.sql";
const PAGE = 100;
const DELAY_MS = 800;
const FIRST_SEASON = 1950;
const SIX_HOURS = 6 * 60 * 60 * 1000;
const currentYear = new Date().getFullYear();

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const cache = existsSync(CACHE_FILE) ? JSON.parse(readFileSync(CACHE_FILE, "utf8")) : {};
const HEADERS = {
  Accept: "application/json",
  "User-Agent": "PitWall-data-script/1.0 (https://pitwallff1.netlify.app)",
};

async function getJson(url) {
  for (let attempt = 1; attempt <= 10; attempt++) {
    await sleep(DELAY_MS);
    const response = await fetch(url, { headers: HEADERS });
    if (response.status === 429 || response.status === 403 || response.status >= 500) {
      console.log(`\n  La API respondió ${response.status}. Pausa de 2 minutos… (intento ${attempt}/10)`);
      await sleep(120_000);
      continue;
    }
    if (!response.ok) throw new Error(`Error ${response.status} en ${url}`);
    return response.json();
  }
  throw new Error("Demasiados reintentos. Volvé a correr el script más tarde: sigue desde donde quedó.");
}

// Guarda solo lo que hace falta de cada página.
async function getPage(season, offset) {
  const url = `${BASE}/${season}/results.json?limit=${PAGE}&offset=${offset}`;
  const hit = cache[url];
  const ttl = season === currentYear ? SIX_HOURS : Infinity;
  if (hit && Date.now() - hit.at < ttl) return hit.value;

  const json = await getJson(url);
  const value = {
    total: Number(json.MRData.total),
    rows: json.MRData.RaceTable.Races.flatMap((race) =>
      race.Results.map((result) => ({
        race: race.raceName,
        round: Number(race.round),
        driver: {
          id: result.Driver.driverId,
          name: `${result.Driver.givenName} ${result.Driver.familyName}`,
          family: result.Driver.familyName,
          nat: result.Driver.nationality ?? "",
          born: result.Driver.dateOfBirth ? Number(result.Driver.dateOfBirth.slice(0, 4)) : null,
        },
        teamId: result.Constructor.constructorId,
        teamName: result.Constructor.name,
      })),
    ),
  };
  cache[url] = { at: Date.now(), value };
  writeFileSync(CACHE_FILE, JSON.stringify(cache));
  return value;
}

const drivers = new Map();
const stints = new Map();

console.log("Bajando resultados (la primera vez tarda varios minutos)…");
for (let season = FIRST_SEASON; season <= currentYear; season++) {
  let total = Infinity;
  let received = 0;
  for (let offset = 0; offset < total; offset += PAGE) {
    const page = await getPage(season, offset);
    total = page.total;
    received += page.rows.length;

    for (const row of page.rows) {
      // Las 500 Millas de Indianápolis (1950-1960) tenían otros pilotos y equipos.
      if (row.race === "Indianapolis 500") continue;
      drivers.set(row.driver.id, row.driver);
      const key = `${row.driver.id}|${season}|${row.teamId}`;
      if (!stints.has(key)) {
        stints.set(key, { driverId: row.driver.id, season, teamId: row.teamId, teamName: row.teamName, rounds: new Set() });
      }
      stints.get(key).rounds.add(row.round);
    }
  }
  if (received !== total) console.warn(`\n  Ojo ${season}: esperaba ${total} filas y llegaron ${received}.`);
  process.stdout.write(`\rTemporada ${season}   `);
}
console.log();

const text = (value) => `'${String(value).replace(/'/g, "''")}'`;
const num = (value) => (value === null ? "null" : String(value));

function inserts(header, rows, footer = "") {
  const chunks = [];
  for (let i = 0; i < rows.length; i += 500) {
    chunks.push(`${header}\nvalues\n${rows.slice(i, i + 500).join(",\n")}\n${footer};`);
  }
  return chunks.join("\n\n");
}

const driverRows = [...drivers.values()].map(
  (d) => `  (${text(d.id)}, ${text(d.name)}, ${text(d.family)}, ${text(d.nat)}, ${num(d.born)})`,
);
const stintRows = [...stints.values()].map((s) => {
  const rounds = [...s.rounds].sort((a, b) => a - b).join(",");
  return `  (${text(s.driverId)}, ${s.season}, ${text(s.teamId)}, ${text(s.teamName)}, '{${rounds}}')`;
});

const sql = `-- Generado el ${new Date().toISOString()}
begin;

create table if not exists public.career_drivers (
  id text primary key,
  name text not null,
  family_name text not null,
  nationality text,
  birth_year integer
);

create table if not exists public.career_stints (
  driver_id text not null references public.career_drivers (id) on delete cascade,
  season integer not null,
  team_id text not null,
  team_name text not null,
  rounds integer[] not null,
  primary key (driver_id, season, team_id)
);

create index if not exists career_stints_team_idx on public.career_stints (team_id, season);

alter table public.career_drivers enable row level security;
alter table public.career_stints enable row level security;
revoke all on public.career_drivers from anon, authenticated;
revoke all on public.career_stints from anon, authenticated;

${inserts(
  "insert into public.career_drivers (id, name, family_name, nationality, birth_year)",
  driverRows,
  "on conflict (id) do update set name = excluded.name, family_name = excluded.family_name, nationality = excluded.nationality, birth_year = excluded.birth_year",
)}

delete from public.career_stints;

${inserts("insert into public.career_stints (driver_id, season, team_id, team_name, rounds)", stintRows)}

commit;
`;

writeFileSync(OUT_FILE, sql);
console.log(`\nListo: ${driverRows.length} pilotos y ${stintRows.length} combinaciones piloto/temporada/equipo.`);
console.table(
  [...stints.values()]
    .filter((s) => s.driverId === "hamilton")
    .map((s) => ({ año: s.season, equipo: s.teamName, carreras: s.rounds.size })),
);
console.log(`Se guardó ${OUT_FILE}.`);