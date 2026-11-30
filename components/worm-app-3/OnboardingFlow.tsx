"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useIsPresent, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "framer-motion";
import Image from "next/image";
import { SheetBackIcon } from "@/components/playground/projects/api/ui";
import { hapticTap } from "@/lib/haptics";
import { playPress } from "@/lib/sfx";
import {
  MARKET_CARD_ACTION,
  MARKET_CARD_RADIUS,
  MARKET_MEDIA_ACTION,
  MARKET_MEDIA_ACTION_MUTED,
  MARKET_MEDIA_CARD,
  MARKET_SWIPE_LABEL_MAX,
  MARKET_SWIPE_LABEL_MIN,
  MARKET_SWIPE_MAX,
  MARKET_SWIPE_REVEAL_RATIO,
  MarketCardHeader,
  MarketImageBg,
  MarketVideoBg,
  outcomeFromOffset,
} from "./MarketCardPresentation";
import {
  INTEREST_IDS,
  INTERESTS,
  ONBOARDING_MARKETS,
  suggestedInterests,
  type Answer,
  type Interest,
} from "./onboardingTopics";
import { MARKET_COLORS } from "./marketColors";
import type { Market } from "./markets";
import { SHEET_EXIT_EASE } from "./sheetMotion";

const SWIPE_DISTANCE = 70;
const SWIPE_LABEL_REVEAL = SWIPE_DISTANCE * MARKET_SWIPE_REVEAL_RATIO;
const SWIPE_VELOCITY = 500;
const PREPARING_DURATION = 5000;
const PREPARING_MESSAGES = [
  "Finding your thing",
  "Reviewing your picks",
  "Matching you with topics",
  "Almost ready",
];
const PRIMARY_BUTTON = "flex min-h-[52px] w-full items-center justify-center rounded-[18px] bg-black px-4 text-base font-semibold text-white transition-transform motion-safe:active:scale-[0.96]";
const GHOST_BUTTON = "flex min-h-[52px] w-full items-center justify-center rounded-[18px] bg-transparent px-4 text-base font-semibold text-black transition-transform motion-safe:active:scale-[0.96]";
const CARD_VARIANTS = {
  enter: { opacity: 0, scale: 0.84 },
  center: {
    opacity: 1,
    scale: 1,
    transition: {
      opacity: { duration: 0.2, ease: SHEET_EXIT_EASE },
      scale: { type: "spring" as const, stiffness: 380, damping: 29 },
    },
  },
  exit: (direction: number) => ({ opacity: 0, x: direction * 420 }),
};

function focusHeading(heading: HTMLHeadingElement | null) {
  heading?.focus({ preventScroll: true });
}

function CardArtwork({ market, foreground = false }: { market: Market; foreground?: boolean }) {
  const image = market.backdrop ?? market.thumb;
  if (foreground) {
    return <MarketImageBg src={image} objectPosition={market.imagePosition} />;
  }

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black">
      <Image
        src={image}
        alt=""
        fill
        sizes="(max-width: 430px) 90vw, 390px"
        draggable={false}
        className="object-cover object-[50%_38%]"
      />
    </div>
  );
}

