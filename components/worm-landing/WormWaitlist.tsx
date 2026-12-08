"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  useEffect,
  useState,
  type FormEvent,
} from "react";
import ExpandableEmailForm from "@/components/worm-landing/ExpandableEmailForm";
import DvdParachute from "@/components/worm-landing/DvdParachute";
import WormWaitlistHeader from "@/components/worm-landing/WormWaitlistHeader";

const STORAGE_KEY = "worm_waitlist_submitted";
const DONE_EVENT = "worm-waitlist-done";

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
