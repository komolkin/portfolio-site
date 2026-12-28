export type Market = {
  title: string;
  icon: string;
  path: string;
  category: string;
  detail: string;
  time?: string;
  photo?: string;
  outcomes: [name: string, percent: number, color: string, icon?: string][];
  actions: string[];
};

export const republicanNominee: Market = {
  title: "Republican Presidential Nominee 2028",
  icon: "RepublicanPresidentialNominee2028",
  path: "/event/republican-presidential-nominee-2028",
  category: "Politics",
  detail: "$165K Vol.",
  outcomes: [
    ["J.D. Vance", 31, "#e9151e", "JDVance"],
    ["Marco Rubio", 23.2, "#3e7bfa", "MarcoRubio"],
  ],
  actions: ["69 more markets"],
};

// Snapshot shown in the Trending design. Each card links to its original market.
export const markets: Market[] = [
  {
    title: "NFL",
    icon: "NationalFootballLeague",
    path: "/event/nfl-hou-phi-2026-12-25",
    category: "Sports",
    detail: "$747.7K Vol.",
    time: "Dec 25 02:15 AM",
    photo: "football",
    outcomes: [
      ["Philadelphia Eagles", 24, "#008282", "PhiladelphiaEagles"],
      ["Houston Texans", 76, "#4260b0", "HoustonTexans"],
    ],
    actions: ["PHI", "HOU"],
  },
  {
    title: "Bitcoin Up or Down",
    icon: "BitcoinUpOrDown5M",
    path: "/updown/btc-5m",
    category: "Crypto",
    detail: "5m",
    outcomes: [],
    actions: ["Up  <1¢", "Down  >99¢"],
  },
  {
    title: "SpaceX Starship Flight Test 16?",
    icon: "SpaceXStarshipFlightTest16",
    path: "/event/spacex-starship-flight-test-16",
    category: "Tech",
    detail: "$78.7K Vol.",
    outcomes: [
      ["Chopsticks catch Starship?", 84, "#12a594"],
      ["Successful splash down?", 11, "#7a9a01"],
    ],
    actions: ["Chopsticks catch Starship?", "Successful splash down?"],
  },
  {
    title: "NBA",
    icon: "NationalBasketballAssociation",
    path: "/event/nba-dal-gsw-2026-12-22",
    category: "Sports",
    detail: "$133.6K Vol.",
    time: "Tomorrow, 04:30 AM",
    outcomes: [
      ["Golden State Warriors", 58, "#2060e0", "GoldenStateWarriors"],
      ["Dallas Mavericks", 42, "#2080c0", "DallasMavericks"],
    ],
    actions: ["GS", "DAL"],
  },
  {
    title: "LALIGA",
    icon: "SpanishLaliga",
    path: "/event/vallecano-vs-atletico-20261219131625858",
    category: "Soccer",
    detail: "",
    time: "Jan 2 02:00 PM",
    outcomes: [
      ["Rayo Vallecano", 21, "#cc5c8a", "RayoVallecano"],
      ["Atlético Madrid", 55, "#e5484d", "AtleticoMadrid"],
    ],
    actions: ["RAY", "Draw", "ATM"],
  },
  {
    title: "Nvidia’s Market Cap end of 2026?",
    icon: "NvidiasMarketCapEndOf2026",
    path: "/event/nvidias-market-cap-end-of-2026",
    category: "Finance",
    detail: "",
    outcomes: [
      ["<$4.00T", 96, "#e5484d"],
      ["$4.00-$4.50T", 4, "#3e7bfa"],
    ],
    actions: ["5 more markets"],
  },
  {
    title: "Boxing",
    icon: "Boxing",
    path: "/event/boxing-paul-doumbe-2026-12-24",
    category: "Sports",
    detail: "",
    time: "Dec 24 07:30 PM",
    outcomes: [
      ["Jake Paul", 70, "#000000", "JakePaul"],
      ["Cédric Doumbé", 31, "#002395", "CedricDoumbe"],
    ],
    actions: ["Paul", "Doumbé"],
  },
  republicanNominee,
  {
    title: "NHL",
    icon: "NationalHockeyLeague",
    path: "/event/new-jersey-vs-new-york-r-20261216023216963",
    category: "Sports",
    detail: "$57.4K Vol.",
    time: "Tomorrow, 01:00 AM",
    outcomes: [
      ["New York Rangers", 41, "#3e7bfa", "NewYorkRangers"],
      ["New Jersey Devils", 60, "#e30b2b", "NewJerseyDevils"],
    ],
    actions: ["NYR", "NJ"],
  },
  {
    title: "Cuban regime falls in 2026?",
    icon: "CubanRegimeFallsIn2026",
    path: "/event/cuban-regime-falls-in-2026",
    category: "Politics",
    detail: "$45K Vol.",
    outcomes: [
      ["December 31, 2027", 39, "#30a46c"],
      ["June 30, 2027", 28, "#3e7bfa"],
    ],
    actions: ["1 more market"],
  },
  {
    title: "NBA",
    icon: "NationalBasketballAssociation",
    path: "/event/nba-det-okc-2026-12-22",
    category: "Sports",
    detail: "$55K Vol.",
    time: "Tomorrow, 02:00 AM",
    photo: "basketball",
    outcomes: [
      ["Oklahoma City Thunder", 53, "#b88a00", "OklahomaCityThunder"],
      ["Detroit Pistons", 47, "#c8102e", "DetroitPistons"],
    ],
    actions: ["OKC", "DET"],
  },
  {
    title: "Next Prime Minister of Serbia?",
    icon: "NextPrimeMinisterOfSerbia",
    path: "/event/next-prime-minister-of-serbia-20260629223938642",
    category: "Politics",
    detail: "$577.7K Vol.",
    outcomes: [
      ["Dejan Šoškić", 88, "#e5484d", "DejanSoskic"],
      ["Jugoslav Gašić", 8, "#8e4ec6", "JugoslavGasic"],
    ],
    actions: ["28 more markets"],
  },
  {
    title: "Jensen Huang out as NVIDIA CEO again by...?",
    icon: "JensenHuangOutAsNvidiaCeoAgainBy",
    path: "/event/jensen-huang-out-as-nvidia-ceo-again-byptptpt",
    category: "Tech",
    detail: "$104.5K Vol.",
    outcomes: [
      ["December 31, 2027", 35, "#30a46c"],
      ["June 30, 2027", 21, "#e5701a"],
    ],
    actions: ["2 more markets"],
  },
  {
    title: "Which company has best AI model end of 2026?",
    icon: "WhichCompanyHasBestAiModelEndOf2026",
    path: "/event/which-company-has-best-ai-model-end-of-2026",
    category: "Tech",
    detail: "$113.9K Vol.",
    outcomes: [
      ["OpenAI", 73, "#30a46c", "OpenAi"],
      ["Anthropic", 23, "#3e7bfa", "Anthropic"],
    ],
    actions: ["13 more markets"],
  },
  {
    title: "Democratic Presidential Nominee 2028",
    icon: "DemocraticPresidentialNominee2028",
    path: "/event/democratic-presidential-nominee-2028",
    category: "Politics",
    detail: "$208.6K Vol.",
    outcomes: [
      ["Jon Ossoff", 23, "#003cba", "JonOssoff"],
      ["Gavin Newsom", 14, "#30a46c", "GavinNewsom"],
    ],
    actions: ["90 more markets"],
  },
  {
    title: "Fed Decision in January?",
    icon: "FedDecisionInJanuary",
    path: "/event/fed-decision-in-january-20260729233815502",
    category: "Finance",
    detail: "Monthly",
    outcomes: [
      ["25 bps increase", 84, "#30a46c"],
      ["No change", 15, "#3e7bfa"],
    ],
    actions: ["3 more markets"],
  },
  {
    title: "NCAAF",
    icon: "NcaaFootball",
    path: "/event/cfb-del-miaoh-2026-12-22",
    category: "Sports",
    detail: "$797.4K Vol.",
    time: "Today, 07:30 PM",
    outcomes: [
      ["Miami (OH) RedHawks", 37, "#c41230", "MiamiOhRedHawks"],
      ["Delaware Blue Hens", 64, "#5b6b8b", "DelawareBlueHens"],
    ],
    actions: ["M-OH", "DEL"],
  },
  {
    title: "What price will Bitcoin hit December 21-27?",
    icon: "WhatPriceWillBitcoinHitDecember2127",
    path: "/event/what-price-will-bitcoin-hit-december-21-27-2026",
    category: "Crypto",
    detail: "Weekly",
    outcomes: [
      ["↑ 46,000", 82, "#cc5c8a"],
      ["↓ 44,000", 72, "#0091d5"],
    ],
    actions: ["13 more markets"],
  },
  {
    title: "Next Claude Opus Model (5.6+): Text Arena Debut?",
    icon: "NextClaudeOpusModel56TextArenaDebut",
    path: "/event/next-claude-opus-model-5pt6-text-arena-debut-20260928",
    category: "Tech",
    detail: "",
    outcomes: [
      ["1500+", 88, "#e5484d"],
      ["1505+", 88, "#3e7bfa"],
    ],
    actions: ["9 more markets"],
  },
  {
    title: "Which AI companies default before 2028?",
    icon: "WhichAiCompaniesDefaultBefore2028",
    path: "/event/which-ai-companies-default-before-2028",
    category: "Finance",
    detail: "$502.3K Vol.",
    outcomes: [
      ["Nscale", 28, "#b88a00", "Nscale"],
      ["CoreWeave", 20, "#30a46c", "CoreWeave"],
    ],
    actions: ["35 more markets"],
  },
];
