// Arma scripts/wiki-urls.sql con el enlace de Wikipedia de cada piloto.
import { writeFileSync } from "node:fs";

const rows = [];
let total = Infinity;
for (let offset = 0; offset < total; offset += 100) {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  const response = await fetch(`https://api.jolpi.ca/ergast/f1/drivers.json?limit=100&offset=${offset}`, {
    headers: { "User-Agent": "PitWall-data-script/1.0 (https://pitwallff1.netlify.app)" },
  });
  if (!response.ok) throw new Error(`La API respondió ${response.status}. Probá de nuevo en unos minutos.`);
  const json = await response.json();
  total = Number(json.MRData.total);
  for (const driver of json.MRData.DriverTable.Drivers) {
    if (driver.url) rows.push(`  ('${driver.driverId}', '${driver.url.replace(/'/g, "''")}')`);
  }
  console.log(`${rows.length}/${total}`);
}

writeFileSync(
  "scripts/wiki-urls.sql",
  `alter table public.career_drivers add column if not exists wiki_url text;

update public.career_drivers c
set wiki_url = v.url
from (values
${rows.join(",\n")}
) as v(id, url)
where c.id = v.id;
`,
);
console.log("Listo: scripts/wiki-urls.sql");