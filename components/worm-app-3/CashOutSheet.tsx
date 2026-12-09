"use client";

import { useRef, useState } from "react";
import { TextMorph } from "torph/react";
import { cashOutValue, type PlacedPosition } from "./PositionFooter";
import { ProfileListSheet } from "./ProfileFollowSheet";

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
  const fullPayout = cashOutAmounts(quote, 100).payout;
  const [percent, setPercent] = useState(100);
  const [amount, setAmount] = useState(() => fullPayout === 0 ? "0" : fullPayout.toFixed(2));
  const [quoteExpired, setQuoteExpired] = useState(false);
  const amountOptionsRef = useRef<HTMLDivElement>(null);
  const { payout, soldStake, valid } = cashOutAmounts(quote, percent);
  const payoutLabel = payout === 0 ? "$0" : dollars.format(payout);
  const hasAmount = percent > 0 || Number(amount) > 0;
  const profit = Math.round((payout - soldStake) * 100) / 100;

  function selectPercent(nextPercent: number) {
    setPercent(nextPercent);
    const nextPayout = cashOutAmounts(quote, nextPercent).payout;
    setAmount(nextPayout === 0 ? "0" : nextPayout.toFixed(2));
  }

  function typeAmount(value: string) {
    const nextAmount = value.replace(",", ".").replace(/^0+(?=\d)/, "");
    if (!/^\d*(\.\d{0,2})?$/.test(nextAmount)) return;

    const requestedPayout = Number(nextAmount) || 0;
    if (requestedPayout > 0 && requestedPayout >= fullPayout) {
      selectPercent(100);
      return;
    }

    setAmount(nextAmount);
    const valueOfPosition = cashOutValue(quote.position, quote.currentPercent);
    setPercent(valueOfPosition > 0 ? requestedPayout / valueOfPosition * 100 : 0);
  }

  return (
    <form className="flex min-h-[404px] flex-col gap-3 pb-1 pt-2" onSubmit={(event) => {
      event.preventDefault();
      if (valid && !quoteExpired && !onConfirm(percent)) setQuoteExpired(true);
    }}>
      <p className="text-center text-sm font-medium leading-snug text-black/60">{quote.title}</p>
      <div className="flex flex-1 flex-col items-center justify-center py-3 text-center">
        <label htmlFor="cash-out-amount" className="text-sm text-black/55">You receive</label>
        <div className="mt-1.5 flex max-w-full items-center justify-center text-[44px] font-semibold leading-none tracking-tight tabular-nums">
          <span aria-hidden="true">$</span>
          <span className="relative inline-block max-w-[85%]">
            <span aria-hidden="true" className="invisible whitespace-pre">{amount || "0"}</span>
            <input
              id="cash-out-amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={amount}
              placeholder="0"
              onFocus={(event) => event.currentTarget.select()}
              onChange={(event) => typeAmount(event.currentTarget.value)}
              onBlur={() => {
                if (valid && Number(amount) !== payout) setAmount(payout.toFixed(2));
              }}
              className="absolute inset-0 w-full bg-transparent p-0 placeholder:text-black"
            />
          </span>
        </div>
      </div>
      <div ref={amountOptionsRef} tabIndex={-1}>
        {hasAmount ? (
          <div className="rounded-2xl bg-black/[0.06] px-4 py-2.5">
            <table aria-label="Cash-out overview" className="w-full text-sm tabular-nums [&_td]:py-2 [&_td]:text-right [&_th]:py-2 [&_th]:text-left [&_th]:font-medium">
              <tbody>
                <tr>
                  <th scope="row">Cash out total</th>
                  <td className="font-semibold">{dollars.format(payout)}</td>
                </tr>
                <tr>
                  <th scope="row">Fee</th>
                  <td>{dollars.format(0)}</td>
                </tr>
                <tr>
                  <th scope="row">{profit < 0 ? "Loss" : "Profit"}</th>
                  <td className={`font-semibold ${profit > 0 ? "text-green-700" : profit < 0 ? "text-red-700" : ""}`}>
                    {dollars.format(profit)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                className="h-10 rounded-[12px] bg-black/[0.06] text-sm font-semibold tabular-nums motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out motion-safe:active:scale-95"
                onClick={(event) => {
                  selectPercent(preset);
                  if (event.detail === 0) amountOptionsRef.current?.focus({ preventScroll: true });
                }}
              >
                {preset}%
              </button>
            ))}
          </div>
        )}
      </div>
      {quoteExpired ? (
        <p role="alert" className="text-sm text-black/65">This position changed. Close the sheet and try again.</p>
      ) : hasAmount && !valid && (
        <p role="status" className="text-sm text-black/65">Choose a larger amount or cash out the full position.</p>
      )}
      <button
        type="submit"
        disabled={!valid || quoteExpired}
        aria-label={`Cash out ${payoutLabel}`}
        className="flex h-[52px] w-full shrink-0 items-center justify-center rounded-[18px] bg-black text-base font-semibold text-white transition-transform motion-safe:active:scale-95 disabled:bg-black/[0.06] disabled:text-black/35 disabled:active:scale-100"
      >
        <TextMorph as="span" numbers duration={240}>{`Cash out ${payoutLabel}`}</TextMorph>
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
  return (
    <ProfileListSheet open={quote !== null} title="Cash out" onClose={onClose} onClosed={onClosed} fitContent>
      {quote && <CashOutAmount quote={quote} onConfirm={onConfirm} />}
    </ProfileListSheet>
  );
}
