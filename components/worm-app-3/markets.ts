import type { FootballMatch } from "./MatchScoreboard";
import type { MarketContextItem } from "./MarketScreen";

export type Topic = "sports" | "crypto" | "culture" | "tech" | "politics";

const DARIO_AMODEI_PHOTO = "/worm-app-3/bg/dario-amodei.webp?v=2";
// Press Service of the President of the Republic of Azerbaijan, CC BY 4.0, converted to WebP.
// https://commons.wikimedia.org/wiki/File:Xi_Jinping_in_July_2024.jpg
const XI_JINPING_PHOTO = "/worm-app-3/bg/xi-jinping-2024.webp";
// Federal Reserve, public domain. https://commons.wikimedia.org/wiki/File:Official_portrait_of_Kevin_M._Warsh.jpg
const KEVIN_WARSH_PHOTO = "/worm-app-3/portraits/kevin-warsh.jpg";

export type Market = {
  id: string;
  category: string;
  topic: Topic;
  question: string;
  thumb: string;
  /** Optional muted looping clip — fills the card instead of the chance gauge. */
  video?: string;
  /** Optional full-bleed still — same immersive chrome as video. */
  backdrop?: string;
  imagePosition?: string;
  match?: FootballMatch;
  bundleMatch?: { title: string; home: { name: string } };
  yesPercent: number;
  resolvedOutcome?: "Yes" | "No";
  breakingNews?: {
    image: string;
  };
  pinnedInTrending?: boolean;
  affirmativeLabel?: string;
  outcomePortrait?: string;
  parentMarketId?: string;
  alternatives?: readonly { id: string; label: string; percent: number; portrait?: string }[];
  rules?: string;
  context?: MarketContextItem[];
  moreMarketsUrl?: string;
  /** Featured predictor and count for feed cards. */
  social?: { name: string; others: number; outcome: "Yes" | "No" };
};

