"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { TextMorph } from "torph/react";
import { cashOutSound } from "./tradeSounds";

const PENDING_MS = 3000;
const SUCCESS_MS = 800;
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

type CashOutNotice = {
  payout: number;
  phase: "pending" | "complete";
};

export function useCashOutToast() {
  const [notice, setNotice] = useState<CashOutNotice | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  useEffect(() => {
    if (notice?.phase === "complete") void cashOutSound.play();
  }, [notice]);

  function showCashOut(payout: number) {
    if (timer.current !== null) window.clearTimeout(timer.current);
    setNotice({ payout, phase: "pending" });
    timer.current = window.setTimeout(() => {
      setNotice({ payout, phase: "complete" });
      timer.current = window.setTimeout(() => {
        setNotice(null);
        timer.current = null;
      }, SUCCESS_MS);
    }, PENDING_MS);
  }

  return { notice, showCashOut };
}

export default function CashOutToast({ notice, className }: {
  notice: CashOutNotice | null;
  className?: string;
}) {
  const reducedMotion = useReducedMotion();
  const toastRef = useRef<HTMLDivElement>(null);
  const [exitDistance, setExitDistance] = useState(38);
  const complete = notice?.phase === "complete";
  const label = notice?.phase === "complete" ? `${dollars.format(notice.payout)} cashed out` : "Cashing out…";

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
      <span className="sr-only">{notice ? label : ""}</span>
      <AnimatePresence>
        {notice && (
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
              transition: { duration: 0.46, ease: [0.45, 0, 0.22, 1] },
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
