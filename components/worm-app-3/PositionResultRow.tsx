import { MARKET_COLORS } from "./marketColors";

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function PositionResultRow({
  label,
  amounts,
  immersive = false,
}: {
  label: string;
  amounts: { stake: number; payout: number };
  immersive?: boolean;
}) {
  const { stake, payout } = amounts;
  const resultColor = immersive || payout === stake
    ? undefined
    : payout > stake ? MARKET_COLORS.gain.text : MARKET_COLORS.loss.text;

  return (
    <span className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm font-semibold">
      <span>{label}</span>
      <span className="ml-auto whitespace-nowrap tabular-nums">
        {dollars.format(stake)}
        <span aria-hidden className={immersive ? "mx-1.5 text-white/65" : "mx-1.5 text-black/50"}>→</span>
        <span className="sr-only"> to </span>
        <span style={{ color: resultColor }}>{dollars.format(payout)}</span>
      </span>
    </span>
  );
}
