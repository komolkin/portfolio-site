"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./InviteSheet.module.css";

type Referral = { name: string; avatar?: string; gradient?: string } & (
  | { status: "Waiting"; daysLeft: number }
  | { status: "Traded" | "Expired" }
);

const referrals: Referral[] = [
  { name: "Mia A.", status: "Waiting", daysLeft: 4, gradient: "radial-gradient(at 20% 12%, #ffbf78, #c36afa 74%)" },
  { name: "Noah E.", status: "Waiting", daysLeft: 7, gradient: "radial-gradient(at 28% 22%, #9af4c1, #a5dbf1 36%, #ffc1e6 72%)" },
  { name: "Ava", status: "Waiting", daysLeft: 9, avatar: "2" },
  { name: "Eli M.", status: "Waiting", daysLeft: 9, gradient: "linear-gradient(35deg, #ffdb82 10%, #50eda7 48%, #b8f4ff)" },
  { name: "Zara G.", status: "Waiting", daysLeft: 10, gradient: "radial-gradient(at 35% 32%, #acc5f7, #cee3ef 40%, #ffc982 78%)" },
  { name: "Sam", status: "Traded", avatar: "5" },
  { name: "Kai", status: "Expired", avatar: "3" },
  { name: "Finn W.", status: "Traded", gradient: "linear-gradient(145deg, #ff9382, #b9a2c6 48%, #ffe1be)" },
  { name: "Mia C.", status: "Traded", avatar: "leen" },
  { name: "Theo Z.", status: "Traded", avatar: "4" },
  { name: "Rafa T.", status: "Traded", avatar: "6" },
];

export const predictionsPerInvite = 5;
export const invitedCount = referrals.filter(({ status }) => status === "Traded").length;
const filters = ["All", "Traded", "Waiting"] as const;

export default function InviteReferrals() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const visible = referrals.filter(({ status }) => filter === "All" || status === filter);

  return (
    <div className={styles.listView}>
      <div role="group" aria-label="Filter referrals" className="mb-1 flex shrink-0 justify-center gap-2">
        {filters.map((label) => (
          <button
            key={label}
            type="button"
            aria-pressed={filter === label}
            onClick={() => setFilter(label)}
            className="h-10 rounded-full bg-black/[0.06] px-4 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-black/40 focus-visible:ring-offset-2 aria-pressed:bg-black aria-pressed:text-white motion-safe:transition-colors"
          >
            {label}
          </button>
        ))}
      </div>
      <ul key={filter} data-sheet-no-drag aria-label="Referrals" className="min-h-0 flex-1 divide-y divide-black/[0.06] overflow-y-auto overscroll-contain">
        {visible.map((referral) => (
          <li key={referral.name} className="flex items-center gap-3 py-3">
            {referral.avatar ? (
              <Image src={`/worm-app-3/stories/${referral.avatar}.webp`} alt="" width={36} height={36} className="size-9 shrink-0 rounded-full object-cover" />
            ) : (
              <span aria-hidden className="size-9 shrink-0 rounded-full" style={{ background: referral.gradient }} />
            )}
            <span className="min-w-0 flex-1 truncate font-semibold">{referral.name}</span>
            {referral.status === "Traded" ? (
              <span className="text-sm font-semibold text-green-700">+{predictionsPerInvite} predictions</span>
            ) : (
              <span className="text-sm font-medium text-black/50">
                {referral.status === "Waiting" ? `${referral.daysLeft} days left` : "Expired"}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
