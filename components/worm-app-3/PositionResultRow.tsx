import { hapticTap } from "@/lib/haptics";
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
  return (
    <div className={`rounded-[18px] pl-4 ${share ? "pr-1" : "py-3 pr-4"} ${immersive ? "bg-white/10 text-white backdrop-blur-md" : "bg-black/[0.05] text-black"}`}>
      <PositionResultRow label="Cashed out" amounts={amounts} immersive={immersive} share={share} />
    </div>
  );
}

export default function PositionResultRow({
  label,
  amounts,
  immersive = false,
  share,
}: {
  label: string;
  amounts: PositionResultAmounts;
  immersive?: boolean;
  share?: ResultShare;
}) {
  const { stake, payout } = amounts;
  const resultColor = immersive || payout === stake
    ? undefined
    : payout > stake ? MARKET_COLORS.gain.text : MARKET_COLORS.loss.text;

  async function shareResult() {
    if (!share) return;
    hapticTap();
    const text = `${share.marketTitle}\n${label}: ${dollars.format(stake)} → ${dollars.format(payout)}`;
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

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm font-semibold">
      <span>{label}</span>
      <span className="ml-auto flex items-center gap-1">
        <span className="whitespace-nowrap tabular-nums">
          {dollars.format(stake)}
          <span aria-hidden className={immersive ? "mx-1.5 text-white/65" : "mx-1.5 text-black/50"}>→</span>
          <span className="sr-only"> to </span>
          <span style={{ color: resultColor }}>{dollars.format(payout)}</span>
        </span>
        {share && (
          <button
            type="button"
            aria-label="Share cash-out result"
            className="grid size-11 shrink-0 place-items-center rounded-full motion-safe:transition-transform motion-safe:active:scale-90"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => void shareResult()}
          >
            <ShareIcon className="size-[18px]" />
          </button>
        )}
      </span>
    </div>
  );
}
