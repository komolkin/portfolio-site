export const SHEET_ENTER_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 36,
  mass: 0.9,
} as const;

export const SHEET_BACKDROP_ENTER_SECONDS = 0.28;
export const SHEET_BACKDROP_CLASS = "bg-black/25";
export const SHEET_EXIT_MS = 320;
export const SHEET_EXIT_EASE = [0.32, 0.72, 0, 1] as const;
export const SHEET_EXIT_CSS_EASE = `cubic-bezier(${SHEET_EXIT_EASE.join(", ")})`;
export const SHEET_EXIT_TRANSITION = { duration: SHEET_EXIT_MS / 1000, ease: SHEET_EXIT_EASE };
export const SHEET_INSTANT_TRANSITION = { duration: 0 };
