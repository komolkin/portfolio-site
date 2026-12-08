export const BROWSE_CATEGORIES = {
  finance: "Finance",
  soccer: "Soccer",
  tennis: "Tennis",
  basketball: "Basketball",
  politics: "Politics",
  weather: "Weather",
  culture: "Culture",
  esports: "Esports",
} as const;

export type BrowseCategory = keyof typeof BROWSE_CATEGORIES;

export function categoryIcon(category: BrowseCategory) {
  if (category === "soccer") return "/worm-app-3/categories/browse-sports.webp";
  if (category === "tennis" || category === "basketball") return `/worm-app-3/categories/sports/${category}.webp`;
  // AI-restyled from Luca Fazzolari's Wikimedia Commons portrait, CC BY-SA 4.0.
  if (category === "culture") return "/worm-app-3/categories/browse-culture-elordi-cutout.webp";
  if (category === "weather") return "/worm-app-3/categories/browse-weather-sunshower.webp";
  if (category === "politics") return "/worm-app-3/categories/browse-politics-trump.png";
  return `/worm-app-3/categories/browse-${category}.webp`;
}

export const BROWSE_CATEGORY_ARTWORK = (Object.keys(BROWSE_CATEGORIES) as BrowseCategory[]).map(categoryIcon);
