export const marketTitle = "Taylor Swift pregnant by...?";
export const predictionStorageKey = "worm:swift:prediction";

export function saveSwiftPrediction(deadline: string, email: string) {
  localStorage.setItem(predictionStorageKey, JSON.stringify({ deadline, email }));
}

// Worm market snapshot from December 9, 2026. Each percentage is the Yes probability for that deadline.
export const deadlines = [
  { id: "2027-12-31", label: "December 31, 2027", odds: 88, photo: "taylor-swift-folklore-cutout.webp" },
  { id: "2027-06-30", label: "June 30, 2027", odds: 85, photo: "taylor-swift-eras-tour.webp" },
  { id: "2026-12-31", label: "December 31, 2026", odds: 40, photo: "taylor-swift-midnights.webp" },
];
