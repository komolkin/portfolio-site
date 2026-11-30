"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

export function useTopToast() {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  function showToast(text: string) {
    setMessage(text);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setMessage(null);
    }, 2600);
  }

  return { message, showToast };
}

export default function TopToast({ message }: { message: string | null }) {
  const reducedMotion = useReducedMotion();

  return (
    <div
      role="status"
      className="pointer-events-none absolute inset-x-0 top-[max(12px,env(safe-area-inset-top))] z-[60] flex justify-center px-5"
    >
      <AnimatePresence mode="wait">
        {message && (
          <motion.p
            key={message}
            className="rounded-full bg-black px-4 py-2.5 text-center text-sm font-semibold text-white shadow-[0_6px_20px_rgba(0,0,0,0.2)]"
            initial={reducedMotion ? false : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reducedMotion ? 0 : -8 }}
            transition={{ duration: reducedMotion ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            {message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
