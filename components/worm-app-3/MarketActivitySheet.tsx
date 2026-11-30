"use client";

import Image from "next/image";
import { OutcomeSticker } from "./OutcomeSticker";
import { cashOutValue } from "./PositionFooter";
import { ProfileListSheet } from "./ProfileFollowSheet";
import type { Market } from "./markets";

const coventryPositions = [
  { name: "Tanya", avatar: "6", outcome: "Yes", stake: 15, entryPercent: 40 },
  { name: "Leen", avatar: "leen", outcome: "No", stake: 25, entryPercent: 52 },
  { name: "Maya", avatar: "2", outcome: "Yes", stake: 10, entryPercent: 48 },
  { name: "Sam", avatar: "3", outcome: "No", stake: 20, entryPercent: 50 },
  { name: "Priya", avatar: "4", outcome: "Yes", stake: 40, entryPercent: 42 },
  { name: "Jordan", avatar: "5", outcome: "No", stake: 12, entryPercent: 58 },
  { name: "Ari", outcome: "Yes", stake: 8, entryPercent: 39 },
  { name: "Kai", outcome: "No", stake: 30, entryPercent: 53 },
  { name: "Alex", outcome: "Yes", stake: 18, entryPercent: 46 },
  { name: "Morgan", outcome: "No", stake: 15, entryPercent: 54 },
] as const;

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 });

export default function MarketActivitySheet({ market, onClose }: { market: Market | null; onClose: () => void }) {
  return (
    <ProfileListSheet open={market !== null} title="Positions" onClose={onClose}>
      {market && (
        <>
          <p className="mx-auto mb-2 max-w-72 text-center text-sm text-black/55">{market.question}</p>
          <ul className="divide-y divide-black/[0.06]">
            {coventryPositions.map((position) => {
              const { name, outcome, stake } = position;
              const value = cashOutValue(position, outcome === "Yes" ? market.yesPercent : 100 - market.yesPercent);
              return (
                <li key={name} className="flex items-center gap-3 py-3">
                  {"avatar" in position ? (
                    <Image src={`/worm-app-3/stories/${position.avatar}.webp`} alt="" width={44} height={44} className="size-11 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-black/[0.06] text-sm font-semibold">{name[0]}</span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">@{name.toLowerCase()}</p>
                    <p className="text-xs tabular-nums text-black/55">{dollars.format(stake)} → {dollars.format(value)}</p>
                  </div>
                  <OutcomeSticker label={outcome} size="md" />
                </li>
              );
            })}
          </ul>
        </>
      )}
    </ProfileListSheet>
  );
}
