"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ComboSheetPick } from "./ComboSheet";
import { OutcomeSticker } from "./OutcomeSticker";
import CloseIcon from "./CloseIcon";
import { PositionValueSummary, type PlacedPosition } from "./PositionFooter";
import { SHEET_ENTER_SPRING } from "./sheetMotion";

export type PlacedCombo = {
  id: number;
  picks: ComboSheetPick[];
  stake: number;
  payout: number;
};

type PositionRow = {
  position: PlacedPosition;
  title: string;
  image: string;
  currentPercent: number;
};

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const signedDollars = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", signDisplay: "exceptZero",
  minimumFractionDigits: 0, maximumFractionDigits: 2,
});

export default function PositionsSheet({
  open, balance, profit, positions, combos, onClose, onOpenPosition,
}: {
  open: boolean;
  balance: number;
  profit: number;
  positions: PositionRow[];
  combos: PlacedCombo[];
  onClose: () => void;
  onOpenPosition: (marketId: string) => void;
}) {
  const reducedMotion = useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    closeButtonRef.current?.focus({ preventScroll: true });
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="pointer-events-none absolute inset-0 z-50">
          <motion.button
            type="button"
            aria-label="Dismiss positions"
            className="pointer-events-auto absolute inset-0 bg-black/25"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.28 }}
            onClick={onClose}
          />
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="worm-positions-title"
            className="pointer-events-auto absolute inset-x-0 bottom-0 flex h-[92%] flex-col overflow-hidden rounded-t-[28px] bg-white text-black shadow-[0_-12px_40px_rgba(0,0,0,0.12)]"
            initial={reducedMotion ? false : { y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={reducedMotion ? { duration: 0 } : SHEET_ENTER_SPRING}
          >
            <header className="relative shrink-0 px-5 pb-5 pt-2 text-center">
              <div aria-hidden className="mx-auto h-1 w-10 rounded-full bg-black/15" />
              <button ref={closeButtonRef} type="button" aria-label="Close positions" onClick={onClose} className="absolute right-5 top-5 grid size-10 place-items-center rounded-full bg-black/[0.06] transition-transform active:scale-95">
                <CloseIcon />
              </button>
              <h2 id="worm-positions-title" className="mt-4 text-[17px] font-semibold">Positions</h2>
              <p className="mt-6 text-[48px] font-semibold leading-none tracking-tight tabular-nums">
                <span className="sr-only">Balance: </span>{dollars.format(balance)}
              </p>
              <p className={`mt-2 text-[15px] font-semibold tabular-nums ${profit > 0 ? "text-[#087a37]" : profit < 0 ? "text-[#c21a40]" : "text-black/55"}`}>
                {signedDollars.format(profit)} in 24h
              </p>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-2">
              {positions.length || combos.length ? (
                <ul className="space-y-2">
                  {positions.map(({ position, title, image, currentPercent }) => (
                    <li key={position.marketId}>
                      <button type="button" onClick={() => onOpenPosition(position.marketId)} className="grid w-full grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-x-3 rounded-[18px] bg-black/[0.04] p-3 text-left transition-colors hover:bg-black/[0.07]">
                        <Image src={image} alt="" width={44} height={44} className="row-span-2 size-11 rounded-xl object-cover" />
                        <span className="line-clamp-2 text-sm font-semibold leading-tight">{title}</span>
                        <span className="self-start pl-1">
                          <OutcomeSticker label={position.outcome} stickerStyle={position.stickerStyle} size="md" />
                        </span>
                        <span className="col-span-2 col-start-2 min-w-0">
                          <PositionValueSummary position={position} currentPercent={currentPercent} compact />
                        </span>
                      </button>
                    </li>
                  ))}
                  {combos.map((combo) => (
                    <li key={combo.id} className="rounded-[18px] bg-black/[0.04] p-4">
                      <div className="flex items-center justify-between gap-3 text-sm font-semibold">
                        <span>{combo.picks.length}-pick combo</span>
                        <span className="tabular-nums">{dollars.format(combo.stake)} staked</span>
                      </div>
                      <ul className="mt-2 space-y-1 text-sm text-black/65">
                        {combo.picks.map((pick) => <li key={pick.id}>{pick.label} · {pick.subtitle}</li>)}
                      </ul>
                      <p className="mt-2 text-sm font-semibold tabular-nums">{dollars.format(combo.payout)} to win</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-[18px] bg-black/[0.04] p-4 text-sm text-black/55">No open positions yet.</p>
              )}
            </div>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
}
