"use client";

import { useState } from "react";
import { TextMorph } from "torph/react";
import { cashOutValue, type PlacedPosition } from "./PositionFooter";
import { ProfileListSheet } from "./ProfileFollowSheet";
import styles from "./CashOutSheet.module.css";

const presets = [25, 50, 75, 100] as const;
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export type CashOutQuote = {
  position: PlacedPosition;
  currentPercent: number;
  title: string;
};

export function cashOutAmounts({ position, currentPercent }: CashOutQuote, percent: number) {
  const stakeCents = Math.round(position.stake * 100);
  const soldCents = Math.round(stakeCents * percent / 100);
  const remainingCents = stakeCents - soldCents;
  const payoutCents = Math.round(cashOutValue(position, currentPercent) * soldCents / stakeCents * 100);
  return {
    soldStake: soldCents / 100,
    remainingStake: remainingCents / 100,
    payout: payoutCents / 100,
    valid: soldCents > 0 && (percent === 100 || (remainingCents > 0 && payoutCents > 0)),
  };
}

function CashOutAmount({ quote, onConfirm }: {
  quote: CashOutQuote;
  onConfirm: (percent: number) => boolean;
}) {
  const [percent, setPercent] = useState(100);
  const [quoteExpired, setQuoteExpired] = useState(false);
  const { payout, valid } = cashOutAmounts(quote, percent);
  const payoutLabel = dollars.format(payout);

  return (
    <form className="space-y-5 pb-1 pt-2" onSubmit={(event) => {
      event.preventDefault();
      if (valid && !quoteExpired && !onConfirm(percent)) setQuoteExpired(true);
    }}>
      <div className="text-center">
        <p className="text-sm font-medium leading-snug text-black/60">{quote.title}</p>
        <p className="mt-3 text-[44px] font-semibold leading-none tracking-tight tabular-nums">
          <TextMorph as="span" numbers duration={240}>{payoutLabel}</TextMorph>
        </p>
        <p className="mt-1.5 text-sm text-black/55">You receive</p>
      </div>
      <div>
        <label className="block">
          <span className="flex items-center justify-between text-sm font-semibold">
            Amount to cash out
            <TextMorph as="span" numbers duration={200} className="tabular-nums">{`${percent}%`}</TextMorph>
          </span>
          <span className="relative block h-10">
            <input
              type="range"
              min={1}
              max={100}
              value={percent}
              aria-label="Amount to cash out"
              aria-valuetext={`${percent} percent`}
              onChange={(event) => setPercent(event.currentTarget.valueAsNumber)}
              className={`${styles.range} peer absolute inset-0 z-10 size-full cursor-pointer opacity-0`}
            />
            <span aria-hidden className={`${styles.track} pointer-events-none absolute inset-x-[11px] top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-black/10 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[11px]`}>
              <span className={`${styles.fill} absolute inset-y-0 left-0 rounded-full bg-black`} style={{ width: `${(percent - 1) / 99 * 100}%` }}>
                <span className="absolute right-0 top-1/2 size-[22px] -translate-y-1/2 translate-x-1/2 rounded-full bg-black" />
              </span>
            </span>
          </span>
        </label>
        <div className="grid grid-cols-4 gap-2">
          {presets.map((amount) => (
            <button
              key={amount}
              type="button"
              aria-pressed={percent === amount}
              className="h-10 rounded-[12px] bg-black/[0.06] text-sm font-semibold tabular-nums motion-safe:transition-[background-color,color,transform] motion-safe:duration-200 motion-safe:ease-out motion-safe:active:scale-95 aria-pressed:bg-black aria-pressed:text-white"
              onClick={() => setPercent(amount)}
            >
              {amount}%
            </button>
          ))}
        </div>
      </div>
      {quoteExpired ? (
        <p role="alert" className="text-sm text-black/65">This position changed. Close the sheet and try again.</p>
      ) : !valid && (
        <p role="status" className="text-sm text-black/65">Choose a larger amount or cash out the full position.</p>
      )}
      <button
        type="submit"
        disabled={!valid || quoteExpired}
        aria-label={`Cash out ${payoutLabel}`}
        className="flex h-[52px] w-full items-center justify-center rounded-[18px] bg-black text-base font-semibold text-white transition-transform motion-safe:active:scale-95 disabled:bg-black/[0.06] disabled:text-black/35 disabled:active:scale-100"
      >
        <TextMorph as="span" numbers duration={240}>{`Cash out ${payoutLabel}`}</TextMorph>
      </button>
    </form>
  );
}

export default function CashOutSheet({ quote, onClose, onConfirm }: {
  quote: CashOutQuote | null;
  onClose: () => void;
  onConfirm: (percent: number) => boolean;
}) {
  return (
    <ProfileListSheet open={quote !== null} title="Cash out" onClose={onClose} fitContent>
      {quote && <CashOutAmount quote={quote} onConfirm={onConfirm} />}
    </ProfileListSheet>
  );
}
