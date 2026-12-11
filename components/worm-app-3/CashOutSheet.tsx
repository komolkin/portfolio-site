"use client";

import { useState, type CSSProperties } from "react";
import NumberFlow from "@number-flow/react";
import { TextMorph } from "torph/react";
import { playTick } from "@/lib/sfx";
import { DrawerDollarAmount } from "./DrawerDollarSign";
import drawerDollarStyles from "./DrawerDollarSign.module.css";
import { OutcomeSticker } from "./OutcomeSticker";
import { cashOutValue, type PlacedPosition } from "./PositionFooter";
import { ProfileListSheet } from "./ProfileFollowSheet";
import styles from "./CashOutSheet.module.css";

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const profitFormat = { style: "currency", currency: "USD", signDisplay: "exceptZero" } as const;
const TICK_INTERVAL = 10;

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

function CashOutAmount({ quote, sliderValue, actionLabel, onSliderChange, onConfirm }: {
  quote: CashOutQuote;
  sliderValue: number;
  actionLabel: string;
  onSliderChange: (value: number) => void;
  onConfirm: (percent: number) => boolean;
}) {
  const [quoteExpired, setQuoteExpired] = useState(false);
  const percent = sliderValue === 100 ? 100 : 100 - sliderValue;
  const { payout, soldStake, remainingStake, valid } = cashOutAmounts(quote, percent);
  const payoutLabel = payout === 0 ? "$0" : dollars.format(payout);
  const profit = Math.round((payout - soldStake) * 100) / 100;
  const positionValue = cashOutValue(quote.position, quote.currentPercent);
  const remainingValue = cashOutValue({ ...quote.position, stake: remainingStake }, quote.currentPercent);

  function changeSlider(nextValue: number) {
    const ticksCrossed = nextValue > sliderValue
      ? Math.floor(nextValue / TICK_INTERVAL) - Math.floor(sliderValue / TICK_INTERVAL)
      : Math.ceil(sliderValue / TICK_INTERVAL) - Math.ceil(nextValue / TICK_INTERVAL);
    if (ticksCrossed > 0) playTick(0.65, ticksCrossed);
    onSliderChange(nextValue);
  }

  return (
    <form className="flex min-h-[328px] flex-col gap-3 pb-1 pt-2" onSubmit={(event) => {
      event.preventDefault();
      if (valid && !quoteExpired && !onConfirm(percent)) setQuoteExpired(true);
    }}>
      <div className="flex flex-1 flex-col items-center justify-center gap-2.5 py-3 text-center tabular-nums">
        <p className={`${drawerDollarStyles.amount} w-full break-words font-semibold leading-none tracking-tight`}>
          <DrawerDollarAmount value={payoutLabel} />
        </p>
        <p className="flex flex-wrap items-baseline justify-center gap-x-1.5 gap-y-1 text-[13px] leading-snug text-black/60">
          <span className="whitespace-nowrap">
            {profit < 0 ? "Est. Loss" : "Est. Profit"}{" "}
            <span className={`font-semibold ${profit > 0 ? "text-green-700" : profit < 0 ? "text-red-700" : "text-black"}`}>
              <NumberFlow value={profit} locales="en-US" format={profitFormat} trend={0} />
            </span>
          </span>
          {percent < 100 && (
            <span className="whitespace-nowrap">
              <span aria-hidden="true">· </span><s>{dollars.format(positionValue)}</s>{" "}
              <span aria-hidden="true" className="text-black">→</span><span className="sr-only">to</span>{" "}
              <span className="font-semibold text-black">{dollars.format(remainingValue)}</span>
            </span>
          )}
        </p>
      </div>
      <div className="shrink-0">
        <div className="flex items-center justify-between text-[15px] font-semibold leading-none">
          <span aria-hidden="true" className="tabular-nums">
            <span className="text-black/60">{actionLabel}</span> {percent}%
          </span>
          <button
            type="button"
            aria-label="Max cash-out percentage"
            className="rounded-lg px-2 py-1 text-slate-600 hover:bg-black/[0.05] motion-safe:transition-transform motion-safe:active:scale-95"
            onClick={() => onSliderChange(100)}
          >
            Max
          </button>
        </div>
        <div className={styles.sliderControl}>
          <input
            type="range"
            min={0}
            max={100}
            value={sliderValue}
            aria-label="Percentage to cash out"
            aria-valuetext={`${actionLabel} ${percent}%`}
            onChange={(event) => changeSlider(event.currentTarget.valueAsNumber)}
            className={styles.slider}
          />
          <div
            aria-hidden="true"
            data-at-start={sliderValue === 0 || undefined}
            data-at-end={sliderValue === 100 || undefined}
            className={sliderValue < 100 ? `${styles.rail} ${styles.reducing}` : styles.rail}
            style={{ "--progress": sliderValue / 100 } as CSSProperties}
          >
            <span className={styles.fill} />
            <span className={styles.thumb} />
            <span className={styles.remaining} />
          </div>
        </div>
      </div>
      {quoteExpired ? (
        <p role="alert" className="text-sm text-black/65">This position changed. Close the sheet and try again.</p>
      ) : percent > 0 && !valid && (
        <p role="status" className="text-sm text-black/65">Choose a larger percentage or cash out the full position.</p>
      )}
      <button
        type="submit"
        disabled={!valid || quoteExpired}
        aria-label={actionLabel}
        className="flex h-[52px] w-full shrink-0 items-center justify-center rounded-[18px] bg-black text-base font-semibold text-white transition-transform motion-safe:active:scale-95 disabled:bg-black/[0.06] disabled:text-black/35 disabled:active:scale-100"
      >
        <TextMorph as="span" duration={240}>{actionLabel}</TextMorph>
      </button>
    </form>
  );
}

export default function CashOutSheet({ quote, onClose, onClosed, onConfirm }: {
  quote: CashOutQuote | null;
  onClose: () => void;
  onClosed?: () => void;
  onConfirm: (percent: number) => boolean;
}) {
  const position = quote?.position;
  const [selection, setSelection] = useState({ position, sliderValue: 100 });
  if (selection.position !== position) setSelection({ position, sliderValue: 100 });

  const { sliderValue } = selection;
  const actionLabel = sliderValue === 100 ? "Cash out" : "Reduce";

  return (
    <ProfileListSheet
      open={quote !== null}
      title={actionLabel}
      onClose={onClose}
      onClosed={onClosed}
      fitContent
      hideTitleAndClose
      swipeToDismiss
      headerDetails={quote && (
        <div className="mx-auto mt-2 flex max-w-[280px] flex-col items-center gap-2">
          <p className="line-clamp-2 text-xs font-medium leading-snug text-black/60">{quote.title}</p>
          <OutcomeSticker
            label={quote.position.outcomeLabel ?? quote.position.outcome}
            stickerStyle={quote.position.stickerStyle}
            size="md"
          />
        </div>
      )}
    >
      {quote && (
        <CashOutAmount
          quote={quote}
          sliderValue={sliderValue}
          actionLabel={actionLabel}
          onSliderChange={(sliderValue) => setSelection({ position, sliderValue })}
          onConfirm={onConfirm}
        />
      )}
    </ProfileListSheet>
  );
}
