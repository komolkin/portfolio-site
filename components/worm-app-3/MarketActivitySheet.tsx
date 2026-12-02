"use client";

import Image from "next/image";
import { OutcomeSticker, outcomeStickerStyleForSeed } from "./OutcomeSticker";
import { cashOutValue } from "./PositionFooter";
import { ProfileListSheet } from "./ProfileFollowSheet";
import { getMarketActivityPositions, predictionDollars } from "./marketActivity";
import type { Market } from "./markets";

const podium = [
  "bg-[#FFE6A5] text-[#62410D]",
  "bg-[#DFE5ED] text-[#38485C]",
  "bg-[#F4DFCE] text-[#713D23]",
] as const;

export default function MarketActivitySheet({ market, onClose, onOpenProfile }: {
  market: Market | null;
  onClose: () => void;
  onOpenProfile: (name: string) => void;
}) {
  return (
    <ProfileListSheet open={Boolean(market?.social)} title="Top predictors" onClose={onClose} fadeOnScroll swipeToDismiss>
      {market && (
        <>
          <p className="mx-auto mb-2 max-w-72 text-center text-sm text-black/55">{market.question}</p>
          <RankedMarketPositions market={market} onOpenProfile={onOpenProfile} />
        </>
      )}
    </ProfileListSheet>
  );
}

export function RankedMarketPositions({ market, onOpenProfile }: {
  market: Market;
  onOpenProfile: (name: string) => void;
}) {
  const positions = getMarketActivityPositions(market)
    .map((position) => ({
      ...position,
      value: cashOutValue(position, position.outcome === "Yes" ? market.yesPercent : 100 - market.yesPercent),
    }))
    .sort((a, b) => b.value - a.value);

  if (positions.length === 0) {
    return <p className="py-4 text-center text-sm text-black/55">No predictions yet</p>;
  }

  return (
    <ol role="list" aria-label="Positions ranked by current value" className="space-y-1">
      {positions.map(({ name, avatar, outcome, stake, value }, index) => {
        const highlight = podium[index];
        return (
          <li key={name} className="border-b border-black/[0.06] last:border-0">
            <button
              type="button"
              aria-label={`View ${name}’s public profile, rank ${index + 1}, ${outcome}, ${predictionDollars.format(stake)} to ${predictionDollars.format(value)}`}
              aria-haspopup="dialog"
              onClick={(event) => {
                event.currentTarget.focus({ preventScroll: true });
                onOpenProfile(name);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-3 text-left transition-colors active:bg-black/[0.06]"
            >
              <span className={`grid size-7 shrink-0 place-items-center tabular-nums ${highlight ? `rounded-full text-sm font-bold ${highlight}` : "text-xs font-semibold text-black/55"}`}>
                <span className="sr-only">Rank </span>{index + 1}
              </span>
              {avatar ? (
                <Image src={`/worm-app-3/stories/${avatar}.webp`} alt="" width={44} height={44} className="size-11 shrink-0 rounded-full object-cover" />
              ) : (
                <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-black/[0.06] text-sm font-semibold">{name[0]}</span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{name.toLowerCase()}</span>
                <span className="block text-xs tabular-nums text-black/55">{predictionDollars.format(stake)} → {predictionDollars.format(value)}</span>
              </span>
              <OutcomeSticker label={outcome} size="md" stickerStyle={outcomeStickerStyleForSeed(outcome, `${market.id}:${name}`)} />
            </button>
          </li>
        );
      })}
    </ol>
  );
}
