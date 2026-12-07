export const PROJECTS = [
  { id: "mcp", label: "MCP" },
  { id: "positions", label: "Positions" },
  { id: "expandable", label: "Expandable" },
  { id: "hot-topics", label: "Hot Topics" },
  { id: "smart-leverage", label: "Smart Leverage" },
  { id: "thinking", label: "Thinking" },
  { id: "ball", label: "Ball" },
  { id: "draw", label: "Draw" },
  { id: "position-1", label: "Position" },
  { id: "position-7", label: "Controller" },
  { id: "binary-compact", label: "Binary" },
  { id: "leverage-selector", label: "Categorical" },
  { id: "resolved-card", label: "Resolved" },
  { id: "ai-cam", label: "Selfie", hidden: true },
  { id: "buttony", label: "Buttony" },
  { id: "leverage", label: "Leverage" },
  { id: "spotlight", label: "Spotlight" },
  { id: "bubbly", label: "Bubbly" },
  { id: "live-preview", label: "Live Preview" },
  { id: "f1", label: "F1" },
  { id: "ai", label: "AI" },
] as const;

export type ProjectId = (typeof PROJECTS)[number]["id"];

export function isProjectListed(
  project: (typeof PROJECTS)[number],
): boolean {
  return !("hidden" in project && project.hidden);
}

// MCP now opens at /1. Keep /2 as an alias so existing numbered links stay valid.
const numberedProjectIds: readonly ProjectId[] = ["mcp", ...PROJECTS.map(({ id }) => id)];

export function projectIdFromIndex1(index1: number): ProjectId {
  return numberedProjectIds[index1 - 1];
}

export function projectPath(projectId: ProjectId): string {
  return `/${numberedProjectIds.indexOf(projectId) + 1}`;
}

/** Validates a single path segment like `"1"` or `"2"` (1-based, in range). */
export function parsePlaygroundPathSegment(segment: string): number | null {
  if (!/^\d+$/.test(segment)) return null;
  const n = parseInt(segment, 10);
  if (n < 1 || n > numberedProjectIds.length) return null;
  return n;
}

/** The homepage defaults to MCP at /1. */
export function playgroundIndexFromPathname(pathname: string): number {
  const m = pathname.match(/^\/(\d+)$/);
  if (m) {
    const n = parsePlaygroundPathSegment(m[1]);
    if (n !== null) return n;
  }
  return 1;
}

/** True for deep links like `/5` (not bare `/`). */
export function isPlaygroundDeepLink(pathname: string): boolean {
  const m = pathname.match(/^\/(\d+)$/);
  if (!m) return false;
  return parsePlaygroundPathSegment(m[1]) !== null;
}
