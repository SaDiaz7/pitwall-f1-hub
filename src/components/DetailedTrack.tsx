import { useState } from "react";
import { CircuitMap } from "@/components/CircuitMap";

// Archivo y coordenadas de cada circuito (así no dependemos del nombre que mande la API).
const TRACKS: [string, number, number][] = [
  ["algarveinternationalcircuit", 37.23, -8.63], ["austin", 30.13, -97.64], ["baku", 40.37, 49.85],
  ["hungaroring", 47.58, 19.25], ["interlagos", -23.7, -46.7], ["istanbul", 40.95, 29.41],
  ["jeddah", 21.63, 39.1], ["lasvegas", 36.11, -115.17], ["lusail", 25.49, 51.45], ["madring", 40.46, -3.62],
  ["melbourne", -37.85, 144.97], ["mexicocity", 19.4, -99.09], ["miami", 25.96, -80.24],
  ["montecarlo", 43.73, 7.42], ["montreal", 45.5, -73.52], ["monza", 45.62, 9.28], ["sakhir", 26.03, 50.51],
  ["shanghai", 31.34, 121.22], ["silverstone", 52.08, -1.02], ["singapore", 1.29, 103.86],
  ["spafrancorchamps", 50.44, 5.97], ["spielberg", 47.22, 14.76], ["suzuka", 34.84, 136.54],
  ["yasmarina", 24.47, 54.6],["zandvoort", 52.39, 4.54],["kualalumpur", 2.76, 101.73],
  ["catalunya", 41.57, 2.26]
];

export function DetailedTrack({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  const [failed, setFailed] = useState(false);
  const match = TRACKS.find(([, y, x]) => Math.abs(y - lat) < 0.3 && Math.abs(x - lng) < 0.3);

  if (!match || failed) return <CircuitMap lat={lat} lng={lng} label={label} />;

  return (
    <img
      src={`/tracks/2027/2027track${match[0]}detailed.png`}
      alt={`Trazado de ${label}`}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-full w-full object-contain"
    />
  );
}