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

type Category = {
  title: string;
  slug: string;
  winId: string;
  nominationId: string;
  winners: Contender[];
  nominees: Contender[];
};

const [odyssey, everything, blackBall, dune, invite, wildHorse, digger, hailMary] =
  picture.map(([name]) => name);

export const categories: Category[] = [
  {
    title: "Best Picture", slug: "best-picture", winId: "20260727173620857",
    nominationId: "20261123031236686", winners: picture,
    nominees: [[odyssey, 98], [wildHorse, 97], [invite, 96], [hailMary, 96], [blackBall, 95],
      [everything, 93], ["I Play Rocky", 88], ["Possible Love", 83], ["All of a Sudden", 49],
      [dune, 48], ["Elsinore", 42], ["The Debut", 34]],
  },
  {
    title: "Best Director", slug: "best-director", winId: "20260727173335231",
    nominationId: "20261013180153422",
    winners: [["Christopher Nolan", 63, odyssey], ["Nathan Fielder & Lance Oppenheim", 23, everything],
      ["Lance Oppenheim", 10, everything], ["Javier Calvo and Javier Ambrossi", 7, blackBall]],
    nominees: [["Christopher Nolan", 98, odyssey], ["Javier Calvo", 91, blackBall],
      ["Javier Ambrossi", 88, blackBall], ["Olivia Wilde", 82, invite], ["Nathan Fielder", 80, everything],
      ["Martin McDonagh", 47, wildHorse], ["Lee Chang-dong", 31]],
  },
  {
    title: "Best Actor", slug: "best-actor", winId: "20260727174302919",
    nominationId: "20261123031220267",
    winners: [["John Malkovich", 50, wildHorse], ["Andrew Scott", 27, "Pressure"],
      ["Matt Damon", 10, odyssey], ["Anthony Ippolito", 6, "I Play Rocky"]],
    nominees: [["John Malkovich", 95, wildHorse], ["Matt Damon", 92, odyssey], ["Andrew Scott", 92, "Pressure"],
      ["Anthony Ippolito", 78, "I Play Rocky"], ["John Turturro", 56, "The Only Living Pickpocket in New York"],
      ["Ryan Gosling", 40, hailMary], ["Tom Cruise", 26, digger]],
  },
  {
    title: "Best Actress", slug: "best-actress", winId: "20260727174350980",
    nominationId: "20261013180153422",
    winners: [["Julianne Moore", 83, "The Debut"], ["Inde Navarrette", 11, "Obsession"],
      ["Jeon Do-yeon", 6, "Possible Love"], ["Olivia Wilde", 3, invite]],
    nominees: [["Julianne Moore", 98, "The Debut"], ["Olivia Wilde", 91, invite],
      ["Jeon Do-yeon", 87, "Possible Love"], ["Inde Navarrette", 86, "Obsession"],
      ["Sandra Hüller", 80, "Rose"], ["Virginie Efira", 25, "All of a Sudden"], ["Emily Blunt", 19, "Disclosure Day"]],
  },
  {
    title: "Best Supporting Actor", slug: "best-supporting-actor", winId: "1754500000000",
    nominationId: "20261013180153422",
    winners: [["Andrew Garfield", 35, "Artificial"], ["Paul Giamatti", 28, "The Statement"],
      ["John Leguizamo", 17, odyssey], ["Guitarricadelafuente", 14, blackBall]],
    nominees: [["Paul Giamatti", 93, "The Statement"], ["John Leguizamo", 91, odyssey],
      ["Sam Rockwell", 86, "Good Luck, Have Fun, Don't Die"], ["Andrew Garfield", 84, "Artificial"],
      ["Guitarricadelafuente", 73, blackBall], ["Edward Norton", 44, invite], ["Robert Pattinson", 20, dune]],
  },
  {
    title: "Best Supporting Actress", slug: "best-supporting-actress", winId: "1754500000000",
    nominationId: "20261013180153422",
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
