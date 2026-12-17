import type { AwardsMarket } from "../oscars/AwardsPage";

export const markets = [
  {
    title: "Best Picture",
    event: "critics-choice-awards-2027-best-picture-winner",
    contenders: [
      ["You Can See Everything", "71%", "/critics-choice-awards/critics_you-can-see-everything.jpg"],
      ["The Odyssey", "27%", "/critics-choice-awards/critics_the-odyssey.jpg"],
      ["La Bola Negra", "3%", "/critics-choice-awards/critics_la-bola-negra.jpg"],
      ["Possible Love", "1%", "/critics-choice-awards/critics_possible-love.png"],
    ],
  },
  {
    title: "Best Director",
    event: "critics-choice-awards-2027-best-director-winner",
    people: true,
    contenders: [
      ["Christopher Nolan", "80%", "/critics-choice-awards/margin_will-christopher-nolan-win-best-director-at-the-32nd-critics.jpg"],
      ["Nathan Fielder or Lance Oppenheim", "10%", "/critics-choice-awards/margin_will-nathan-fielder-or-lance-oppenheim-win-best-director-at-.jpg"],
      ["Javier Calvo or Javier Ambrossi", "9%", "/critics-choice-awards/margin_will-javier-calvo-or-javier-ambrossi-win-best-director-at-th.jpg"],
      ["Denis Villeneuve", "2%", "/critics-choice-awards/margin_will-denis-villeneuve-win-best-director-at-the-32nd-critics-.jpg"],
    ],
  },
  {
    title: "Best Actor",
    event: "critics-choice-awards-2027-best-actor-winner",
    people: true,
    contenders: [
      ["John Malkovich", "63%", "/critics-choice-awards/margin_will-john-malkovich-win-best-actor-at-the-32nd-critics-choic.jpg"],
      ["Andrew Scott", "20%", "/critics-choice-awards/margin_will-andrew-scott-win-best-actor-at-the-32nd-critics-choice-.jpg"],
      ["John Turturro", "4%", "/critics-choice-awards/margin_will-john-turturro-win-best-actor-at-the-32nd-critics-choice.jpg"],
      ["Anthony Ippolito", "3%", "/critics-choice-awards/margin_will-anthony-ippolito-win-best-actor-at-the-32nd-critics-cho.jpg"],
    ],
  },
  {
    title: "Best Actress",
    event: "critics-choice-awards-2027-best-actress-winner",
    people: true,
    contenders: [
      ["Julianne Moore", "78%", "/critics-choice-awards/margin_will-julianne-moore-win-best-actress-at-the-32nd-critics-cho.jpg"],
      ["Jeon Do-yeon", "14%", "/critics-choice-awards/margin_will-jeon-do-yeon-win-best-actress-at-the-32nd-critics-choic.jpg"],
      ["Sandra Hüller", "6%", "/critics-choice-awards/margin_will-sandra-huller-win-best-actress-at-the-32nd-critics-choi.jpg"],
      ["Inde Navarrette", "6%", "/critics-choice-awards/margin_will-inde-navarrette-win-best-actress-at-the-32nd-critics-ch.jpg"],
    ],
  },
  {
    title: "Best Supporting Actor",
    event: "critics-choice-awards-2027-best-supporting-actor-winner",
    people: true,
    contenders: [
      ["Andrew Garfield", "36%", "/critics-choice-awards/margin_will-andrew-garfield-win-best-supporting-actor-at-the-32nd-c.jpg"],
      ["Paul Giamatti", "33%", "/critics-choice-awards/margin_will-paul-giamatti-win-best-supporting-actor-at-the-32nd-cri.jpg"],
      ["Sam Rockwell", "18%", "/critics-choice-awards/margin_will-sam-rockwell-win-best-supporting-actor-at-the-32nd-crit.jpg"],
      ["John Leguizamo", "14%", "/critics-choice-awards/margin_will-john-leguizamo-win-best-supporting-actor-at-the-32nd-cr.jpg"],
    ],
  },
  {
    title: "Best Supporting Actress",
    event: "critics-choice-awards-2027-best-supporting-actress-winner",
    people: true,
    contenders: [
      ["Amanda Seyfried", "56%", "/critics-choice-awards/margin_will-amanda-seyfried-win-best-supporting-actress-at-the-32nd.jpg"],
      ["Anne Hathaway", "17%", "/critics-choice-awards/margin_will-anne-hathaway-win-best-supporting-actress-at-the-32nd-c.jpg"],
      ["Samantha Morton", "11%", "/critics-choice-awards/margin_will-samantha-morton-win-best-supporting-actress-at-the-32nd.jpg"],
      ["Penélope Cruz", "10%", "/critics-choice-awards/margin_will-penelope-cruz-win-best-supporting-actress-at-the-32nd-c.jpg"],
    ],
  },
] satisfies AwardsMarket[];
