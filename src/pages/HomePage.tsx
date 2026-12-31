import { Link, getRouteApi } from "@tanstack/react-router";
//import type { ReactNode } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CircuitMap } from "@/components/CircuitMap";
import { DriverAvatar } from "@/components/DriverAvatar";
import { DriverOfTheDayCard } from "@/components/DriverOfTheDayCard";
import { FreePackCard } from "@/components/FreePackCard";
import { GpWallPreview } from "@/components/GpWallPreview";
import { GuestFeatures } from "@/components/GuestFeatures";
import { HomeNews } from "@/components/HomeNews";
import { InstallInvite } from "@/components/InstallInvite";
import { LiveBanner } from "@/components/LiveBanner";
import { NewToF1Card } from "@/components/NewToF1Card";
//import { PageHeader } from "@/components/PageHeader";
import { PageSplash } from "@/components/PageSplash";
import { Podium } from "@/components/Podium";
import { TodayGameCard } from "@/components/TodayGameCard";
import { TodayStrip } from "@/components/TodayStrip";
import { WeekendCard } from "@/components/WeekendCard";
import { useDriverOfTheDay } from "@/hooks/useDriverOfTheDay";
import { useDriverPhotos } from "@/hooks/useDriverPhotos";
import { computeRanks, useLeaderboards } from "@/hooks/useLeaderboards";
import { useNow } from "@/hooks/useNow";
import { usePredictions } from "@/hooks/usePredictions";
import { getInitials } from "@/hooks/useProfile";
import { useSession } from "@/hooks/useSession";
//import type { RaceResult } from "@/lib/f1";
import { seasonOf } from "@/lib/predictions";
import { getTeamColor } from "@/lib/team-colors";
//import type { Driver, GrandPrix } from "@/lib/types";
import { useEffect, useState, type ReactNode } from "react";
import { PredictionCard } from "@/components/PredictionCard";
import { useGameLeaderboard } from "@/hooks/useGameLeaderboard";
import { getConstructorStandings, type RaceResult } from "@/lib/f1";
import type { Driver, GrandPrix, Team } from "@/lib/types";
import { TeamLogo } from "@/components/TeamLogo";
import { AddToCalendar } from "@/components/AddToCalendar";
import { ArcadeToday } from "@/components/ArcadeToday";
import { FriendActivity } from "@/components/FriendActivity";

const route = getRouteApi("/_privado/inicio");

const CARD = "rounded-2xl border bg-card p-5";
const LINK = "text-sm font-semibold text-primary hover:underline";

const lastName = (name: string) => name.split(" ").slice(-1)[0] ?? name;

function Block({ title, color, children }: { title: string; color: string; children: ReactNode }) {
  return (
    <div className="mt-12">
      <h2 className="mb-4 border-l-4 pl-3 text-3xl font-bold uppercase" style={{ borderColor: color }}>
        {title}
      </h2>
      <div className="space-y-4 [&>section]:mt-0">{children}</div>
    </div>
  );
}

function CardHeader({ title, link }: { title: string; link: ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <h3 className="text-xl font-bold uppercase">{title}</h3>
      {link}
    </div>
  );
}

const TALL = `${CARD} flex h-full flex-col`;



