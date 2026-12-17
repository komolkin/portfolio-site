"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import ExpandableEmailForm from "@/components/worm-landing/ExpandableEmailForm";
import ChromeCrateModel from "@/components/worm-landing/ChromeCrateModel";
import DvdParachute from "@/components/worm-landing/DvdParachute";
import WormWaitlistHeader from "@/components/worm-landing/WormWaitlistHeader";
import WaitlistMarketHero from "./WaitlistMarketHero";
import { allo } from "@/lib/fonts";
import styles from "./WormWaitlist.module.css";

const STORAGE_KEY = "worm_waitlist_submitted";
const DONE_EVENT = "worm-waitlist-done";
const LAYOUT_REVEAL_HEIGHT = 112;
const SHOW_WAITLIST_HEADER = false;
const WAITLIST_COUNT = 20_345;

const LAYOUT_OPTIONS = [
  "inline-box",
  "market-preview",
  "chrome-box",
  "parachute",
  "inline-invite",
] as const;

type WaitlistLayout = (typeof LAYOUT_OPTIONS)[number];

function nearPageBottom(pointerY: number) {
  const viewport = window.visualViewport;
  const bottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight;
  return bottom - pointerY <= LAYOUT_REVEAL_HEIGHT;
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

function EarlyAccessForm({ onDone, large }: { onDone: () => void; large: boolean }) {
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
      label="Join the waitlist"
      collapsedWidth={large ? "var(--inline-signup-width)" : undefined}
      expandedWidth={large ? "min(clamp(320px, 34vw, 560px), calc(100vw - 6.5rem))" : undefined}
      formHeight={large ? "var(--inline-signup-height)" : undefined}
      backButtonSize={large ? "var(--inline-signup-button-size)" : undefined}
      inputClassName={large ? "pl-5 pr-[calc(var(--inline-signup-height)-0.25rem)] text-[17px] sm:pl-[clamp(22px,2vw,34px)] sm:text-[clamp(20px,1.875vw,30px)]" : undefined}
      triggerClassName={`font-medium tracking-[-0.015em] ${large ? `bg-[#efefef] text-[clamp(17px,1.65vw,28px)] text-black focus-visible:!outline-black ${styles.inlineSignupTrigger}` : "bg-black text-[17px] text-white"}`}
      submitClassName={`grid place-items-center rounded-full bg-black text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:opacity-40 ${large ? "size-[var(--inline-signup-button-size)] [&>svg]:size-[clamp(1rem,1.4vw,1.5rem)]" : "size-9"}`}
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
  const pageRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const [completedDeadline, setCompletedDeadline] = useState<string | null>(null);
  const [layout, setLayout] = useState<WaitlistLayout>(LAYOUT_OPTIONS[0]);
  const [playInlineEntrance, setPlayInlineEntrance] = useState(true);
  const showMarketPreview = layout === "market-preview";
  const showHeader = SHOW_WAITLIST_HEADER && !showMarketPreview;
  const showInvite = layout === "inline-invite";
  const showInlineBox = layout === "inline-box" || showInvite;
  const showStackedBox = layout === "chrome-box";
  const activeLayoutIndex = LAYOUT_OPTIONS.indexOf(layout);
  const mainSpacing = done ? "pb-16" : showInlineBox ? styles.inlineMain : showStackedBox ? styles.chromeHero : "pb-16";

  useEffect(() => {
    setDone(readDoneFromStorage());
    const onDone = () => setDone(true);
    window.addEventListener(DONE_EVENT, onDone);
    return () => window.removeEventListener(DONE_EVENT, onDone);
  }, []);

  useEffect(() => {
    const page = pageRef.current;
    const viewport = window.visualViewport;
    if (!page || !viewport) return;

    const syncSwitcherViewport = () => {
      page.style.setProperty("--switcher-bottom", `${viewport.offsetTop + viewport.height}px`);
      page.style.setProperty("--switcher-center", `${viewport.offsetLeft + viewport.width / 2}px`);
      page.style.setProperty("--switcher-viewport-width", `${viewport.width}px`);
    };

    syncSwitcherViewport();
    viewport.addEventListener("resize", syncSwitcherViewport);
    viewport.addEventListener("scroll", syncSwitcherViewport);
    return () => {
      viewport.removeEventListener("resize", syncSwitcherViewport);
      viewport.removeEventListener("scroll", syncSwitcherViewport);
    };
  }, []);

  return (
    <div
      ref={pageRef}
      className={`fixed inset-0 z-[80] bg-white text-[#141416] ${allo.className} ${styles.page}`}
      onPointerMove={({ pointerType, currentTarget, clientY }) => {
        if (pointerType === "touch") return;
        currentTarget.toggleAttribute("data-layout-hover", nearPageBottom(clientY));
      }}
      onPointerLeave={({ currentTarget }) => currentTarget.removeAttribute("data-layout-hover")}
      onClick={({ nativeEvent, detail, clientY, currentTarget }) => {
        if (detail === 0) return;
        const touch = "pointerType" in nativeEvent && nativeEvent.pointerType === "touch";
        const hoverDesktop = window.matchMedia("(min-width: 768px) and (hover: hover) and (pointer: fine)").matches;
        if (touch || !hoverDesktop) {
          currentTarget.toggleAttribute("data-layout-tap", nearPageBottom(clientY));
        }
      }}
    >
      {layout === "parachute" ? (
        <div className="pointer-events-none absolute inset-0 z-[40] overflow-hidden">
          <DvdParachute chromeCrate />
        </div>
      ) : null}
      <div
        role="radiogroup"
        aria-label="Waitlist layout"
        className={`z-50 grid auto-cols-fr grid-flow-col whitespace-nowrap rounded-full border border-black/10 bg-white/90 p-1 text-center text-[12px] font-medium shadow-sm backdrop-blur ${styles.layoutSwitcher}`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-1 left-1 rounded-full bg-[#141416] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{
            width: `calc((100% - 0.5rem) / ${LAYOUT_OPTIONS.length})`,
            transform: `translateX(${activeLayoutIndex * 100}%)`,
          }}
        />
        {LAYOUT_OPTIONS.map((value, index) => (
          <label key={value} className="relative cursor-pointer">
            <input
              type="radio"
              name="waitlist-layout"
              value={value}
              checked={layout === value}
              onChange={() => {
                setPlayInlineEntrance(false);
                setLayout(value);
              }}
              className="peer sr-only"
            />
            <span className={`block min-w-11 rounded-full px-3 py-1.5 text-[#514f49] transition-colors duration-300 peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#141416] motion-reduce:transition-none ${styles.layoutLabel}`}>
              {index + 1}
            </span>
          </label>
        ))}
      </div>
      <div className="relative z-10 h-full overflow-y-auto overscroll-y-contain [scrollbar-gutter:stable]">
        {showHeader && (
          <WormWaitlistHeader
            logo={(
              <span className={styles.headerWordmark}>
                <Image src="/worm/waitlist-wordmark.png" alt="" width={4096} height={2286} sizes="214px" />
              </span>
            )}
            onLogoClick={(event) => {
              event.preventDefault();
              clearDoneFromStorage();
              setDone(false);
            }}
          />
        )}

        <main className={`relative flex flex-col items-center justify-center px-5 text-center sm:px-8 ${showHeader ? "min-h-[calc(100svh-5rem)]" : "min-h-[100svh]"} ${showMarketPreview ? "py-12" : `pt-8 ${mainSpacing}`}`}>
          <div className={`mx-auto w-full ${styles.heroEntrance} ${showMarketPreview || (showInlineBox && !done) ? "" : "max-w-[760px]"}`}>
            <AnimatePresence mode="wait" initial={false}>
              {showMarketPreview ? (
                <WaitlistMarketHero
                  key="market-preview"
                  completedDeadline={completedDeadline}
                  onDone={setCompletedDeadline}
                />
              ) : !done ? (
                <motion.div
                  key="signup"
                  className={showInlineBox && playInlineEntrance ? styles.inlineEntrance : undefined}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  {showInlineBox ? (
                    <div className={styles.inlineHero}>
                      {showInvite && (
                        <div className={styles.inlineInvite}>
                          <Image
                            src="/worm-app-3/stories/1.webp"
                            alt=""
                            width={80}
                            height={80}
                            unoptimized
                            className="mx-auto size-16 rounded-full bg-[#efefef] object-cover sm:size-20"
                          />
                          <p className="mt-3 text-[clamp(18px,1.8vw,28px)] font-medium leading-tight tracking-[-0.025em] text-black/55">
                            <span className="text-black">Nass</span> invited you to
                          </p>
                        </div>
                      )}
                      <h1 className={`font-medium leading-[0.98] tracking-[-0.045em] text-black ${styles.inlineTitle}`}>
                        <span>Social</span>{" "}<span><span>prediction</span></span>
                      </h1>
                      <div className={styles.inlineCube}>
                        <ChromeCrateModel standalone />
                      </div>
                    </div>
                  ) : showStackedBox ? (
                    <div className="mx-auto mb-8 max-w-[640px] sm:mb-10">
                      <ChromeCrateModel standalone />
                      <h1 className="text-balance text-[clamp(38px,6vw,64px)] font-medium leading-[0.98] tracking-[-0.045em] text-black">
                        Social prediction
                      </h1>
                    </div>
                  ) : (
                    <h1 className="mb-10 text-balance text-[clamp(44px,7vw,76px)] font-medium leading-[0.98] tracking-[-0.045em] text-black sm:mb-12">
                      what if your opinions were <span className="sm:whitespace-nowrap">worth something?</span>
                    </h1>
                  )}
                  <div
                    className={styles.signupEntrance}
                    onAnimationEnd={(event) => {
                      if (event.target === event.currentTarget) setPlayInlineEntrance(false);
                    }}
                  >
                    <EarlyAccessForm large={showInlineBox} onDone={() => setDone(true)} />
                    {layout === "inline-box" && (
                      <p className="mt-3 text-balance text-[clamp(14px,1.15vw,19px)] font-medium tracking-[-0.015em] text-black/55">
                        <span className="tabular-nums text-black">{WAITLIST_COUNT.toLocaleString("en-US")}</span>{" "}
                        early birds already in line
                      </p>
                    )}
                  </div>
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
