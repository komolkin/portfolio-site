export type Contender = readonly [name: string, chance: number, film?: string, image?: string];

export const picture: Contender[] = [
  ["The Odyssey", 46, undefined, "the-odyssey"],
  ["You Can See Everything", 34, undefined, "you-can-see-everything"],
  ["La Bola Negra", 11, undefined, "the-black-ball"],
  ["Dune: Part Three", 4, undefined, "dune-part-three"],
  ["The Invite", 3, undefined, "the-invite"],
  ["Wild Horse Nine", 2, undefined, "wild-horse-nine"],
  ["Digger", 1, undefined, "digger"],
  ["Project Hail Mary", 1, undefined, "project-hail-mary"],
];

export const dates = [
  ["Shortlists", "Dec 15, 2026"],
  ["Nominations voting", "Jan 11 – 15, 2027"],
  ["Nominations", "Jan 21, 2027"],
  ["Nominees luncheon", "Feb 16, 2027"],
  ["Final voting", "Feb 25 – Mar 4, 2027"],
  ["The 99th Oscars", "Mar 14, 2027"],
];

type Category = {
  title: string;
  slug: string;
  winId: string;
  nominationId: string;
  count: number;
  winners: Contender[];
  nominees: Contender[];
};

const [odyssey, everything, blackBall, dune, invite, wildHorse, digger, hailMary] =
  picture.map(([name]) => name);

export const categories: Category[] = [
  {
    title: "Best Picture", slug: "best-picture", winId: "20260727173620857",
    nominationId: "20261123031236686", count: 10, winners: picture,
    nominees: [[odyssey, 98], [wildHorse, 97], [invite, 96], [hailMary, 96], [blackBall, 95],
      [everything, 93], ["I Play Rocky", 88], ["Possible Love", 83], ["All of a Sudden", 49],
      [dune, 48], ["Elsinore", 42], ["The Debut", 34]],
  },
  {
    title: "Best Director", slug: "best-director", winId: "20260727173335231",
    nominationId: "20261013180153422", count: 29,
    winners: [["Christopher Nolan", 63, odyssey], ["Nathan Fielder & Lance Oppenheim", 23, everything],
      ["Lance Oppenheim", 10, everything], ["Javier Calvo and Javier Ambrossi", 7, blackBall]],
    nominees: [["Christopher Nolan", 98, odyssey], ["Javier Calvo", 91, blackBall],
      ["Javier Ambrossi", 88, blackBall], ["Olivia Wilde", 82, invite], ["Nathan Fielder", 80, everything],
      ["Martin McDonagh", 47, wildHorse], ["Lee Chang-dong", 31]],
  },
  {
    title: "Best Actor", slug: "best-actor", winId: "20260727174302919",
    nominationId: "20261123031220267", count: 31,
    winners: [["John Malkovich", 50, wildHorse], ["Andrew Scott", 27, "Pressure"],
      ["Matt Damon", 10, odyssey], ["Anthony Ippolito", 6, "I Play Rocky"]],
    nominees: [["John Malkovich", 95, wildHorse], ["Matt Damon", 92, odyssey], ["Andrew Scott", 92, "Pressure"],
      ["Anthony Ippolito", 78, "I Play Rocky"], ["John Turturro", 56, "The Only Living Pickpocket in New York"],
      ["Ryan Gosling", 40, hailMary], ["Tom Cruise", 26, digger]],
  },
  {
    title: "Best Actress", slug: "best-actress", winId: "20260727174350980",
    nominationId: "20261013180153422", count: 28,
    winners: [["Julianne Moore", 83, "The Debut"], ["Inde Navarrette", 11, "Obsession"],
      ["Jeon Do-yeon", 6, "Possible Love"], ["Olivia Wilde", 3, invite]],
    nominees: [["Julianne Moore", 98, "The Debut"], ["Olivia Wilde", 91, invite],
      ["Jeon Do-yeon", 87, "Possible Love"], ["Inde Navarrette", 86, "Obsession"],
      ["Sandra Hüller", 80, "Rose"], ["Virginie Efira", 25, "All of a Sudden"], ["Emily Blunt", 19, "Disclosure Day"]],
  },
  {
    title: "Best Supporting Actor", slug: "best-supporting-actor", winId: "1754500000000",
    nominationId: "20261013180153422", count: 28,
    winners: [["Andrew Garfield", 35, "Artificial"], ["Paul Giamatti", 28, "The Statement"],
      ["John Leguizamo", 17, odyssey], ["Guitarricadelafuente", 14, blackBall]],
    nominees: [["Paul Giamatti", 93, "The Statement"], ["John Leguizamo", 91, odyssey],
      ["Sam Rockwell", 86, "Good Luck, Have Fun, Don't Die"], ["Andrew Garfield", 84, "Artificial"],
      ["Guitarricadelafuente", 73, blackBall], ["Edward Norton", 44, invite], ["Robert Pattinson", 20, dune]],
  },
  {
    title: "Best Supporting Actress", slug: "best-supporting-actress", winId: "1754500000000",
    nominationId: "20261013180153422", count: 19,
    winners: [["Amanda Seyfried", 40, everything], ["Anne Hathaway", 30, odyssey],
      ["Samantha Morton", 16, odyssey], ["Penélope Cruz", 13, invite]],
    nominees: [["Penélope Cruz", 93, invite], ["Anne Hathaway", 92, odyssey], ["Samantha Morton", 88, odyssey],
      ["Amanda Seyfried", 83, everything], ["Tao Okamoto", 73, "All of a Sudden"],
      ["Sophie Okonedo", 40], ["Kate O'Flynn", 12, "Tender Loving Care"]],
  },
];