function ChampionshipCard({ drivers }: { drivers: Driver[] }) {
  const top = drivers.slice(0, 3);
  const photos = useDriverPhotos(top.map((driver) => ({ id: driver.id, wikiUrl: driver.wikiUrl })));
  const [teams, setTeams] = useState<Team[]>([]);

  useEffect(() => {
    let cancelled = false;
    getConstructorStandings()
      .then((data) => {
        if (!cancelled) setTeams(data.slice(0, 3));
      })
      .catch((error) => console.error("Constructores:", error));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className={TALL}>
      <CardHeader title="Campeonato" link={<Link to="/campeonato" className={LINK}>Ver completo</Link>} />
      <Podium
        entries={top.map((driver, index) => ({
          key: driver.id,
          driverId: driver.id,
          position: index + 1,
          name: lastName(driver.name),
          detail: `${driver.points} pts`,
          color: getTeamColor(driver.teamId, driver.teamName),
          avatar: <DriverAvatar name={driver.name} photo={photos[driver.id] ?? null} size="md" />,
        }))}
      />
      <p className="mb-3 mt-6 text-xs font-bold uppercase tracking-widest text-muted-foreground">Constructores</p>
      <Podium
        entries={teams.map((team, index) => ({
          key: team.id,
          position: index + 1,
          name: team.name,
          detail: `${team.points} pts`,
          color: getTeamColor(team.id, team.name),
          avatar: <TeamLogo id={team.id} name={team.name} />,
        }))}
      />
    </section>
  );
}

function LastRaceCard({ gp, results, drivers }: { gp: GrandPrix; results: RaceResult[]; drivers: Driver[] }) {
  const podium = results.slice(0, 3).map((result) => ({
    result,
    driver: drivers.find((driver) => driver.id === result.driverId),
  }));
  const photos = useDriverPhotos(
    podium.flatMap(({ driver }) => (driver ? [{ id: driver.id, wikiUrl: driver.wikiUrl }] : [])),
  );
  const fastest = results.find((result) => result.fastestLapTime !== null);

  return (
    <section className={`${TALL} bg-hero`}>
      <CardHeader
        title={gp.name}
        link={
          <Link to="/gp/$round" params={{ round: String(gp.round) }} className={LINK}>
            Resultados
          </Link>
        }
      />
      <div className="mb-4 h-36">
        <CircuitMap lat={gp.lat} lng={gp.lng} label={gp.circuit} />
      </div>
      <Podium
        entries={podium.map(({ result, driver }) => ({
          key: result.driverId,
          driverId: result.driverId,
          position: result.position,
          name: lastName(result.name),
          detail: result.teamName,
          color: getTeamColor(driver?.teamId ?? "", result.teamName),
          avatar: <DriverAvatar name={result.name} photo={photos[result.driverId] ?? null} size="md" />,
        }))}
      />
      <ol className="mt-6 space-y-2">
        {results.slice(3, 6).map((result) => (
          <li key={result.driverId} className="flex items-center gap-3 rounded-xl bg-secondary/60 px-3 py-2 text-sm">
            <span className="w-6 font-display text-lg font-bold">{result.position}</span>
            <span className="min-w-0 flex-1 truncate font-semibold">{result.name}</span>
            <span className="truncate text-xs text-muted-foreground">{result.teamName}</span>
          </li>
        ))}
      </ol>
      {fastest && (
        <p className="mt-auto pt-4 text-sm text-muted-foreground">
          Vuelta rápida: <span className="font-semibold text-foreground">{fastest.name}</span> ({fastest.fastestLapTime})
        </p>
      )}
    </section>
  );
}

interface PersonRow {
  user_id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  total_points: number;
}

function PeopleCard({ title, rows, link }: { title: string; rows: PersonRow[]; link: ReactNode }) {
  const ranks = computeRanks(rows.map((row) => ({ ...row, scored_races: 0 })));

  return (
    <section className={TALL}>
      <CardHeader title={title} link={link} />
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">Todavía nadie sumó puntos. ¡Sé el primero!</p>
      ) : (
        <Podium
          entries={rows.slice(0, 3).map((row, index) => {
            const name = row.display_name || row.username || "Sin nombre";
            return {
              key: row.user_id,
              position: ranks[index] ?? index + 1,
              name,
              detail: `${row.total_points} pts`,
              color: ["#f4c542", "#c8c8d0", "#d9925b"][index] ?? "#c8c8d0",
              avatar: (
                <Avatar className="h-12 w-12">
                  {row.avatar_url && <AvatarImage src={row.avatar_url} alt="" />}
                  <AvatarFallback className="bg-secondary text-xs font-bold">{getInitials(name)}</AvatarFallback>
                </Avatar>
              ),
            };
          })}
        />
      )}
    </section>
  );
}

