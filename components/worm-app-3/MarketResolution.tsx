import { cashOutValue, type PlacedPosition } from "./PositionFooter";
import PositionResultRow from "./PositionResultRow";

export default function MarketResolution({
  outcome,
  position,
  immersive = false,
}: {
  outcome: PlacedPosition["outcome"];
  position?: PlacedPosition;
  immersive?: boolean;
}) {
  const won = position?.outcome === outcome;
  const payout = position && won ? cashOutValue(position, 100) : 0;
  const muted = immersive ? "text-white/70" : "text-black/60";

  return (
    <div className={`rounded-[18px] px-4 py-3.5 ${immersive ? "bg-white/10 text-white backdrop-blur-md" : "bg-black/[0.05] text-black"}`}>
      <div className="flex items-center justify-between gap-3">
        <p className={`text-sm font-medium ${muted}`}>Market resolved</p>
        <p className="text-base font-semibold">Outcome: {outcome}</p>
      </div>
      {position && (
        <div className={`mt-3 border-t pt-3 ${immersive ? "border-white/15" : "border-black/10"}`}>
          <PositionResultRow label={won ? "You won" : "You lost"} amounts={{ stake: position.stake, payout }} immersive={immersive} />
          <p className={`mt-1 text-[13px] ${muted}`}>
            You predicted {position.outcomeLabel ?? position.outcome}
          </p>
        </div>
      )}
    </div>
  );
}
