"use client";

import { useState } from "react";
import { TextMorph } from "torph/react";
import { cashOutValue, type PlacedPosition } from "./PositionFooter";
import { ProfileListSheet } from "./ProfileFollowSheet";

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
  const [quoteExpired, setQuoteExpired] = useState(false);
  const { payout, soldStake, valid } = cashOutAmounts(quote, 100);
  const payoutLabel = payout === 0 ? "$0" : dollars.format(payout);
  const profit = Math.round((payout - soldStake) * 100) / 100;

  return (
    <form className="flex min-h-[404px] flex-col gap-3 pb-1 pt-2" onSubmit={(event) => {
      event.preventDefault();
      if (valid && !quoteExpired && !onConfirm(100)) setQuoteExpired(true);
    }}>
      <p className="grid flex-1 place-items-center py-3 text-center text-[44px] font-semibold leading-none tracking-tight tabular-nums">
        {payoutLabel}
      </p>
      <div className="rounded-2xl bg-black/[0.06] px-4 py-2.5">
        <table aria-label="Cash-out overview" className="w-full text-sm tabular-nums [&_td]:py-1 [&_td]:text-right [&_th]:py-1 [&_th]:text-left [&_th]:font-medium">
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
      {quoteExpired && (
        <p role="alert" className="text-sm text-black/65">This position changed. Close the sheet and try again.</p>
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
