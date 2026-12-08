"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import AquaButton, {
  AquaChrome,
  aquaSurfaceStyle,
} from "@/components/worm-app/AquaButton";
import DvdParachute from "@/components/worm-landing/DvdParachute";

const PRESS =
  "transition-transform duration-150 ease-out active:scale-[0.97]";
const STORAGE_KEY = "worm_waitlist_submitted";
const DONE_EVENT = "worm-waitlist-done";
const EASE_OUT = "cubic-bezier(0.22,1,0.36,1)";

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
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

function ChevronLeft() {
  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden>
      <path
        d="M12.5 5.5L8 10l4.5 4.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowRight() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden>
      <path
        d="M3.5 8h9M8.5 4l4 4-4 4"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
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

function Spinner() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-4 w-4 animate-spin"
      fill="none"
      aria-hidden
    >
      <circle
        cx="8"
        cy="8"
        r="6"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="2"
      />
      <path
        d="M14 8a6 6 0 0 0-6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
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
  const [expanded, setExpanded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!expanded) return;
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, [expanded]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const email = (
      e.currentTarget.elements.namedItem("email") as HTMLInputElement
    ).value.trim();
    if (!email) {
      setError("Enter your email.");
      inputRef.current?.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email.");
      inputRef.current?.focus();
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
    <div className="flex flex-col items-center">
      <div className="relative flex w-full max-w-[400px] items-center justify-center">
        <div className="relative">
          <button
            type="button"
            disabled={!expanded || submitting}
            aria-label="Back"
            tabIndex={expanded ? 0 : -1}
            onClick={() => {
              setExpanded(false);
              setError(null);
              inputRef.current?.blur();
            }}
            className={cn(
              "absolute right-[calc(100%+10px)] top-1/2 z-[2] flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#141416] transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#efefef] active:scale-95 disabled:cursor-default motion-reduce:transition-none motion-reduce:active:scale-100",
              expanded
                ? "scale-100 opacity-100"
                : "pointer-events-none scale-75 opacity-0",
            )}
          >
            <ChevronLeft />
          </button>

          <form
            noValidate
            onSubmit={(e) => void onSubmit(e)}
            aria-label="Get Early Access"
            className={cn(
              "relative isolate flex h-[52px] items-center overflow-hidden rounded-full pb-px transition-[width,background-color,border-color,box-shadow,transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              expanded
                ? "w-[min(320px,calc(100vw-6.5rem))] cursor-text border border-black/[0.08] bg-white shadow-[0_8px_28px_-12px_rgba(20,20,22,0.18)]"
                : "w-[180px] cursor-pointer hover:opacity-90 active:scale-[0.97] active:duration-150 motion-reduce:active:scale-100",
            )}
            style={{
              transitionTimingFunction: EASE_OUT,
              ...(expanded ? undefined : aquaSurfaceStyle("secondary")),
            }}
          >
            {!expanded ? <AquaChrome variant="secondary" /> : null}

            <button
              type="button"
              disabled={expanded}
              aria-hidden={expanded}
              onClick={() => setExpanded(true)}
              className={cn(
                "absolute inset-0 z-[2] flex items-center justify-center text-[17px] font-medium tracking-[-0.015em] transition-opacity ease-out focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white",
                expanded
                  ? "pointer-events-none opacity-0 duration-200"
                  : "opacity-100 delay-300 duration-500",
              )}
              style={
                expanded
                  ? undefined
                  : {
                      color: "#f5f5f5",
                      textShadow: "0 1px 1px rgba(0,0,0,0.35)",
                    }
              }
            >
              Get Early Access
            </button>

            <input
              ref={inputRef}
              id="waitlist-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={submitting}
              tabIndex={expanded ? 0 : -1}
              placeholder="Enter your email"
              aria-label="Email"
              aria-hidden={!expanded}
              className={cn(
                "relative z-[2] h-full w-full appearance-none rounded-full bg-transparent pl-5 pr-14 text-[15px] text-[#141416] outline-none placeholder:text-[#8a8882] transition-opacity ease-out",
                expanded
                  ? "opacity-100 delay-200 duration-500"
                  : "pointer-events-none opacity-0 duration-300",
              )}
            />

            {expanded ? (
              <AquaButton
                type="submit"
                variant="secondary"
                circle
                disabled={submitting}
                aria-label="Submit email"
                className="absolute right-1.5 z-[2]"
              >
                {submitting ? <Spinner /> : <ArrowRight />}
              </AquaButton>
            ) : null}
          </form>
        </div>
      </div>

      {error ? (
        <p className="mt-3 text-center text-[13px] text-[#c0392b]" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function WormWaitlist() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDone(readDoneFromStorage());
    const onDone = () => setDone(true);
    window.addEventListener(DONE_EVENT, onDone);
    return () => window.removeEventListener(DONE_EVENT, onDone);
  }, []);

  return (
    <div className="fixed inset-0 z-[80] bg-[#f6f5f2] text-[#141416]">
      <div className="pointer-events-none absolute inset-0 z-[40] overflow-hidden">
        <DvdParachute woodenCrate />
      </div>
      <div className="relative z-10 h-full overflow-y-auto overscroll-y-contain [scrollbar-gutter:stable]">
        <header className="sticky top-0 z-50 pt-3">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[calc(100%+2.75rem)]"
          >
            <div className="worm-header-blur">
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className="absolute inset-0 bg-gradient-to-b from-white via-white/80 to-transparent" />
          </div>
          <div className="relative mx-auto flex h-12 w-full max-w-[1440px] items-center justify-between px-5 py-4 sm:h-16 sm:px-8 sm:py-4">
            <a
              href="/waitlist"
              aria-label="Worm"
              onClick={(event) => {
                event.preventDefault();
                clearDoneFromStorage();
                setDone(false);
              }}
              className={`relative z-10 flex shrink-0 items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141416] ${PRESS}`}
            >
              <img
                src="/worm/logo-mark.png"
                alt=""
                width={56}
                height={56}
                className="size-[52px] object-contain sm:size-14"
              />
            </a>
            <a
              href="https://x.com/wormwtf"
              target="_blank"
              rel="noreferrer"
              aria-label="Worm on X"
              className={`relative z-10 grid size-10 place-items-center rounded-full text-[#141416] hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141416] ${PRESS}`}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-[22px]">
                <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.64 7.584H.47l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.933Zm-1.29 19.492h2.039L6.488 3.24H4.3Z" />
              </svg>
            </a>
          </div>
        </header>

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
                  <div className="mb-10 sm:mb-12">
                    <h1 className="text-balance text-[clamp(44px,7vw,76px)] font-medium leading-[0.98] tracking-[-0.045em] text-[#8a8882]">
                      what if your opinions were <span className="sm:whitespace-nowrap"><span className="text-black">worth something</span>?</span>
                    </h1>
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
