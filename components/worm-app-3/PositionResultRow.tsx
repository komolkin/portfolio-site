import { MARKET_COLORS } from "./marketColors";

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export type PositionResultAmounts = { stake: number; payout: number };

export default function PositionResultRow({
  label,
  amounts,
  immersive = false,
}: {
  label: string;
  amounts: PositionResultAmounts;
  immersive?: boolean;
}) {
  const { stake, payout } = amounts;
  const resultColor = immersive || payout === stake
    ? undefined
    : payout > stake ? MARKET_COLORS.gain.text : MARKET_COLORS.loss.text;

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm font-semibold">
      <span>{label}</span>
      <span className="whitespace-nowrap tabular-nums">
        {dollars.format(stake)}
        <span aria-hidden className={immersive ? "mx-1.5 text-white/65" : "mx-1.5 text-black/50"}>→</span>
        <span className="sr-only"> to </span>
        <span style={{ color: resultColor }}>{dollars.format(payout)}</span>
      </span>
    </div>
  );
}
