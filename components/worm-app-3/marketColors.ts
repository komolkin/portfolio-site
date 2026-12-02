function rgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
}

const gainAccent = "#00E013";
const lossAccent = "#FF3B5C";

export const MARKET_COLORS = {
  gain: { accent: gainAccent, rgb: rgb(gainAccent), text: "#008225", display: "#00A62C", onAccent: "#000" },
  loss: { accent: lossAccent, rgb: rgb(lossAccent), text: "#C21A40" },
} as const;

export function profitTextColor(profit: number) {
  return profit < 0 ? MARKET_COLORS.loss.text : MARKET_COLORS.gain.text;
}
