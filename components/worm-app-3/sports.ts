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

const leagues: Partial<Record<string, Sport>> = {
  mlb: "baseball",
  nba: "basketball",
  wnba: "basketball",
  cs2: "esports",
  nfl: "football",
  f1: "formula-1",
  nhl: "hockey",
  ufc: "mma",
  "english premier league": "soccer",
  "la liga": "soccer",
  atp: "tennis",
  wta: "tennis",
};

const sportByName = new Map(
  (Object.entries(SPORTS) as [Sport, string][]).map(([id, name]) => [name.toLowerCase(), id]),
);

export function marketSport(market: Market): Sport | undefined {
  const category = market.category.toLowerCase();
  return leagues[category] ?? sportByName.get(category);
}