function OnboardingCard({
  market,
  choice,
  direction,
  reducedMotion,
  showSwipeHint,
  onAnswer,
}: {
  market: Market;
  choice: Answer | undefined;
  direction: number;
  reducedMotion: boolean;
  showSwipeHint: boolean;
  onAnswer: (answer: Answer) => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const stopSwipeHint = useRef<() => void>(() => {});
  const isPresent = useIsPresent();
  const [dragging, setDragging] = useState(false);
  const [hinting, setHinting] = useState(false);
  const [dragOutcome, setDragOutcome] = useState<ReturnType<typeof outcomeFromOffset>>(null);
  const x = useMotionValue(0);
  const hintX = useMotionValue(0);
  const revealX = useTransform(() => x.get() + hintX.get());
  const yesOpacity = useTransform(revealX, [SWIPE_LABEL_REVEAL, SWIPE_DISTANCE], [0, 1]);
  const noOpacity = useTransform(revealX, [-SWIPE_DISTANCE, -SWIPE_LABEL_REVEAL], [1, 0]);
  const yesWidth = useTransform(revealX, (offset) => Math.max(0, offset));
  const noWidth = useTransform(revealX, (offset) => Math.max(0, -offset));
  const labelSize = useTransform(
    revealX,
    [-MARKET_SWIPE_MAX, -64, 0, 64, MARKET_SWIPE_MAX],
    [MARKET_SWIPE_LABEL_MAX, MARKET_SWIPE_LABEL_MIN, 0, MARKET_SWIPE_LABEL_MIN, MARKET_SWIPE_LABEL_MAX],
  );

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  useMotionValueEvent(hintX, "change", (offset) => setDragOutcome(outcomeFromOffset(offset)));

  useEffect(() => {
    if (!showSwipeHint || reducedMotion || !isPresent) return;
    let animation: ReturnType<typeof animate> | undefined;
    const timer = window.setTimeout(() => {
      const distance = SWIPE_DISTANCE + 12;
      setHinting(true);
      animation = animate(hintX, [0, distance, distance, 0, -distance, -distance, 0], {
        duration: 1.8,
        times: [0, 0.17, 0.29, 0.47, 0.65, 0.77, 1],
        ease: "easeInOut",
        onComplete: () => setHinting(false),
      });
    }, 500);
    const stop = () => {
      window.clearTimeout(timer);
      if (!animation) return;
      animation.stop();
      animation = undefined;
      hintX.set(0);
      setHinting(false);
    };
    stopSwipeHint.current = stop;
    return () => {
      stop();
      stopSwipeHint.current = () => {};
    };
  }, [hintX, isPresent, reducedMotion, showSwipeHint]);

  return (
    <>
      {(dragging || hinting) && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] text-black">
          <motion.div
            className="absolute inset-y-0 left-0 grid max-w-full place-items-center overflow-hidden whitespace-nowrap font-semibold leading-none"
            style={{ opacity: yesOpacity, width: yesWidth, fontSize: labelSize }}
          >
            Yes
          </motion.div>
          <motion.div
            className="absolute inset-y-0 right-0 grid max-w-full place-items-center overflow-hidden whitespace-nowrap font-semibold leading-none"
            style={{ opacity: noOpacity, width: noWidth, fontSize: labelSize }}
          >
            No
          </motion.div>
        </div>
      )}
      <motion.div className="pointer-events-none absolute inset-0 z-10" style={{ x: hintX }}>
        <motion.article
          className={`pointer-events-auto absolute inset-0 touch-pan-y select-none overflow-hidden ${MARKET_CARD_RADIUS} ${MARKET_MEDIA_CARD} ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
          style={{ x }}
          drag="x"
          dragConstraints={{ left: -MARKET_SWIPE_MAX, right: MARKET_SWIPE_MAX }}
          dragElastic={0.12}
          dragMomentum={false}
          dragSnapToOrigin
          onPointerDownCapture={() => stopSwipeHint.current()}
          onDragStart={() => setDragging(true)}
          onDrag={() => setDragOutcome(outcomeFromOffset(x.get()))}
          onDragEnd={(_, { offset, velocity }) => {
            setDragging(false);
            setDragOutcome(null);
            if (Math.abs(offset.x) < SWIPE_DISTANCE &&
              (Math.abs(offset.x) < 22 || Math.sign(velocity.x) !== Math.sign(offset.x) || Math.abs(velocity.x) < SWIPE_VELOCITY)) return;
            playPress();
            onAnswer(offset.x > 0 ? "Yes" : "No");
          }}
          onKeyDown={(event) => {
            if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault();
              stopSwipeHint.current();
              playPress();
              onAnswer(event.key === "ArrowRight" ? "Yes" : "No");
            }
          }}
          custom={direction}
          variants={CARD_VARIANTS}
          initial={reducedMotion ? false : "enter"}
          animate="center"
          exit={reducedMotion ? { opacity: 0 } : "exit"}
          transition={{ duration: reducedMotion ? 0 : 0.24, ease: SHEET_EXIT_EASE }}
        >
          {market.video ? (
            <MarketVideoBg src={market.video} poster={market.thumb} active={isPresent} />
          ) : (
            <CardArtwork market={market} foreground />
          )}
          <MarketCardHeader
            category={market.category}
            question={market.question}
            heading="h1"
            headingRef={headingRef}
            immersive
          />
          <div className="relative z-[2] mt-auto grid grid-cols-2 gap-2.5">
            {(["Yes", "No"] as const).map((answer) => {
              const dragHighlighted = dragOutcome === answer;
              const tone = dragOutcome
                ? dragHighlighted ? "text-white" : MARKET_MEDIA_ACTION_MUTED
                : choice === answer ? "bg-white text-black" : MARKET_MEDIA_ACTION;
              const dragStyle = answer === "Yes"
                ? { backgroundColor: MARKET_COLORS.gain.accent, color: MARKET_COLORS.gain.onAccent }
                : { backgroundColor: MARKET_COLORS.loss.accent };

              return (
                <button
                  key={answer}
                  type="button"
                  aria-pressed={choice === answer}
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={() => onAnswer(answer)}
                  className={`${MARKET_CARD_ACTION} ${tone}`}
                  style={dragHighlighted ? dragStyle : undefined}
                >
                  {answer} {answer === "Yes" ? market.yesPercent : 100 - market.yesPercent}%
                </button>
              );
            })}
          </div>
        </motion.article>
      </motion.div>
    </>
  );
}

function PreparingCategories({ reducedMotion, onComplete }: { reducedMotion: boolean; onComplete: () => void }) {
  const [messageIndex, setMessageIndex] = useState(0);
  const message = PREPARING_MESSAGES[messageIndex];

  useEffect(() => {
    const messageDuration = PREPARING_DURATION / PREPARING_MESSAGES.length;
    const messageTimers = PREPARING_MESSAGES.slice(1).map((_, index) =>
      window.setTimeout(() => setMessageIndex(index + 1), messageDuration * (index + 1)),
    );
    const resultTimer = window.setTimeout(onComplete, PREPARING_DURATION);
    return () => {
      messageTimers.forEach((timer) => window.clearTimeout(timer));
      window.clearTimeout(resultTimer);
    };
  }, [onComplete]);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-10 px-5">
      <div aria-hidden="true" className="relative h-[176px] w-[132px]">
        {[3, 0, 1].map((cardIndex, depth) => {
          const front = depth === 2;
          const offset = (2 - depth) * 10;
          return (
            <motion.div
              key={cardIndex}
              className="absolute inset-0 overflow-hidden rounded-[22px] shadow-[0_12px_32px_rgba(0,0,0,0.18)]"
              initial={false}
              animate={reducedMotion ? { y: offset, scale: 1 - offset / 250 } : {
                y: [offset, offset + (front ? -10 : 6), offset],
                scale: [1 - offset / 250, 1.02 - offset / 250, 1 - offset / 250],
              }}
              transition={reducedMotion ? { duration: 0 } : { duration: 1.15, repeat: Infinity, delay: depth * 0.06, ease: "easeInOut" }}
            >
              <CardArtwork market={ONBOARDING_MARKETS[cardIndex].market} />
            </motion.div>
          );
        })}
      </div>
      <p role="status" className="sr-only">{message}</p>
      <div aria-hidden="true" className="min-h-8 text-center text-[23px] font-semibold leading-8 tracking-tight">
        {reducedMotion ? message : (
          <AnimatePresence initial={false} mode="wait">
            <motion.p
              key={message}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.16, ease: SHEET_EXIT_EASE }}
            >
              {message}
            </motion.p>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

export default function OnboardingFlow({
  onBack,
  onComplete,
}: {
  onBack: () => void;
  onComplete: (interests: Interest[]) => void;
}) {
  const reducedMotion = Boolean(useReducedMotion());
  const [step, setStep] = useState<"markets" | "preparing" | "results" | "edit">("markets");
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [interests, setInterests] = useState<Interest[]>([]);
  const [draft, setDraft] = useState<Interest[]>([]);
  const cardChanging = useRef(false);

  const showResults = useCallback(() => setStep("results"), []);

  useEffect(() => {
    if (step !== "markets") return;
    const next = ONBOARDING_MARKETS[index + 1]?.market;
    if (next && (next.topic !== "crypto" || next.backdrop)) {
      const image = new window.Image();
      image.src = next.backdrop ?? next.thumb;
    }
  }, [index, step]);

  function answer(choice: Answer) {
    if (cardChanging.current) return;
    cardChanging.current = true;
    const nextAnswers = [...answers];
    nextAnswers[index] = choice;
    setAnswers(nextAnswers);
    hapticTap();
    setDirection(choice === "Yes" ? 1 : choice === "No" ? -1 : 0);
    if (index === ONBOARDING_MARKETS.length - 1) {
      setInterests(suggestedInterests(nextAnswers));
    }
    setIndex(index + 1);
  }

  function back() {
    hapticTap();
    if (step === "edit") {
      setStep("results");
    } else if (step === "results") {
      cardChanging.current = false;
      setIndex(ONBOARDING_MARKETS.length - 1);
      setStep("markets");
    } else if (!cardChanging.current) {
      if (index === 0) {
        onBack();
      } else {
        cardChanging.current = true;
        setDirection(1);
        setIndex(index - 1);
      }
    }
  }

  const current = ONBOARDING_MARKETS[index]?.market;
  const progress = Math.min(index + 1, ONBOARDING_MARKETS.length);

  return (
    <motion.section
      aria-label="Get started"
      className="absolute inset-0 z-40 overflow-hidden bg-white"
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reducedMotion ? 0 : 0.24, ease: SHEET_EXIT_EASE }}
    >
      <AnimatePresence initial={false} mode="wait">
        <motion.div
          key={step}
          className="absolute inset-0 flex flex-col"
          initial={reducedMotion ? false : { opacity: 0, x: step === "edit" ? 40 : 0 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.22, ease: SHEET_EXIT_EASE }}
        >
          {step !== "preparing" && (
            <header className="relative mx-auto flex w-full max-w-[430px] shrink-0 items-center px-5 pb-3 pt-[max(16px,env(safe-area-inset-top))]">
              <button
                type="button"
                aria-label={step === "markets" && index === 0 ? "Back to welcome" : "Back"}
                onClick={back}
                className="grid size-10 place-items-center rounded-full bg-black/[0.06] transition-transform motion-safe:active:scale-95"
              >
                <SheetBackIcon className="size-5" />
              </button>
              {step === "markets" && (
                <div
                  role="progressbar"
                  aria-label="Onboarding markets"
                  aria-valuemin={0}
                  aria-valuemax={ONBOARDING_MARKETS.length}
                  aria-valuenow={progress}
                  aria-valuetext={`Market ${progress} of ${ONBOARDING_MARKETS.length}`}
                  className="absolute left-1/2 flex h-6 -translate-x-1/2 items-center gap-1.5"
                >
                  {ONBOARDING_MARKETS.map(({ market }, position) => (
                    <span key={market.id} aria-hidden="true" className={`w-[3px] rounded-full transition-[height,background-color] motion-reduce:transition-none ${position === index ? "h-5 bg-black" : position < index ? "h-3 bg-black/55" : "h-3 bg-black/15"}`} />
                  ))}
                </div>
              )}
            </header>
          )}

          {step === "markets" && (
            <>
              <div className="relative mx-auto mt-3 flex min-h-0 w-full max-w-[430px] flex-1 items-center px-4">
                <div className="relative h-full max-h-[504px] w-full">
                  <AnimatePresence mode="wait" custom={direction} onExitComplete={() => {
                    if (current) cardChanging.current = false;
                    else setStep("preparing");
                  }}>
                    {current && (
                      <OnboardingCard
                        key={current.id}
                        market={current}
                        choice={answers[index]}
                        direction={direction}
                        reducedMotion={reducedMotion}
                        showSwipeHint={index === 0 && answers.length === 0}
                        onAnswer={answer}
                      />
                    )}
                  </AnimatePresence>
                </div>
              </div>
              <footer className="relative flex shrink-0 justify-center px-5 pb-[max(36px,calc(env(safe-area-inset-bottom)_+_16px))] pt-4">
                <button
                  type="button"
                  onClick={() => answer("Skip")}
                  className="min-h-11 rounded-[16px] bg-black/[0.06] px-8 text-base font-semibold transition-transform motion-safe:active:scale-95"
                >
                  Skip
                </button>
              </footer>
            </>
          )}

          {step === "preparing" && <PreparingCategories reducedMotion={reducedMotion} onComplete={showResults} />}

          {step === "results" && (
            <>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                <div className="mx-auto flex min-h-full max-w-[430px] flex-col items-center justify-center px-6 py-7 text-center">
                  <p className="text-base font-medium text-black/45">Great job!</p>
                  <h1 ref={focusHeading} tabIndex={-1} className="mt-3 text-balance text-[32px] font-semibold leading-[1.1] tracking-tight outline-none">
                    {interests.length ? "These topics look like a good fit" : "Make the feed yours"}
                  </h1>
                  {interests.length ? (
                    <ul className={`mt-6 flex items-center justify-center gap-2.5 ${interests.length <= 3 ? "flex-col" : "flex-wrap"}`}>
                      {interests.map((interest, position) => (
                        <motion.li
                          key={interest}
                          initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.92 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ duration: reducedMotion ? 0 : 0.3, delay: reducedMotion ? 0 : position * 0.045, ease: SHEET_EXIT_EASE }}
                          className={`flex items-center gap-3 rounded-[22px] bg-black/[0.06] font-semibold ${interests.length <= 3 ? "px-6 py-3 text-[27px]" : "px-4 py-2.5 text-[18px]"}`}
                        >
                          <span aria-hidden="true">{INTERESTS[interest].icon}</span>
                          {INTERESTS[interest].label}
                        </motion.li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm text-black/55">Choose the categories you’d like to see first.</p>
                  )}
                </div>
              </div>
              <footer className="mx-auto flex w-full max-w-[430px] shrink-0 flex-col gap-2.5 px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-2">
                <button type="button" onClick={() => onComplete(interests)} className={PRIMARY_BUTTON}>Let me in</button>
                <button type="button" onClick={() => {
                  setDraft(interests);
                  setStep("edit");
                }} className={GHOST_BUTTON}>Edit categories</button>
              </footer>
            </>
          )}

          {step === "edit" && (
            <>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                <div className="mx-auto max-w-[430px] px-5 pb-6 pt-8 text-center">
                  <h1 ref={focusHeading} tabIndex={-1} className="text-balance text-[36px] font-semibold leading-[1.1] tracking-tight outline-none">What are you interested in?</h1>
                  <div className="mt-7 flex flex-wrap justify-center gap-2" role="group" aria-label="Categories">
                    {INTEREST_IDS.map((interest) => {
                      const selected = draft.includes(interest);
                      const { icon, label } = INTERESTS[interest];
                      return (
                        <button
                          key={interest}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setDraft((current) => current.includes(interest)
                            ? current.filter((entry) => entry !== interest)
                            : [...current, interest])}
                          className={`flex min-h-11 items-center gap-2 rounded-[16px] px-3.5 text-[15px] font-semibold transition-[background-color,color,transform] motion-safe:active:scale-95 ${selected ? "bg-black text-white" : "bg-black/[0.08] text-black"}`}
                        >
                          <span aria-hidden="true" className="text-lg">{icon}</span>{label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              <footer className="mx-auto w-full max-w-[430px] shrink-0 px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-2">
                <button type="button" onClick={() => {
                  setInterests(draft);
                  setStep("results");
                }} className={PRIMARY_BUTTON}>Save interests</button>
              </footer>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </motion.section>
  );
}