function Rankings({ season }: { season: number }) {
  const predictions = useLeaderboards(season);
  const games = useGameLeaderboard(0);

  return (
    <>
      {!predictions.loading && !predictions.error && (
        <PeopleCard
          title="Predicciones"
          rows={predictions.friends.length > 1 ? predictions.friends : predictions.everyone}
          link={<Link to="/ranking" className={LINK}>Ver ranking</Link>}
        />
      )}
      {!games.loading && !games.error && (
        <PeopleCard
          title="Juegos de la semana"
          rows={games.everyone}
          link={<Link to="/juego" className={LINK}>Jugar</Link>}
        />
      )}
    </>
  );
}

export function HomePage() {
  const { grandsPrix, lastResults, drivers } = route.useLoaderData();
  const next = grandsPrix.find((gp) => gp.status === "proximo");
  const last = [...grandsPrix].reverse().find((gp) => gp.status === "finalizado");
  const raceStart = next?.sessions.find((s) => s.name === "Carrera")?.start;
  const season = next ? seasonOf(next) : new Date().getFullYear();
  const { events, predictions, loading: predictionsLoading } = usePredictions(season);
  const nextEvent = next ? events[next.round] : undefined;
  const { session, loading: sessionLoading } = useSession();

  // Piloto del día: desde 75 minutos después de la largada es el de la carrera de este fin de semana.
  const clock = useNow(30_000);
  const nextRaceMs = raceStart ? Date.parse(raceStart) : null;
  const dotdGp = next && clock !== null && nextRaceMs !== null && clock >= nextRaceMs + 75 * 60_000 ? next : last;
  const dotdResults: RaceResult[] = dotdGp === last ? lastResults : [];
  const dotd = useDriverOfTheDay(dotdGp ? seasonOf(dotdGp) : season, dotdGp?.round ?? 0);

  return (
    <>
      <PageSplash />

      <div className="[&>div]:mt-0">
        <Block title="Tu día" color="#e10600">
          {next && <LiveBanner gp={next} />}
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2 [&>*]:min-w-0">
            <TodayGameCard />
            <div className="flex flex-col gap-4 self-stretch">
              <div id="sobre-gratis" className="[&>*]:mt-0">
                <FreePackCard />
              </div>
              {session && <ArcadeToday />}
            </div>
          </div>

          {next ? (
            <div className="space-y-2">
              <WeekendCard gp={next} />
              <AddToCalendar gp={next} />
            </div>
          ) : (
            <p className="rounded-2xl border bg-card p-5 text-sm text-muted-foreground">
              Los horarios del próximo GP aparecen acá cuando arranque la temporada 2027.
            </p>
          )}

          {session && next && nextEvent && !predictionsLoading && (
            <PredictionCard gp={next} event={nextEvent} prediction={predictions[next.round]} drivers={drivers} />
          )}
          {dotdGp && dotd.status === "open" && !dotd.loading && (
            <DriverOfTheDayCard gp={dotdGp} results={dotdResults} drivers={drivers} myVote={dotd.myVote} />
          )}
        </Block>
      </div>

      <Block title="La temporada" color="#27f4d2">
        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2 [&>section]:mt-0">
          {drivers.length > 0 && <ChampionshipCard drivers={drivers} />}
          {last && <LastRaceCard gp={last} results={lastResults} drivers={drivers} />}
          {/* {next && <WeekendCard gp={next} />} */}
        </div>
        <HomeNews />
      </Block>

      <Block title="Tu gente" color="#8b5cf6">
        {session && (
          <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-2">
            <Rankings season={season} />
          </div>
        )}

        {session && <FriendActivity />}
        <GpWallPreview next={next} last={last} />
        
        <Link
          to="/colapinto"
          className="card-link flex items-center justify-between gap-4 rounded-2xl border border-[#74acdf]/60 bg-[#74acdf]/15 p-5"
        >
          <span>
            <span className="block font-display text-2xl font-bold uppercase">Zona Colapinto</span>
            <span className="text-sm text-muted-foreground">Resultados, noticias y fondos de Franco.</span>
          </span>
          <span aria-hidden="true" className="text-2xl">
            →
          </span>
        </Link>
      </Block>

      {!sessionLoading && !session && (
        <>
          <NewToF1Card className="mt-10" />
          <GuestFeatures />
        </>
      )}
      {session && <InstallInvite className="mt-10" />}
    </>
  );
}