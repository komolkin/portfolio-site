import type { Market } from "./markets";

export const SPORTS = {
  soccer: "Soccer",
  basketball: "Basketball",
  tennis: "Tennis",
  cricket: "Cricket",
  baseball: "Baseball",
  boxing: "Boxing",
  esports: "Esports",
  football: "Football",
  "formula-1": "Formula 1",
  hockey: "Hockey",
  mma: "MMA",
} as const;

export type Sport = keyof typeof SPORTS;

const sportLeagues = {
  soccer: [
    { id: "premier-league", label: "Premier League" },
    { id: "la-liga", label: "La Liga" },
    { id: "bundesliga", label: "Bundesliga" },
    { id: "serie-a", label: "Serie A" },
    { id: "ligue-1", label: "Ligue 1" },
    { id: "primeira-liga", label: "Primeira Liga" },
    { id: "eredivisie", label: "Eredivisie" },
    { id: "brasileirao", label: "Brasileirão" },
    { id: "argentine-primera-division", label: "Argentine Primera División" },
    { id: "mls", label: "MLS" },
  ],
  basketball: [
    { id: "nba", label: "NBA" },
    { id: "wnba", label: "WNBA" },
    { id: "euroleague", label: "EuroLeague" },
    { id: "ncaa", label: "NCAA" },
  ],
  tennis: [
    { id: "atp", label: "ATP" },
    { id: "wta", label: "WTA" },
    { id: "grand-slams", label: "Grand Slams" },
    { id: "challenger", label: "ATP Challenger" },
  ],
} as const;

type LeagueSport = keyof typeof sportLeagues;
export type SportLeague = (typeof sportLeagues)[LeagueSport][number];
type SportLeagueId = SportLeague["id"];

export function leaguesForCategory(category: string | null): readonly SportLeague[] {
  return category && Object.hasOwn(sportLeagues, category) ? sportLeagues[category as LeagueSport] : [];
}

const leagueByCategory = new Map<string, { id: SportLeagueId; sport: LeagueSport }>(
  (Object.keys(sportLeagues) as LeagueSport[]).flatMap((sport) =>
    sportLeagues[sport].map(({ id, label }) => [label.toLowerCase(), { id, sport }] as const),
  ),
);
leagueByCategory.set("english premier league", { id: "premier-league", sport: "soccer" });

export function matchesSportLeague(market: Market, league: SportLeague | null): boolean {
  return league === null || leagueByCategory.get(market.category.toLowerCase())?.id === league.id;
}

const leagues: Partial<Record<string, Sport>> = {
  mlb: "baseball",
  cs2: "esports",
  nfl: "football",
  f1: "formula-1",
  nhl: "hockey",
  ufc: "mma",
};

const sportByName = new Map(
  (Object.entries(SPORTS) as [Sport, string][]).map(([id, name]) => [name.toLowerCase(), id]),
);

export function marketSport(market: Market): Sport | undefined {
  const category = market.category.toLowerCase();
  return leagueByCategory.get(category)?.sport ?? leagues[category] ?? sportByName.get(category);
}
