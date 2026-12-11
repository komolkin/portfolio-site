import { allo, caveat, instrumentSans } from "@/lib/fonts";

export const shareCardFonts = [
  { id: "allo", name: "Allo", family: allo.style.fontFamily },
  { id: "georgia", name: "Georgia", family: "Georgia, serif" },
  { id: "caveat", name: "Caveat", family: caveat.style.fontFamily },
  { id: "courier-new", name: "Courier New", family: '"Courier New", monospace' },
  { id: "instrument-sans", name: "Instrument Sans", family: instrumentSans.style.fontFamily },
] as const;

export type ShareCardFontId = (typeof shareCardFonts)[number]["id"];

const originalFontOrder: readonly ShareCardFontId[] = ["allo", "georgia", "caveat", "courier-new", "instrument-sans"];

export function resolveStoryFont(fontId?: ShareCardFontId, fontIndex?: number) {
  const id = fontId ?? originalFontOrder[fontIndex ?? 0];
  return shareCardFonts.find((font) => font.id === id) ?? shareCardFonts[0];
}
