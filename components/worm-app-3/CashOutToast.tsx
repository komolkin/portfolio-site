"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { TextMorph } from "torph/react";
import type { CashOutResult } from "./marketShareCards";
import { cashOutSound } from "./tradeSounds";

const PENDING_MS = 3000;
const SUCCESS_MS = 800;
const EXIT_MS = 460;
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export type CashOutFeedback = CashOutResult & { partial: boolean };

type CashOutNotice = {
  result: CashOutFeedback;
  phase: "pending" | "complete" | "exiting" | "share";
};

export function useCashOutToast() {
  const [queue, setQueue] = useState<CashOutNotice[]>([]);
  const notice = queue[0] ?? null;

  const finishToast = useCallback((exiting: CashOutNotice) => {
    setQueue((current) => {
      if (current[0] !== exiting || exiting.phase !== "exiting") return current;
      const { payout, soldStake } = exiting.result;
      return payout > soldStake
        ? [{ ...exiting, phase: "share" }, ...current.slice(1)]
        : current.slice(1);
    });
  }, []);

  useEffect(() => {
    if (!notice || notice.phase === "exiting" || notice.phase === "share") return;

    const pending = notice.phase === "pending";
    if (!pending && !notice.result.partial) void cashOutSound.play();
    const timer = window.setTimeout(() => {
      setQueue((current) => current[0] === notice
        ? [{ ...notice, phase: pending ? "complete" : "exiting" }, ...current.slice(1)]
        : current);
    }, pending ? PENDING_MS : SUCCESS_MS);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function showCashOut(result: CashOutFeedback) {
    setQueue((current) => [...current, { result, phase: "pending" }]);
  }

  function dismissShare() {
    setQueue((current) => current[0]?.phase === "share" ? current.slice(1) : current);
  }

  return {
    notice: notice?.phase === "share" ? null : notice,
    shareResult: notice?.phase === "share" ? notice.result : null,
    showCashOut,
    finishToast,
    dismissShare,
  };
}

export default function CashOutToast({ notice, onExited, className }: {
  notice: CashOutNotice | null;
  onExited: (notice: CashOutNotice) => void;
  className?: string;
}) {
  const reducedMotion = useReducedMotion();
  const toastRef = useRef<HTMLDivElement>(null);
  const [exitDistance, setExitDistance] = useState(38);
  const complete = notice?.phase === "complete";
  const visible = notice?.phase === "pending" || complete;
  const partial = notice?.result.partial;
  const payout = complete ? dollars.format(notice.result.payout) : null;
  const label = payout
    ? partial ? `Position reduced · ${payout} received` : `${payout} cashed out`
    : partial ? "Reducing position…" : "Cashing out…";

  useEffect(() => {
    // The toast may have already been removed if its host changed during exit.
    if (notice?.phase === "exiting" && !toastRef.current) onExited(notice);
  }, [notice, onExited]);

  useLayoutEffect(() => {
    const toast = toastRef.current;
    if (!complete || reducedMotion || !toast) return;
    const destination = toast.parentElement?.parentElement?.querySelector("[data-cash-out-destination]");
    if (!destination) {
      setExitDistance(38);
      return;
    }
    const start = toast.getBoundingClientRect();
    const end = destination.getBoundingClientRect();
    setExitDistance(Math.max(24, end.top + end.height / 2 - start.top - start.height / 2));
  }, [complete, reducedMotion]);

  return (
    <div role="status" className={`pointer-events-none flex justify-center px-5 ${className ?? ""}`}>
      <span className="sr-only">{visible ? label : ""}</span>
      <AnimatePresence onExitComplete={() => {
        if (notice?.phase === "exiting") onExited(notice);
      }}>
        {visible && (
          <motion.div
            key="cash-out"
            ref={toastRef}
            aria-hidden="true"
            layout={reducedMotion ? false : "size"}
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : {
              opacity: [1, 0.9, 0],
              y: exitDistance,
              scale: 0.28,
              transition: { duration: EXIT_MS / 1000, ease: [0.45, 0, 0.22, 1] },
            }}
            transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-2 rounded-full bg-black px-4 py-2.5 text-center text-sm font-semibold text-white shadow-[0_6px_20px_rgba(0,0,0,0.2)]"
          >
            {complete ? (
              <svg viewBox="0 0 16 16" fill="none" className="size-4 shrink-0" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="m3.5 8 3 3 6-6" />
              </svg>
            ) : (
              <span className="size-4 shrink-0 rounded-full border-[1.5px] border-white/30 border-t-white motion-safe:animate-spin" />
            )}
            {reducedMotion ? label : <TextMorph as="span" numbers duration={240}>{label}</TextMorph>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
