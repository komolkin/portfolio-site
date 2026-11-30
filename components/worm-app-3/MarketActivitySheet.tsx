"use client";

import Image from "next/image";
import { OutcomeSticker } from "./OutcomeSticker";
import { cashOutValue } from "./PositionFooter";
import { ProfileListSheet } from "./ProfileFollowSheet";
import type { Market } from "./markets";

type ActivityPosition = {
  name: string;
  avatar?: string;
  outcome: "Yes" | "No";
  stake: number;
  entryPercent: number;
};

export const marketActivity: Partial<Record<string, readonly ActivityPosition[]>> = {
  "coventry-ipswich": [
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
  ],
  "nvidia-ceo": [
    { name: "Tanya", avatar: "6", outcome: "No", stake: 20, entryPercent: 78 },
    { name: "Leen", avatar: "leen", outcome: "Yes", stake: 15, entryPercent: 23 },
    { name: "Maya", avatar: "2", outcome: "No", stake: 10, entryPercent: 80 },
    { name: "Sam", avatar: "3", outcome: "No", stake: 25, entryPercent: 75 },
    { name: "Priya", avatar: "4", outcome: "Yes", stake: 12, entryPercent: 16 },
    { name: "Jordan", avatar: "5", outcome: "No", stake: 40, entryPercent: 77 },
    { name: "Ari", outcome: "No", stake: 8, entryPercent: 84 },
    { name: "Kai", outcome: "No", stake: 30, entryPercent: 80 },
    { name: "Alex", outcome: "Yes", stake: 5, entryPercent: 24 },
    { name: "Morgan", outcome: "No", stake: 15, entryPercent: 83 },
    { name: "Riley", outcome: "No", stake: 12, entryPercent: 82 },
    { name: "Avery", outcome: "No", stake: 18, entryPercent: 78 },
    { name: "Jamie", outcome: "Yes", stake: 8, entryPercent: 19 },
    { name: "Drew", outcome: "No", stake: 22, entryPercent: 79 },
    { name: "Robin", outcome: "No", stake: 10, entryPercent: 85 },
    { name: "Ellis", outcome: "No", stake: 35, entryPercent: 76 },
    { name: "Blair", outcome: "No", stake: 15, entryPercent: 82 },
    { name: "Casey", outcome: "No", stake: 20, entryPercent: 81 },
    { name: "Cameron", outcome: "No", stake: 30, entryPercent: 74 },
    { name: "Taylor", outcome: "No", stake: 12, entryPercent: 84 },
    { name: "Reese", outcome: "No", stake: 6, entryPercent: 80 },
    { name: "Sky", outcome: "No", stake: 14, entryPercent: 77 },
  ],
};

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 });

export default function MarketActivitySheet({ market, onClose }: { market: Market | null; onClose: () => void }) {
  const positions = market ? marketActivity[market.id] : undefined;
  return (
    <ProfileListSheet open={Boolean(positions)} title="Positions" onClose={onClose}>
      {market && positions && (
        <>
          <p className="mx-auto mb-2 max-w-72 text-center text-sm text-black/55">{market.question}</p>
          <ul className="divide-y divide-black/[0.06]">
            {positions.map((position) => {
              const { name, outcome, stake } = position;
              const value = cashOutValue(position, outcome === "Yes" ? market.yesPercent : 100 - market.yesPercent);
              return (
                <li key={name} className="flex items-center gap-3 py-3">
                  {position.avatar ? (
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
