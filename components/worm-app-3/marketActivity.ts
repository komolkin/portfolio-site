import type { Market } from "./markets";

type ActivityPosition = {
  name: string;
  avatar?: string;
  outcome: "Yes" | "No";
  stake: number;
  entryPercent: number;
};

export const predictionDollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const seededPositions: Partial<Record<string, readonly ActivityPosition[]>> = {
  "coventry-ipswich": [
    { name: "Tanya", avatar: "6", outcome: "Yes", stake: 15, entryPercent: 40 },
    { name: "Leen", avatar: "leen", outcome: "No", stake: 25, entryPercent: 52 },
    { name: "Maya", avatar: "2", outcome: "Yes", stake: 10, entryPercent: 48 },
    { name: "Sam", avatar: "3", outcome: "No", stake: 20, entryPercent: 50 },
    { name: "Priya", avatar: "4", outcome: "Yes", stake: 40, entryPercent: 42 },
    { name: "Jordan", avatar: "5", outcome: "No", stake: 12, entryPercent: 58 },
    { name: "Ari", outcome: "Yes", stake: 8, entryPercent: 39 },
    { name: "Kai", outcome: "No", stake: 30, entryPercent: 53 },
    { name: "Alex", outcome: "Yes", stake: 18, entryPercent: 46 },
    { name: "Morgan", outcome: "No", stake: 15, entryPercent: 54 },
  ],
  "nvidia-ceo": [
    { name: "Tanya", avatar: "6", outcome: "No", stake: 20, entryPercent: 78 },
    { name: "Leen", avatar: "leen", outcome: "Yes", stake: 15, entryPercent: 23 },
    { name: "Maya", avatar: "2", outcome: "No", stake: 10, entryPercent: 80 },
    { name: "Sam", avatar: "3", outcome: "No", stake: 25, entryPercent: 75 },
    { name: "Priya", avatar: "4", outcome: "Yes", stake: 12, entryPercent: 16 },
    { name: "Jordan", avatar: "5", outcome: "No", stake: 40, entryPercent: 77 },
    { name: "Ari", outcome: "No", stake: 8, entryPercent: 84 },
    { name: "Kai", outcome: "No", stake: 30, entryPercent: 80 },
    { name: "Alex", outcome: "Yes", stake: 5, entryPercent: 24 },
    { name: "Morgan", outcome: "No", stake: 15, entryPercent: 83 },
    { name: "Riley", outcome: "No", stake: 12, entryPercent: 82 },
    { name: "Avery", outcome: "No", stake: 18, entryPercent: 78 },
    { name: "Jamie", outcome: "Yes", stake: 8, entryPercent: 19 },
    { name: "Drew", outcome: "No", stake: 22, entryPercent: 79 },
    { name: "Robin", outcome: "No", stake: 10, entryPercent: 85 },
    { name: "Ellis", outcome: "No", stake: 35, entryPercent: 76 },
    { name: "Blair", outcome: "No", stake: 15, entryPercent: 82 },
    { name: "Casey", outcome: "No", stake: 20, entryPercent: 81 },
    { name: "Cameron", outcome: "No", stake: 30, entryPercent: 74 },
    { name: "Taylor", outcome: "No", stake: 12, entryPercent: 84 },
    { name: "Reese", outcome: "No", stake: 6, entryPercent: 80 },
    { name: "Sky", outcome: "No", stake: 14, entryPercent: 77 },
  ],
  "traitors-quit": [
    { name: "Tanya", avatar: "6", outcome: "No", stake: 15, entryPercent: 64 },
    { name: "Leen", avatar: "leen", outcome: "Yes", stake: 10, entryPercent: 34 },
    { name: "Maya", avatar: "2", outcome: "No", stake: 12, entryPercent: 72 },
    { name: "Sam", avatar: "3", outcome: "No", stake: 20, entryPercent: 65 },
    { name: "Priya", avatar: "4", outcome: "Yes", stake: 8, entryPercent: 27 },
    { name: "Jordan", avatar: "5", outcome: "No", stake: 18, entryPercent: 69 },
    { name: "Ari", outcome: "Yes", stake: 6, entryPercent: 33 },
    { name: "Kai", outcome: "No", stake: 25, entryPercent: 67 },
    { name: "Morgan", outcome: "No", stake: 10, entryPercent: 74 },
  ],
};

const demoPredictors = [
  "Alex", "Ari", "Avery", "Blair", "Cameron", "Casey", "Drew", "Ellis", "Emery",
  "Harper", "Jamie", "Jules", "Kai", "Logan", "Mika", "Morgan", "Parker", "Quinn",
  "Reese", "Remy", "Riley", "Robin", "Rowan", "Sage", "Sky", "Taylor", "Val",
];

function demoSeed(id: string) {
  return Array.from(id).reduce((total, character) => total + character.charCodeAt(0), 0);
}

function demoActivityPosition(name: string, outcome: ActivityPosition["outcome"], yesPercent: number, seed: number, index: number): ActivityPosition {
  const percent = outcome === "Yes" ? yesPercent : 100 - yesPercent;
  return {
    name,
    outcome,
    stake: 5 + (seed * 3 + index * 7) % 46,
    entryPercent: Math.min(99, Math.max(1, percent + (seed + index * 11) % 17 - 8)),
  };
}

export function getFeaturedActivityPosition(market: Market): ActivityPosition | undefined {
  const { social } = market;
  if (!social) return undefined;
  return seededPositions[market.id]?.find(({ name, outcome }) => name === social.name && outcome === social.outcome)
    ?? demoActivityPosition(social.name, social.outcome, market.yesPercent, demoSeed(`${market.id}:${social.name}`), 0);
}

export function getMarketActivityPositions(market: Market): readonly ActivityPosition[] {
  if (market.alternatives?.length) return [];
  const { social } = market;

  const seeded = seededPositions[market.id];
  if (seeded) return seeded;

  const names = demoPredictors.filter((name) => name !== social?.name);
  const seed = demoSeed(market.id);

  return Array.from({ length: social?.others ?? 6 }, (_, index) => {
    const name = names[(seed + index) % names.length];
    const round = Math.floor(index / names.length);
    const outcome = (seed + index * 17) % 100 < market.yesPercent ? "Yes" : "No";
    return demoActivityPosition(round ? `${name} ${String.fromCharCode(64 + round)}.` : name, outcome, market.yesPercent, seed, index);
  });
}

