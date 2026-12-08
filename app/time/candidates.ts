export const candidates = [
  { id: "james", name: "James Talarico", odds: 28.6, portrait: "james-cutout.webp" },
  { id: "abdul", name: "Abdul El-Sayed", odds: 18, portrait: "abdul-illustrated.webp" },
  { id: "scott", name: "Scott Colom", odds: 18, portrait: "scott-illustrated.webp" },
  { id: "adam", name: "Adam Hamilton", odds: 15, portrait: "adam-illustrated.webp" },
  { id: "annie", name: "Annie Andrews", odds: 17, portrait: "annie-illustrated.webp" },
  { id: "mary", name: "Mary Peltola", odds: 14, portrait: "mary-cutout.webp" },
] as const;

export type CandidateId = (typeof candidates)[number]["id"];
