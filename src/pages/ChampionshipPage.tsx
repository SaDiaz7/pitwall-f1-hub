import { Link, getRouteApi, useNavigate } from "@tanstack/react-router";
import { DriverComparison } from "@/components/DriverComparison";
import { PageHeader } from "@/components/PageHeader";
import { ScenarioBuilder } from "@/components/ScenarioBuilder";
import { StandingsTable } from "@/components/StandingsTable";
import { TitleCalculator } from "@/components/TitleCalculator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDriverPhotos } from "@/hooks/useDriverPhotos";
import { useFavoriteTeams } from "@/hooks/useFavoriteTeams";
import { useFavorites } from "@/hooks/useFavorites";
import { useSession } from "@/hooks/useSession";

const route = getRouteApi("/_privado/campeonato");

const CURRENT_YEAR = new Date().getFullYear();
const PAST_YEARS = Array.from({ length: CURRENT_YEAR - 1950 }, (_, i) => CURRENT_YEAR - 1 - i);

function Empty({ text }: { text: string }) {
  return <div className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground">{text}</div>;
}

export function ChampionshipPage() {
  const { drivers, teams, schedule } = route.useLoaderData();
  const { season } = route.useSearch();
  const navigate = useNavigate();
  const { isFavorite, toggle, error } = useFavorites();
  const teamFavorites = useFavoriteTeams();
  const { session } = useSession();

  // Las estrellas solo tienen sentido en la temporada en curso.
  const isCurrent = season === undefined || season === CURRENT_YEAR;

  const photos = useDriverPhotos(
    drivers.map((d) => ({ id: d.id, wikiUrl: d.wikiUrl })),
    { local: isCurrent },
  );

  // Las estrellas de pilotos sirven en cualquier temporada (podés guardar pilotos históricos).
  // Las de equipos, solo en la temporada en curso.
  const showDriverStars = Boolean(session);
  const showTeamStars = isCurrent && Boolean(session);

  const errorMessage = error ?? teamFavorites.error;

  const onSeasonChange = (value: string) => {
    navigate({ to: "/campeonato", search: value === "" ? {} : { season: Number(value) } });
  };

  const driverRows = drivers.map((d) => ({
    id: d.id,
    name: d.name,
    team: d.teamName,
    teamId: d.teamId,
    points: d.points,
    wins: d.wins,
    number: isCurrent ? d.number : null,
  }));

  return (
    <>
      <PageHeader
        title="Campeonato"
        subtitle={season === undefined ? "Posiciones actualizadas de la temporada." : `Posiciones finales de ${season}.`}
      />

      <label className="mb-4 block max-w-xs space-y-1.5 text-sm font-medium">
        <span>Temporada</span>
        <select
          value={season === undefined ? "" : String(season)}
          onChange={(e) => onSeasonChange(e.target.value)}
          className="h-10 w-full rounded-md border bg-card px-3 text-sm"
        >
          <option value="">Actual ({CURRENT_YEAR})</option>
          {PAST_YEARS.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </label>

      {!session && (
        <p className="mb-4 text-sm text-muted-foreground">
          <Link to="/login" className="font-semibold text-primary hover:underline">
            Iniciá sesión
          </Link>{" "}
          para marcar tus pilotos y equipos favoritos.
        </p>
      )}

      {errorMessage && (
        <p className="mb-4 rounded-md bg-destructive/15 p-2 text-sm text-destructive">{errorMessage}</p>
      )}

      <Tabs defaultValue="pilotos">
        <TabsList className="mb-4 max-w-full justify-start overflow-x-auto">
          <TabsTrigger value="pilotos">Pilotos</TabsTrigger>
          <TabsTrigger value="constructores">Constructores</TabsTrigger>
          <TabsTrigger value="comparar">Comparar</TabsTrigger>
          <TabsTrigger value="calculadora">Calculadora</TabsTrigger>
          <TabsTrigger value="escenarios">Escenarios</TabsTrigger>
        </TabsList>

        <TabsContent value="pilotos">
          {drivers.length === 0 ? (
            <Empty text="No hay datos de pilotos para esa temporada." />
          ) : (
            <>
              <StandingsTable
                rows={driverRows}
                driverLinks
                photos={photos}
                {...(showDriverStars ? { isFavorite, onToggleFavorite: toggle } : {})}
              />
              <p className="mt-3 text-xs text-muted-foreground">
                Fotos: Wikipedia/Wikimedia Commons, cada imagen con su propia licencia. Los colores de los equipos son
                aproximados.
              </p>
            </>
          )}
        </TabsContent>

        <TabsContent value="constructores">
          {teams.length === 0 ? (
            <Empty text="No hay tabla de constructores para esa temporada (ese campeonato empezó en 1958)." />
          ) : (
            <StandingsTable
              rows={teams}
              showTeam={false}
              teamLogos
              {...(showTeamStars
                ? { isFavorite: teamFavorites.isFavorite, onToggleFavorite: teamFavorites.toggle }
                : {})}
            />
          )}
        </TabsContent>

        <TabsContent value="comparar">
          <DriverComparison drivers={drivers} />
        </TabsContent>

        <TabsContent value="calculadora">
          {isCurrent ? (
            <TitleCalculator drivers={drivers} schedule={schedule} />
          ) : (
            <Empty text="La calculadora solo está disponible para la temporada en curso." />
          )}
        </TabsContent>

        <TabsContent value="escenarios">
          {isCurrent ? (
            <ScenarioBuilder drivers={drivers} schedule={schedule} />
          ) : (
            <Empty text="Los escenarios solo están disponibles para la temporada en curso." />
          )}
        </TabsContent>
      </Tabs>
    </>
  );
}