export const MARKETS: readonly Market[] = [
  {
    id: "anthropic-post-quantum-research",
    category: "Tech",
    topic: "tech",
    question: "Will Anthropic publish more post-quantum security research by March 31, 2027?",
    thumb: DARIO_AMODEI_PHOTO,
    yesPercent: 50,
    breakingNews: {
      image: DARIO_AMODEI_PHOTO,
    },
    rules: "Resolves Yes if Anthropic publishes a new paper, technical report, or research post on post-quantum cryptography after December 4, 2026 and by 11:59 p.m. UTC on March 31, 2027. Policy statements and updates to existing publications do not count. Otherwise resolves No.",
    context: [{
      id: "anthropic-post-quantum-statement",
      image: DARIO_AMODEI_PHOTO,
      source: "Anthropic",
      headline: "Anthropic backs a faster transition to post-quantum cryptography",
      time: "Dec 2, 2026",
      url: "https://www.anthropic.com/news/joint-statement-post-quantum-cryptography",
    }],
  },
  {
    id: "fed-decision-january",
    pinnedInTrending: true,
    category: "Kevin Warsh",
    topic: "politics",
    question: "Fed Decision in January?",
    thumb: KEVIN_WARSH_PHOTO,
    backdrop: KEVIN_WARSH_PHOTO,
    affirmativeLabel: "25 bps increase",
    outcomePortrait: KEVIN_WARSH_PHOTO,
    yesPercent: 80,
    alternatives: [
      { id: "unchanged", label: "No change", percent: 19, portrait: KEVIN_WARSH_PHOTO },
      { id: "increase-50-plus", label: "50+ bps increase", percent: 1, portrait: KEVIN_WARSH_PHOTO },
      { id: "decrease-50-plus", label: "50+ bps decrease", percent: 1, portrait: KEVIN_WARSH_PHOTO },
      { id: "decrease-25", label: "25 bps decrease", percent: 1, portrait: KEVIN_WARSH_PHOTO },
      { id: "other-increase", label: "Other increase", percent: 1, portrait: KEVIN_WARSH_PHOTO },
      { id: "other-decrease", label: "Other decrease", percent: 1, portrait: KEVIN_WARSH_PHOTO },
      { id: "no-decision", label: "No decision", percent: 1, portrait: KEVIN_WARSH_PHOTO },
    ],
    rules: "Compare the upper end of the federal funds target range immediately before and after the January 2027 FOMC decision. A change of less than 50 basis points other than 25 counts as Other increase or Other decrease. No decision wins if the Fed announces no rate decision in January.",
  },
  {
    id: "coventry-ipswich",
    category: "English Premier League",
    topic: "sports",
    question: "Will Coventry City beat Ipswich Town?",
    thumb: "/worm-app-3/logos/coventry-city.png",
    match: {
      title: "Coventry City vs Ipswich Town",
      home: { name: "Coventry City", shortName: "Coventry", logo: "/worm-app-3/logos/coventry-city.png" },
      away: { name: "Ipswich Town", shortName: "Ipswich", logo: "/worm-app-3/logos/ipswich-town.png" },
      kickoff: "2026-12-01T20:00:00Z",
      kickoffLabel: "1 Dec · 20:00 GMT",
      scoreUrl: "/api/worm-app-3/coventry-ipswich-score",
      drawPercent: 29,
    },
    yesPercent: 44,
    social: { name: "Nass", others: 10, outcome: "Yes" },
  },
  {
    id: "man-city-leeds",
    category: "English Premier League",
    topic: "sports",
    question: "Will Manchester City beat Leeds United?",
    thumb: "/worm-app-3/logos/manchester-city.png",
    match: {
      title: "Manchester City vs Leeds United",
      home: { name: "Manchester City", shortName: "Man City", logo: "/worm-app-3/logos/manchester-city.png" },
      away: { name: "Leeds United", shortName: "Leeds", logo: "/worm-app-3/logos/leeds-united.png" },
      kickoff: "2026-12-02T19:30:00Z",
      kickoffLabel: "2 Dec · 19:30 GMT",
      scoreUrl: "/api/worm-app-3/man-city-leeds-score",
      drawPercent: 15,
      previewScore: { home: 2, away: 1 },
    },
    yesPercent: 76,
    social: { name: "Jordan", others: 67, outcome: "Yes" },
  },
  {
    id: "margaret-qualley-bond",
    category: "Film",
    topic: "culture",
    question: "Will Margaret Qualley star as a Bond girl alongside Robert Pattinson?",
    thumb: "/worm-app-3/bg/margaret-qualley.png",
    backdrop: "/worm-app-3/bg/margaret-qualley.png",
    yesPercent: 50,
    social: { name: "Maya", others: 58, outcome: "Yes" },
  },
  {
    id: "nvidia-ceo",
    category: "Tech",
    topic: "tech",
    question: "Jensen Huang out as NVIDIA CEO by December 31, 2026?",
    thumb: "/worm-app-3/bg/jensen-huang-cover.jpg",
    video: "/worm-app-3/bg/alexes-nakamoto.mp4?v=2",
    yesPercent: 18,
    social: { name: "Nass", others: 22, outcome: "Yes" },
  },
  {
    id: "next-general-secretary-of-the-chinese-communist-party",
    category: "Politics",
    topic: "politics",
    question: "Next General Secretary of the Chinese Communist Party?",
    thumb: XI_JINPING_PHOTO,
    backdrop: XI_JINPING_PHOTO,
    affirmativeLabel: "Xi Jinping",
    outcomePortrait: "/worm-app-3/portraits/xi-jinping.jpg",
    yesPercent: 94,
    alternatives: [
      { id: "li-qiang", label: "Li Qiang", percent: 5, portrait: "/worm-app-3/portraits/li-qiang.jpg" },
      { id: "ding-xuexiang", label: "Ding Xuexiang", percent: 1, portrait: "/worm-app-3/portraits/ding-xuexiang.jpg" },
      { id: "none-by-2027", label: "None by December 31, 2027", percent: 1 },
    ],
    rules: "This market resolves to the next person elected General Secretary of the Chinese Communist Party. Re-election of the incumbent counts. If no one is elected by December 31, 2027, the deadline outcome wins.",
    moreMarketsUrl: "https://www.worm.wtf/event/next-general-secretary-of-the-chinese-communist-party",
  },
  {
    id: "gta-vi-nov19",
    category: "GTA VI",
    topic: "culture",
    question: "Will Grand Theft Auto VI release on PC by December 31, 2026?",
    thumb: "/worm-app-3/logos/gta-vi.png",
    backdrop: "/worm-app-3/logos/gta-vi-backdrop.jpg",
    yesPercent: 72,
    social: { name: "Rex", others: 143, outcome: "Yes" },
  },
  {
    id: "nba-hawks",
    category: "NBA",
    topic: "sports",
    question: "Will the Hawks beat the Pistons tomorrow?",
    thumb: "/worm-app-3/bg/hawks-pistons.jpg",
    yesPercent: 45,
    social: { name: "Jordan", others: 31, outcome: "No" },
  },
  {
    id: "btc-100k",
    category: "Crypto",
    topic: "crypto",
    question: "Will Bitcoin close above $100,000 this month?",
    thumb: "/worm-app-3/logos/bitcoin.png",
    yesPercent: 62,
    social: { name: "Sam", others: 48, outcome: "Yes" },
  },
  {
    id: "btc-100k-2024",
    category: "Crypto",
    topic: "crypto",
    question: "Will Bitcoin reach $100,000 in 2024?",
    thumb: "/worm-app-3/logos/bitcoin.png",
    backdrop: "/worm-app-3/bg/bitcoin-coins.jpg",
    yesPercent: 100,
    resolvedOutcome: "Yes",
    context: [{
      id: "btc-100k-2024-result",
      image: "/worm-app-3/bg/bitcoin-coins.jpg",
      source: "Associated Press",
      headline: "Bitcoin passes $100,000 for the first time",
      time: "Dec 5, 2024",
      url: "https://apnews.com/article/c45a747d9c32591bc4e5dcd6e5cc0c22",
    }],
  },
  {
    id: "lakers-celtics",
    category: "NBA",
    topic: "sports",
    question: "Will the Lakers cover −3.5 vs the Celtics?",
    thumb: "/worm-app-3/bg/lakers-celtics.jpg",
    yesPercent: 41,
    social: { name: "Maya", others: 76, outcome: "No" },
  },
  {
    id: "barca-madrid",
    category: "La Liga",
    topic: "sports",
    question: "Will Barcelona beat Real Madrid this weekend?",
    bundleMatch: { title: "Barcelona vs Real Madrid", home: { name: "Barcelona" } },
    // Lass Diarra tackles Lionel Messi. Photo by Addesolen (CC0).
    // https://commons.wikimedia.org/wiki/File:Lass_Messi.jpg
    thumb: "/worm-app-3/bg/real-madrid-clasico.jpg",
    imagePosition: "55% center",
    yesPercent: 54,
    social: { name: "Kai", others: 96, outcome: "Yes" },
  },
  {
    id: "alcaraz-sinner",
    category: "ATP",
    topic: "sports",
    question: "Will Alcaraz beat Sinner in their next meeting?",
    thumb: "/worm-app-3/bg/alcaraz-sinner.jpg",
    yesPercent: 48,
    social: { name: "Tanya", others: 46, outcome: "No" },
  },
  {
    id: "traitors-quit",
    category: "The Traitors (US)",
    topic: "culture",
    question: "Will a contestant voluntarily quit the game during Season 4?",
    thumb: "/worm-app-3/bg/heroic-imperial.jpg",
    yesPercent: 30,
    social: { name: "Chris", others: 9, outcome: "No" },
  },
  {
    id: "grammys-album",
    category: "Grammys",
    topic: "culture",
    question: "Will a hip-hop album win Album of the Year at the next Grammys?",
    thumb: "/worm-app-3/bg/assembly-hall.jpg",
    yesPercent: 34,
    social: { name: "Maya", others: 64, outcome: "Yes" },
  },
  {
    id: "eth-5k",
    category: "Crypto",
    topic: "crypto",
    question: "Will Ethereum hit $5,000 before March 2027?",
    thumb: "/worm-app-3/logos/bitcoin.png",
    yesPercent: 37,
    social: { name: "Priya", others: 118, outcome: "Yes" },
  },
  {
    id: "knicks-spurs",
    category: "NBA",
    topic: "sports",
    question: "Will the Knicks win by 10+ vs the Spurs?",
    thumb: "/worm-app-3/bg/knicks-spurs.jpg",
    yesPercent: 33,
    social: { name: "Jordan", others: 42, outcome: "No" },
  },
  {
    id: "faze-wildcard",
    category: "CS2",
    topic: "sports",
    question: "Will FaZe beat Wildcard in the next BO3?",
    thumb: "/worm-app-3/bg/faze-wildcard.jpg",
    yesPercent: 61,
    social: { name: "Rex", others: 87, outcome: "Yes" },
  },
  {
    id: "openai-ipo",
    category: "Tech",
    topic: "tech",
    question: "Will OpenAI file for an IPO before 2028?",
    thumb: "/worm-app-3/bg/jensen-huang.jpg",
    yesPercent: 44,
    social: { name: "Leen", others: 156, outcome: "Yes" },
  },
  {
    id: "box-office-billion",
    category: "Box Office",
    topic: "culture",
    question: "Will any film cross $1B worldwide in 2026?",
    thumb: "/worm-app-3/bg/nba-2.jpg",
    yesPercent: 61,
    social: { name: "Ari", others: 93, outcome: "Yes" },
  },
  {
    id: "netflix-top-title",
    category: "Netflix",
    topic: "culture",
    question: "Will a non-English series be Netflix’s #1 title this month?",
    thumb: "/worm-app-3/bg/heroic-imperial.jpg",
    yesPercent: 47,
    social: { name: "Sam", others: 41, outcome: "No" },
  },
  {
    id: "sevilla-valencia",
    category: "La Liga",
    topic: "sports",
    question: "Will Sevilla vs Valencia end in a draw?",
    thumb: "/worm-app-3/bg/sevilla-valencia.jpg",
    yesPercent: 28,
    social: { name: "Sam", others: 24, outcome: "No" },
  },
  {
    id: "djokovic-medvedev",
    category: "ATP",
    topic: "sports",
    question: "Will Djokovic beat Medvedev in straight sets?",
    thumb: "/worm-app-3/bg/djokovic-medvedev.jpg",
    yesPercent: 39,
    social: { name: "Tanya", others: 33, outcome: "No" },
  },
  {
    id: "liquid-bcgame",
    category: "CS2",
    topic: "sports",
    question: "Will Team Liquid win against BC.Game?",
    thumb: "/worm-app-3/bg/liquid-bcgame.jpg",
    yesPercent: 57,
    social: { name: "Kai", others: 72, outcome: "Yes" },
  },
  {
    id: "fed-cut",
    category: "Politics",
    topic: "politics",
    question: "Will the Fed cut rates at the next meeting?",
    thumb: "/worm-app-3/bg/fed-rates.jpg",
    yesPercent: 52,
    social: { name: "Tanya", others: 134, outcome: "Yes" },
  },
  {
    id: "midterm-turnout",
    category: "Politics",
    topic: "politics",
    question: "Will midterm turnout top 50% of eligible voters?",
    thumb: "/worm-app-3/bg/ballot.jpg",
    yesPercent: 41,
    social: { name: "Leen", others: 88, outcome: "No" },
  },
  {
    id: "scotus-ai",
    category: "Politics",
    topic: "politics",
    question: "Will the Supreme Court take up an AI copyright case this term?",
    thumb: "/worm-app-3/bg/lady-justice.jpg",
    yesPercent: 58,
    social: { name: "Nass", others: 112, outcome: "Yes" },
  },
  {
    id: "shutdown-week",
    category: "Politics",
    topic: "politics",
    question: "Will a government shutdown last longer than a week?",
    thumb: "/worm-app-3/bg/dc-monument.jpg",
    yesPercent: 37,
    social: { name: "Foad", others: 76, outcome: "Yes" },
  },
  {
    id: "getafe-atletico",
    category: "La Liga",
    topic: "sports",
    question: "Will Atlético Madrid keep a clean sheet vs Getafe?",
    thumb: "/worm-app-3/bg/getafe-atletico.jpg",
    yesPercent: 46,
    social: { name: "Kai", others: 28, outcome: "Yes" },
  },
  {
    id: "apple-foldable",
    category: "Tech",
    topic: "tech",
    question: "Will Apple announce a foldable iPhone in 2027?",
    thumb: "/worm-app-3/logos/apple.png",
    yesPercent: 35,
    social: { name: "Foad", others: 99, outcome: "Yes" },
  },
  {
    id: "sol-300",
    category: "Crypto",
    topic: "crypto",
    question: "Will Solana reclaim $300 this quarter?",
    thumb: "/worm-app-3/logos/bitcoin.png",
    yesPercent: 29,
    social: { name: "Priya", others: 64, outcome: "No" },
  },
  {
    id: "oscars-best-picture",
    category: "Oscars",
    topic: "culture",
    question: "Will a non-English film win Best Picture this year?",
    thumb: "/worm-app-3/bg/assembly-hall.jpg",
    yesPercent: 24,
    social: { name: "Ari", others: 51, outcome: "Yes" },
  },
  {
    id: "oscars-2020-1917",
    category: "Oscars",
    topic: "culture",
    question: "Will 1917 win Best Picture at the 2020 Oscars?",
    thumb: "/worm-app-3/bg/assembly-hall.jpg",
    yesPercent: 0,
    resolvedOutcome: "No",
    context: [{
      id: "oscars-2020-1917-result",
      image: "/worm-app-3/bg/assembly-hall.jpg",
      source: "The Academy",
      headline: "Parasite wins Best Picture at the 92nd Academy Awards",
      time: "Feb 9, 2020",
      url: "https://www.oscars.org/oscars/ceremonies/2020",
    }],
  },
  {
    id: "met-gala-theme",
    category: "Met Gala",
    topic: "culture",
    question: "Will the next Met Gala theme leak more than 30 days early?",
    // Photo by SWinxy (CC BY 4.0), via Wikimedia Commons.
    // https://commons.wikimedia.org/wiki/File:Guests_at_the_2026_Met_Gala_302.jpg
    thumb: "/worm-app-3/bg/met-gala.jpg",
    imagePosition: "50% 0%",
    yesPercent: 42,
    social: { name: "Leen", others: 27, outcome: "Yes" },
  },
  {
    id: "taylor-swift-album",
    category: "Music",
    topic: "culture",
    question: "Will Taylor Swift release a new studio album in 2027?",
    // Eras Tour photo by Crackkkedactor, CC0, via Wikimedia Commons.
    thumb: "/worm-app-3/bg/taylor-swift.jpg",
    backdrop: "/worm-app-3/bg/taylor-swift.jpg",
    imagePosition: "50% 25%",
    yesPercent: 48,
    social: { name: "Maya", others: 103, outcome: "Yes" },
  },
  {
    id: "charli-xcx-album",
    category: "Music",
    topic: "culture",
    question: "Will Charli XCX release a new studio album in 2027?",
    // Photo by Erin Mc (CC BY 2.0): https://commons.wikimedia.org/wiki/File:Charli_XCX_2025.jpg
    // https://creativecommons.org/licenses/by/2.0/
    thumb: "/worm-app-3/bg/charli-xcx-brat-tour.jpg",
    backdrop: "/worm-app-3/bg/charli-xcx-brat-tour.jpg",
    yesPercent: 48,
  },
  {
    id: "spotify-global-1",
    category: "Music",
    topic: "culture",
    question: "Will a solo female artist hold Spotify’s Global #1 for 7+ days?",
    thumb: "/worm-app-3/bg/nba-3.jpg",
    yesPercent: 55,
    social: { name: "Priya", others: 82, outcome: "Yes" },
  },
  {
    id: "fortnite-collab",
    category: "Fortnite",
    topic: "culture",
    question: "Will Fortnite launch a new music-artist collab before April 2027?",
    thumb: "/worm-app-3/logos/gta-vi-cover.png",
    yesPercent: 68,
    social: { name: "Rex", others: 119, outcome: "Yes" },
  },
  {
    id: "coachella-headliner",
    category: "Coachella",
    topic: "culture",
    question: "Will Coachella announce all three weekend headliners before New Year’s?",
    thumb: "/worm-app-3/bg/soccer-2.jpg",
    yesPercent: 39,
    social: { name: "Chris", others: 36, outcome: "Yes" },
  },
  {
    id: "stranger-things-finale",
    category: "TV",
    topic: "culture",
    question: "Will Stranger Things’ final season top 50M views in its first week?",
    thumb: "/worm-app-3/bg/soccer-3.jpg",
    yesPercent: 71,
    social: { name: "Jordan", others: 204, outcome: "Yes" },
  },
];