export function marketUrl(slug: string, id: string, kind = "winner") {
  return `https://www.worm.wtf/event/oscars-2027-${slug}-${kind}-${id}`;
}

export const craft: [title: string, contender: string, chance: number, id?: string][] = [
  ["Original Screenplay", wildHorse, 71],
  ["Adapted Screenplay", blackBall, 48],
  ["International Feature Film", blackBall, 75],
  ["Animated Feature Film", "Wildwood", 82],
  ["Documentary Feature Film", everything, 66],
  ["Cinematography", odyssey, 58],
  ["Film Editing", everything, 58, "20261013180153422"],
  ["Original Score", odyssey, 71],
  ["Original Song", "The Better Part of Bravery", 4, "20261202213114516"],
  ["Production Design", odyssey, 71, "20261013180153422"],
  ["Costume Design", odyssey, 70, "20261013180153422"],
  ["Makeup and Hairstyling", odyssey, 37],
  ["Sound", dune, 46, "20261013180153422"],
  ["Visual Effects", dune, 68],
  ["Casting", odyssey, 43],
  ["Animated Short Film", "Dog Alone", 17, "20261013180153422"],
  ["Documentary Short Film", "The Baddest Speechwriter of All", 28, "20261013180153422"],
  ["Live Action Short Film", "Agapito", 13, "20261013180153422"],
];

export const awardNames = ["Picture", "Director", "Actor", "Actress", "Supporting Actor",
  "Supporting Actress", "Original Screenplay", "Adapted Screenplay"];

export type HistoryRow = [winner: string, chance: number, favorite?: string];
export const history: Record<number, HistoryRow[]> = {
  2026: [["One Battle After Another", 78], ["Paul Thomas Anderson", 92], ["Michael B. Jordan", 58],
    ["Jessie Buckley", 96], ["Sean Penn", 76], ["Amy Madigan", 55], ["Sinners", 96], ["One Battle After Another", 96]],
  2025: [["Anora", 66], ["Sean Baker", 68], ["Adrien Brody", 68], ["Mikey Madison", 63, "Demi Moore"],
    ["Kieran Culkin", 91], ["Zoe Saldaña", 91], ["Anora", 64], ["Conclave", 90]],
  2024: [["Oppenheimer", 96], ["Christopher Nolan", 99], ["Cillian Murphy", 93], ["Emma Stone", 66, "Lily Gladstone"],
    ["Robert Downey Jr.", 96], ["Da'Vine Joy Randolph", 98], ["Anatomy of a Fall", 73], ["American Fiction", 63]],
  2023: [["Everything Everywhere All at Once", 89], ["Daniel Kwan and Daniel Scheinert", 89], ["Brendan Fraser", 54],
    ["Michelle Yeoh", 68], ["Ke Huy Quan", 98], ["Jamie Lee Curtis", 39],
    ["Everything Everywhere All at Once", 61], ["Women Talking", 57]],
  2022: [["CODA", 54], ["Jane Campion", 92], ["Will Smith", 86], ["Jessica Chastain", 57], ["Troy Kotsur", 85],
    ["Ariana DeBose", 92], ["Belfast", 41, "Licorice Pizza"], ["CODA", 54]],
};

export const trend = [
  { title: odyssey, chance: 46, color: "#E0C27A", points: "0,83 15,79 30,79 45,79 61,100 76,96 91,85 106,79 121,79 136,60 152,56 167,58 182,58 197,60 212,58 227,58 242,54 258,54 273,58 288,62 303,75 318,85 333,79 348,79 364,62 379,62 394,71 409,92 424,81 439,81 455,79 470,92 485,85 500,81 515,81 530,75 557,71 572,66 591,66 614,81 629,85 652,104 682,83 720,52 735,50 750,43 765,45 780,37 795,50 811,66 826,66 841,71 856,58 871,66 909,66 924,66 939,64 955,96 970,90 985,92 1000,96" },
  { title: everything, chance: 34, color: "#6E8EF7", points: "523,283 557,279 572,281 591,265 614,222 629,211 659,161 689,200 720,204 739,218 758,206 777,214 792,215 807,200 822,191 837,193 852,195 867,195 883,195 917,187 932,187 947,151 962,129 977,150 992,142 1000,143" },
  { title: blackBall, chance: 11, color: "#B18CF2", points: "212,261 227,242 242,248 258,244 273,237 288,239 303,239 318,239 333,239 348,239 364,242 379,191 394,197 409,151 424,155 439,176 455,193 470,161 485,166 500,168 515,166 530,170 545,166 561,168 576,176 591,176 606,210 621,210 640,210 663,229 678,229 697,237 712,237 727,235 742,223 758,235 773,233 788,235 803,235 818,246 833,246 848,248 864,244 879,244 898,237 913,250 936,254 955,256 970,248 985,261 1000,244" },
];
