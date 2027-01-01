// Imágenes propias en public/logos. Al cambiar de temporada, actualizar SEASON y la tabla.
const SEASON = 2026;

// driverId de Jolpica -> parte del nombre de archivo (equipo + código del piloto)
const DRIVER_FILES: Record<string, string> = {
  colapinto: "alpinefracol01",
  gasly: "alpinepiegas01",
  alonso: "astonmartinferalo01",
  stroll: "astonmartinlanstr01",
  bortoleto: "audigabbor01",
  hulkenberg: "audinichul01",
  perez: "cadillacserper01",
  bottas: "cadillacvalbot01",
  leclerc: "ferrarichalec01",
  hamilton: "ferrarilewham01",
  ocon: "haasf1teamestoco01",
  bearman: "haasf1teamolibea01",
  norris: "mclarenlannor01",
  piastri: "mclarenoscpia01",
  antonelli: "mercedesandant01",
  russell: "mercedesgeorus01",
  arvid_lindblad: "racingbullsarvlin01",
  lawson: "racingbullslialaw01",
  hadjar: "redbullracingisahad01",
  max_verstappen: "redbullracingmaxver01",
  albon: "williamsalealb01",
  sainz: "williamscarsai01",
};

export function localDriverPhoto(id: string): string | null {
  const file = DRIVER_FILES[id];
  return file ? `/logos/drivers/${SEASON}${file}front.png` : null;
}

export function localDriverNumber(id: string): string | null {
  const file = DRIVER_FILES[id];
  return file ? `/logos/numbers/${SEASON}${file}numberwhite.png` : null;
}


export const DRIVER_PHOTO_IDS = Object.keys(DRIVER_FILES);