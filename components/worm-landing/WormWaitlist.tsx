"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import ExpandableEmailForm from "@/components/worm-landing/ExpandableEmailForm";
import ChromeCrateModel from "@/components/worm-landing/ChromeCrateModel";
import DvdParachute from "@/components/worm-landing/DvdParachute";
import WormWaitlistHeader from "@/components/worm-landing/WormWaitlistHeader";
import { allo } from "@/lib/fonts";

const STORAGE_KEY = "worm_waitlist_submitted";
const DONE_EVENT = "worm-waitlist-done";

const LAYOUT_OPTIONS = [
  { value: "chrome-box", label: "Chrome box" },
  { value: "parachute", label: "Parachute" },
] as const;

type WaitlistLayout = (typeof LAYOUT_OPTIONS)[number]["value"];

const TITLE_WORDS = ["follow", "share", "earn", "copy"] as const;
const TITLE_EASE = [0.16, 1, 0.3, 1] as const;
const TITLE_WORD_VARIANTS = {
  enter: {},
  visible: { transition: { staggerChildren: 0.028, delayChildren: 0.02 } },
  exit: { transition: { staggerChildren: 0.022, staggerDirection: -1 } },
};
const TITLE_LETTER_VARIANTS = {
  enter: { y: "110%" },
  visible: { y: "0%" },
  exit: { y: "-110%" },
};

function RotatingTitle() {
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [wordWidth, setWordWidth] = useState<number>();
  const measureRef = useRef<HTMLSpanElement>(null);
  const word = TITLE_WORDS[index];

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % TITLE_WORDS.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  useLayoutEffect(() => {
    const measure = measureRef.current;
    if (!measure) return;

    const updateWidth = () => setWordWidth(measure.getBoundingClientRect().width);
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(measure);
    return () => observer.disconnect();
  }, []);

  return (
    <h1
      aria-label="Social prediction app for you to follow, share, earn, and copy"
      className="text-balance text-[clamp(38px,6vw,64px)] font-medium leading-[0.98] tracking-[-0.045em] text-[#8a8882]"
    >
      <span className="block" aria-hidden="true">Social prediction app</span>
      <span className="block whitespace-nowrap" aria-hidden="true">
        for you to{" "}
        <motion.span
          className="-my-[0.07em] inline-grid justify-items-start align-baseline leading-[1.12] text-[#141416] [clip-path:inset(0_-1em)]"
          initial={false}
          animate={{ width: wordWidth ?? "auto" }}
          transition={{ duration: reducedMotion ? 0 : 0.62, ease: TITLE_EASE }}
        >
          <span ref={measureRef} className="invisible col-start-1 row-start-1 inline-flex w-max">
            {word.split("").map((letter, letterIndex) => (
              <span key={letterIndex}>{letter}</span>
            ))}
          </span>
          {reducedMotion ? (
            <span className="col-start-1 row-start-1">{word}</span>
          ) : (
            <AnimatePresence initial={false}>
              <motion.span
                key={word}
                className="col-start-1 row-start-1 inline-flex"
                variants={TITLE_WORD_VARIANTS}
                initial="enter"
                animate="visible"
                exit="exit"
              >
                {word.split("").map((letter, letterIndex) => (
                  <motion.span
                    key={letterIndex}
                    className="inline-block"
                    variants={TITLE_LETTER_VARIANTS}
                    transition={{ duration: 0.52, ease: TITLE_EASE }}
                  >
                    {letter}
                  </motion.span>
                ))}
              </motion.span>
            </AnimatePresence>
          )}
        </motion.span>
      </span>
    </h1>
  );
}

function readDoneFromStorage() {
  try {
    return (
      typeof sessionStorage !== "undefined" &&
      Boolean(sessionStorage.getItem(STORAGE_KEY))
    );
  } catch {
    return false;
  }
}

function markDoneInStorage() {
  try {
    sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(DONE_EVENT));
}

function clearDoneFromStorage() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

function CheckMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" aria-hidden>
      <path
        d="M5 12.5l5 5L19 7"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WaitlistSuccess() {
  return (
    <div className="mx-auto flex max-w-[420px] flex-col items-center text-center">
      <div
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-black text-white"
        aria-hidden
      >
        <CheckMark />
      </div>
      <h3 className="mt-5 text-[28px] font-semibold tracking-[-0.035em] text-[#141416] sm:text-[32px]">
        You&apos;re on the list
      </h3>
      <p className="mt-2 text-pretty text-[18px] font-medium leading-[1.3] tracking-[-0.02em] text-[#5e5c56] sm:text-[20px]">
        For now you can use Worm from your favourite agent or the{" "}
        <a
          href="https://www.worm.wtf/"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-[#141416] hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141416]"
        >
          Web App
        </a>
        .
      </p>
    </div>
  );
}

function EarlyAccessForm({ onDone }: { onDone: () => void }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const input = e.currentTarget.elements.namedItem("email") as HTMLInputElement;
    const email = input.value.trim();
    if (!email) {
      setError("Enter your email.");
      input.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email.");
      input.focus();
      return;
    }

    setSubmitting(true);
    try {
      // UI-ready; wire to /api/waitlist when backend exists.
      await new Promise((resolve) => window.setTimeout(resolve, 450));
      markDoneInStorage();
      onDone();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ExpandableEmailForm
      label="Get Early Access"
      noValidate
      submitting={submitting}
      onSubmit={(event) => void onSubmit(event)}
      onCollapse={() => setError(null)}
    >
      {error ? (
        <p className="mt-3 text-center text-[13px] text-[#c0392b]" role="alert">
          {error}
        </p>
      ) : null}
    </ExpandableEmailForm>
  );
}

export function WormWaitlist() {
  const [done, setDone] = useState(false);
  const [layout, setLayout] = useState<WaitlistLayout>(LAYOUT_OPTIONS[0].value);
  const showChromeBox = layout === "chrome-box";

  useEffect(() => {
    setDone(readDoneFromStorage());
    const onDone = () => setDone(true);
    window.addEventListener(DONE_EVENT, onDone);
    return () => window.removeEventListener(DONE_EVENT, onDone);
  }, []);

  return (
    <div className={`fixed inset-0 z-[80] bg-white text-[#141416] ${allo.className}`}>
      {showChromeBox ? null : (
        <div className="pointer-events-none absolute inset-0 z-[40] overflow-hidden">
          <DvdParachute chromeCrate />
        </div>
      )}
      <div
        role="radiogroup"
        aria-label="Waitlist layout"
        className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-50 grid -translate-x-1/2 grid-cols-2 whitespace-nowrap rounded-full border border-black/10 bg-white/90 p-1 text-center text-[12px] font-medium shadow-sm backdrop-blur"
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-[#141416] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${layout === LAYOUT_OPTIONS[0].value ? "translate-x-0" : "translate-x-full"}`}
        />
        {LAYOUT_OPTIONS.map(({ value, label }) => (
          <label key={value} className="relative cursor-pointer">
            <input
              type="radio"
              name="waitlist-layout"
              value={value}
              checked={layout === value}
              onChange={() => setLayout(value)}
              className="peer sr-only"
            />
            <span className="block rounded-full px-3 py-1.5 text-[#514f49] transition-colors duration-300 peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#141416] motion-reduce:transition-none">
              {label}
            </span>
          </label>
        ))}
      </div>
      <div className="relative z-10 h-full overflow-y-auto overscroll-y-contain [scrollbar-gutter:stable]">
        <WormWaitlistHeader
          onLogoClick={(event) => {
            event.preventDefault();
            clearDoneFromStorage();
            setDone(false);
          }}
        />

        <main className="relative flex min-h-[calc(100svh-5rem)] flex-col items-center justify-center px-5 pb-16 pt-8 text-center sm:px-8">
          <div className="mx-auto w-full max-w-[760px]">
            <AnimatePresence mode="wait" initial={false}>
              {!done ? (
                <motion.div
                  key="signup"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className={showChromeBox ? "mx-auto mb-8 max-w-[640px] sm:mb-10" : "mb-10 sm:mb-12"}>
                    {showChromeBox ? (
                      <>
                        <ChromeCrateModel standalone />
                        <RotatingTitle />
                      </>
                    ) : (
                      <h1 className="text-balance text-[clamp(44px,7vw,76px)] font-medium leading-[0.98] tracking-[-0.045em] text-black">
                        what if your opinions were <span className="sm:whitespace-nowrap">worth something?</span>
                      </h1>
                    )}
                  </div>
                  <EarlyAccessForm onDone={() => setDone(true)} />
                </motion.div>
              ) : (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  <WaitlistSuccess />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
