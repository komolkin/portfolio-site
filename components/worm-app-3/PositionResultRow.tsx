import { hapticTap } from "@/lib/haptics";
import { MARKET_CARD_ACTION, MARKET_LIGHT_ACTION, MARKET_MEDIA_ACTION } from "./MarketCardPresentation";
import { MARKET_COLORS } from "./marketColors";
import ShareIcon from "./ShareIcon";

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export type PositionResultAmounts = { stake: number; payout: number };
type ResultShare = { marketTitle: string; notify: (message: string) => void };

export function CashOutResultRow({
  amounts,
  immersive = false,
  share,
}: {
  amounts: PositionResultAmounts;
  immersive?: boolean;
  share?: ResultShare;
}) {
  const { stake, payout } = amounts;

  async function shareResult() {
    if (!share) return;
    hapticTap();
    const text = `${share.marketTitle}\nCashed out: ${dollars.format(stake)} → ${dollars.format(payout)}`;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: "Worm cash-out result", text });
        return;
      }
      await navigator.clipboard.writeText(text);
      share.notify("Cash-out result copied");
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        share.notify("Couldn’t share cash-out result");
      }
    }
  }

  if (!share) {
    return (
      <div className={`rounded-[18px] px-4 py-3 ${immersive ? "bg-white/10 text-white backdrop-blur-md" : "bg-black/[0.05] text-black"}`}>
        <PositionResultRow label="Cashed out" amounts={amounts} immersive={immersive} />
      </div>
    );
  }

  return (
    <button
      type="button"
      aria-label={`Share cash-out result, ${dollars.format(stake)} to ${dollars.format(payout)}`}
      className={`${MARKET_CARD_ACTION} ${immersive ? MARKET_MEDIA_ACTION : MARKET_LIGHT_ACTION} w-full px-4 text-left`}
      onPointerDown={(event) => event.stopPropagation()}
      onClick={() => void shareResult()}
    >
      <PositionResultRow label="Cashed out" amounts={amounts} immersive={immersive} showShareIcon />
    </button>
  );
}

export default function PositionResultRow({
  label,
  amounts,
  immersive = false,
  showShareIcon = false,
}: {
  label: string;
  amounts: PositionResultAmounts;
  immersive?: boolean;
  showShareIcon?: boolean;
}) {
  const { stake, payout } = amounts;
  const resultColor = immersive || payout === stake
    ? undefined
    : payout > stake ? MARKET_COLORS.gain.text : MARKET_COLORS.loss.text;

  return (
    <span className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm font-semibold">
      <span>{label}</span>
      <span className="ml-auto flex items-center gap-3">
        <span className="whitespace-nowrap tabular-nums">
          {dollars.format(stake)}
          <span aria-hidden className={immersive ? "mx-1.5 text-white/65" : "mx-1.5 text-black/50"}>→</span>
          <span className="sr-only"> to </span>
          <span style={{ color: resultColor }}>{dollars.format(payout)}</span>
        </span>
        {showShareIcon && <ShareIcon className="size-[18px] shrink-0" />}
      </span>
    </span>
  );
}
