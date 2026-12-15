import { MARKETS } from "./markets";

export const INTERESTS = {
  culture: { label: "Culture", icon: "✨" },
  music: { label: "Music", icon: "🎧" },
  film: { label: "Film", icon: "🎬" },
  gaming: { label: "Gaming", icon: "🎮" },
  tech: { label: "Tech", icon: "📱" },
  ai: { label: "AI", icon: "🤖" },
  sports: { label: "Sports", icon: "⚽" },
  crypto: { label: "Crypto", icon: "💎" },
  politics: { label: "Politics", icon: "🏛️" },
  business: { label: "Business", icon: "💼" },
  f1: { label: "F1", icon: "🏎️" },
  finance: { label: "Finance", icon: "📈" },
} as const;

export type Interest = keyof typeof INTERESTS;
export const INTEREST_IDS = Object.keys(INTERESTS) as Interest[];

export type Answer = "Yes" | "No" | "Skip";

const onboardingMarketIds = [
  ["met-gala-theme", "culture"],
  ["nvidia-ceo", "tech"],
  ["gta-vi-nov19", "gaming"],
  ["barca-madrid", "sports"],
  ["margaret-qualley-bond", "film"],
  ["taylor-swift-album", "music"],
  // Photo by David McBee (CC0), via Wikimedia Commons.
  // https://commons.wikimedia.org/wiki/File:Pexels-david-mcbee-730564.jpg
  ["btc-100k", "crypto", "/worm-app-3/bg/bitcoin-coins.jpg"],
  ["scotus-ai", "politics"],
] as const satisfies readonly (readonly [string, Interest, string?])[];

export const ONBOARDING_MARKETS = onboardingMarketIds.map(([id, interest, backdrop]) => {
  const market = MARKETS.find((item) => item.id === id);
  if (!market) throw new Error(`Missing onboarding market: ${id}`);
  return { market: backdrop ? { ...market, backdrop } : market, interest };
});

export function suggestedInterests(answers: readonly Answer[]): Interest[] {
  return ONBOARDING_MARKETS.flatMap(({ interest }, index) => {
    const answer = answers[index];
    return answer === "Yes" || answer === "No" ? [interest] : [];
  });
}

const relatedCategories: Partial<Record<Interest, readonly string[]>> = {
  music: ["Grammys", "Music", "Coachella"],
  film: ["Film", "Box Office", "Oscars"],
  gaming: ["GTA VI", "CS2", "Fortnite"],
  f1: ["F1", "Formula 1"],
};

const relatedMarkets: Partial<Record<Interest, readonly string[]>> = {
  ai: ["nvidia-ceo", "openai-ipo", "scotus-ai"],
  business: ["openai-ipo", "nvidia-ceo", "box-office-billion"],
  finance: ["fed-cut", "fed-decision-january", "openai-ipo"],
};

export function matchesInterests(
  market: { id: string; topic: Interest; category: string },
  interests: readonly Interest[],
) {
  return interests.some((interest) =>
    interest === market.topic ||
    relatedCategories[interest]?.includes(market.category) ||
    relatedMarkets[interest]?.includes(market.id),
  );
}