export const MATCH_RESULT_MARKETS: Partial<Record<string, { draw: Market; away: Market }>> = Object.fromEntries(
  MARKETS.flatMap((market) => {
    const { match } = market;
    if (!match) return [];

    const shared = { category: market.category, topic: market.topic, parentMarketId: market.id };
    return [[market.id, {
      draw: {
        ...shared,
        id: `${market.id}-draw`,
        question: `Will ${match.home.name} and ${match.away.name} draw?`,
        thumb: market.thumb,
        yesPercent: match.drawPercent,
        affirmativeLabel: "Draw",
      },
      away: {
        ...shared,
        id: `${market.id}-away-win`,
        question: `Will ${match.away.name} beat ${match.home.name}?`,
        thumb: match.away.logo,
        yesPercent: 100 - market.yesPercent - match.drawPercent,
        affirmativeLabel: match.away.name,
      },
    }]];
  }),
);

export const EVENT_OUTCOME_MARKETS: Partial<Record<string, readonly Market[]>> = Object.fromEntries(
  MARKETS.flatMap((market) => {
    if (!market.alternatives?.length) return [];
    return [[market.id, [market, ...market.alternatives.map(({ id, label, percent, portrait }) => ({
      id: `${market.id}-${id}`,
      category: market.category,
      topic: market.topic,
      question: market.question,
      thumb: market.thumb,
      yesPercent: percent,
      affirmativeLabel: label,
      outcomePortrait: portrait,
      parentMarketId: market.id,
    }))]]];
  }),
);

export const POSITION_MARKETS = [
  ...MARKETS,
  ...Object.values(MATCH_RESULT_MARKETS).flatMap((result) => result ? [result.draw, result.away] : []),
  ...Object.values(EVENT_OUTCOME_MARKETS).flatMap((outcomes) => outcomes?.slice(1) ?? []),
];

export function marketOutcomeLabel(market: Market | undefined, outcome: "Yes" | "No") {
  return outcome === "Yes" ? market?.affirmativeLabel ?? market?.match?.home.name : undefined;
}
