import Image from "next/image";
import { POSITION_MARKETS } from "./markets";

export type ProfileActivityEvent = { amount: number } & (
  | { kind: "deposit" }
  | { kind: "send"; wallet: string }
  | { kind: "open" | "close"; title: string; marketId?: string; image?: string; outcome?: string }
);

export type ProfileActivityEntry = ProfileActivityEvent & {
  id: number;
  at: number;
};

const activityLabels = {
  deposit: "Deposit",
  send: "Send",
  open: "Position opened",
  close: "Position closed",
} as const;

const activityIcons = {
  deposit: "M12 5v14M5 12h14",
  send: "M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5 21 3Z",
  open: "M5 17 17 5m-8 0h8v8",
  close: "m5 7 12 12m-8 0h8v-8",
} as const;

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  signDisplay: "exceptZero",
  minimumFractionDigits: 0,
});
const dateTime = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export default function ProfileActivity({ entries, onOpenMarket }: {
  entries: readonly ProfileActivityEntry[];
  onOpenMarket: (marketId: string) => void;
}) {
  return (
    <section aria-labelledby="profile-activity-title" className="mt-6">
      <h2 id="profile-activity-title" className="mb-3 text-lg font-semibold tracking-tight">Activity</h2>
      {entries.length === 0 ? (
        <p className="rounded-[20px] bg-white px-4 py-6 text-center text-sm text-black/55">No activity yet</p>
      ) : (
        <ol className="divide-y divide-black/[0.08] rounded-[20px] bg-white px-3.5">
          {entries.map((entry) => {
            const isPosition = entry.kind === "open" || entry.kind === "close";
            const marketId = isPosition
              ? entry.marketId ?? POSITION_MARKETS.find(({ question }) => question === entry.title)?.id
              : undefined;
            const Row = marketId ? "button" : "div";
            const amount = entry.kind === "send" || entry.kind === "open" ? -entry.amount : entry.amount;
            const date = new Date(entry.at);

            return (
              <li key={entry.id}>
                <Row
                  type={marketId ? "button" : undefined}
                  aria-haspopup={marketId ? "dialog" : undefined}
                  onClick={marketId ? () => onOpenMarket(marketId) : undefined}
                  className="flex w-full items-start gap-3 py-3.5 text-left"
                >
                  {isPosition && entry.image ? (
                    <Image src={entry.image} alt="" width={40} height={40} className="size-10 shrink-0 rounded-[10px] object-cover" />
                  ) : (
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-black/[0.06]">
                      <svg aria-hidden className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <path d={activityIcons[entry.kind]} />
                      </svg>
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <span className="text-sm font-semibold">{activityLabels[entry.kind]}</span>
                      <span className="shrink-0 text-sm font-semibold tabular-nums">{dollars.format(amount)}</span>
                    </span>
                    {isPosition && (
                      <span className="mt-0.5 flex items-baseline gap-1 text-[13px] leading-snug text-black/65">
                        <span className="min-w-0 truncate">{entry.title}</span>
                        {entry.outcome && <span className="shrink-0 whitespace-nowrap font-medium">· {entry.outcome}</span>}
                      </span>
                    )}
                    {entry.kind === "send" && (
                      <span className="mt-0.5 block text-[13px] text-black/65">
                        To <span title={entry.wallet} className="font-mono">{entry.wallet.slice(0, 6)}…{entry.wallet.slice(-4)}</span>
                      </span>
                    )}
                    <time dateTime={date.toISOString()} className="mt-0.5 block text-xs text-black/55">{dateTime.format(date)}</time>
                  </span>
                </Row>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
