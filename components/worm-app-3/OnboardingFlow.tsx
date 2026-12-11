"use client";

import { GlimmScope, type GlimmScopeHandle } from "glimm/react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import ChromeCrateModel, { type ChromeCrateSpinHandle } from "@/components/worm-landing/ChromeCrateModel";
import CategoryConfetti, { createConfettiBurst, type ConfettiBurst } from "@/components/worm-landing/CategoryConfetti";
import { positionSuccessPalette, positionSuccessSweep } from "@/components/playground/projects/api/PositionSuccess";
import { SheetBackIcon } from "@/components/playground/projects/api/ui";
import { hapticTap, hapticSuccess } from "@/lib/haptics";
import { INTEREST_IDS, INTERESTS, type Interest } from "./onboardingTopics";
import { SHEET_EXIT_EASE } from "./sheetMotion";
import { playTradeSuccess } from "./tradeSounds";

const primaryButton = "flex min-h-[52px] w-full items-center justify-center rounded-[18px] bg-black px-4 text-base font-semibold text-white transition-transform motion-safe:active:scale-[0.96] disabled:bg-black/15 disabled:text-black/45";
const heading = "text-balance text-[clamp(28px,5.5vh,40px)] font-semibold leading-[1.05] tracking-[-0.04em]";
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const tapsToOpen = 3;

export default function OnboardingFlow({ reward, initialInterests, onOpen, onBack, onComplete }: {
  reward: number | null;
  initialInterests: readonly Interest[];
  onOpen: () => void;
  onBack: () => void;
  onComplete: (interests: Interest[]) => void;
}) {
  const reducedMotion = useReducedMotion();
  const screenEnterDuration = reducedMotion ? 0 : 0.28;
  const openButtonDelay = screenEnterDuration + 1;
  const [step, setStep] = useState<"box" | "reward" | "categories">("box");
  const [interests, setInterests] = useState<Interest[]>(() => [...initialInterests]);
  const [boxTaps, setBoxTaps] = useState(0);
  const [crateReady, setCrateReady] = useState(false);
  const [bursts, setBursts] = useState<ConfettiBurst[]>([]);
  const opening = boxTaps >= tapsToOpen;
  const rewardCount = useMotionValue(reward ?? 0);
  const formattedRewardCount = useTransform(rewardCount, (value) => dollars.format(Math.round(value)));
  const screenRef = useRef<HTMLElement>(null);
  const boxButtonRef = useRef<HTMLButtonElement>(null);
  const crateSpinRef = useRef<ChromeCrateSpinHandle>(null);
  const scopeRef = useRef<GlimmScopeHandle>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const showCrate = useCallback(() => setCrateReady(true), []);
  const finishBurst = useCallback((id: number) => {
    setBursts((current) => current.filter((burst) => burst.id !== id));
  }, []);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => {
    if (step !== "reward" || reward === null || rewardCount.get() === reward) return;
    if (reducedMotion) {
      rewardCount.jump(reward);
      return;
    }

    const count = animate(rewardCount, reward, { delay: screenEnterDuration, duration: 0.9, ease: "easeOut" });
    return () => count.stop();
  }, [step, reward, rewardCount, reducedMotion, screenEnterDuration]);

  function openBox() {
    if (opening) return;

    const nextTap = boxTaps + 1;
    setBoxTaps(nextTap);
    const frame = screenRef.current;
    const box = boxButtonRef.current;
    if (!reducedMotion && box && frame) {
      const burst = createConfettiBurst(boxTaps, box, frame);
      setBursts((current) => [...current, burst]);
    }

    if (nextTap < tapsToOpen) {
      hapticTap();
      crateSpinRef.current?.spin();
      return;
    }

    if (crateSpinRef.current) crateSpinRef.current.spin(revealReward);
    else revealReward();
  }

  function revealReward() {
    onOpen();
    const reveal = () => {
      hapticSuccess();
      playTradeSuccess();
      setStep("reward");
    };
    if (reducedMotion || !scopeRef.current) reveal();
    else scopeRef.current.play({ change: reveal });
  }

  function goBack() {
    hapticTap();
    if (step === "box") onBack();
    else if (step === "categories") setStep("reward");
    else {
      setBoxTaps(0);
      setCrateReady(false);
      setBursts([]);
      rewardCount.jump(0);
      setStep("box");
    }
  }

  return (
    <section ref={screenRef} aria-label="Get started" className="absolute inset-0 overflow-hidden bg-white">
      <GlimmScope ref={scopeRef} {...positionSuccessSweep} palette={positionSuccessPalette} brightness={1} pageEffect={false}>
        <motion.div
          key={step}
          className="absolute inset-0 mx-auto flex w-full max-w-[430px] flex-col bg-white px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-[max(16px,env(safe-area-inset-top))]"
          initial={reducedMotion ? false : { opacity: 0, x: step === "categories" ? 16 : 0 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: screenEnterDuration, ease: SHEET_EXIT_EASE }}
        >
          <button
            type="button"
            aria-label={step === "box" ? "Back to welcome" : step === "reward" ? "Back to mystery box" : "Back to reward"}
            disabled={step === "box" && opening}
            onClick={goBack}
            className={`z-10 grid size-10 shrink-0 place-items-center rounded-full bg-black/[0.06] disabled:opacity-40 ${step === "reward" ? "absolute left-5 top-[max(16px,env(safe-area-inset-top))]" : "relative"}`}
          >
            <SheetBackIcon className="size-5" />
          </button>
          {step === "box" ? (
            <>
              <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[clamp(12px,4vh,40px)] py-2 text-center">
                <h1 ref={headingRef} tabIndex={-1} className={heading}>A mystery box just dropped!</h1>
                <button
                  ref={boxButtonRef}
                  type="button"
                  aria-label="Open mystery box"
                  disabled={opening}
                  onClick={openBox}
                  className="relative grid max-h-[45svh] shrink-0 touch-manipulation place-items-center rounded-[26px] transition-transform motion-safe:active:scale-95 [--standalone-crate-scale:1.5] min-[360px]:[--standalone-crate-scale:1.8] [@media(max-height:650px)]:[--standalone-crate-scale:1.25]"
                >
                  <motion.span
                    className="block"
                    initial={reducedMotion ? false : { y: 40 }}
                    animate={{ y: reducedMotion || crateReady ? 0 : 40 }}
                    transition={{ duration: 0.55, ease: SHEET_EXIT_EASE }}
                  >
                    <ChromeCrateModel standalone interactive={false} spinOnReady spinRef={crateSpinRef} className="block" onReady={showCrate} />
                  </motion.span>
                </button>
              </div>
              <span role="status" className="sr-only">
                {boxTaps > 0 && !opening ? `${tapsToOpen - boxTaps} more ${boxTaps === 1 ? "taps" : "tap"} to open` : ""}
              </span>
              <motion.button
                type="button"
                disabled={opening}
                onClick={openBox}
                className={`relative z-10 touch-manipulation ${primaryButton}`}
                initial={{ opacity: 0, visibility: "hidden" }}
                animate={{ opacity: 1, visibility: "visible" }}
                transition={{
                  opacity: { delay: openButtonDelay, duration: reducedMotion ? 0 : 0.35, ease: SHEET_EXIT_EASE },
                  visibility: { delay: openButtonDelay, duration: 0 },
                }}
              >
                Tap to open
              </motion.button>
            </>
          ) : step === "reward" && reward !== null ? (
            <>
              <motion.div
                className="relative flex min-h-0 flex-1 flex-col items-center justify-center gap-3 text-center"
                initial={reducedMotion ? false : { y: 52, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{
                  delay: screenEnterDuration,
                  duration: reducedMotion ? 0 : 0.5,
                  ease: [0.28, 0, 0.2, 1],
                }}
              >
                <h1 ref={headingRef} tabIndex={-1} className="text-[clamp(60px,12vh,96px)] font-semibold leading-none tracking-[-0.06em] tabular-nums">
                  <span className="sr-only">{dollars.format(reward)}</span>
                  <motion.span aria-hidden="true">{reducedMotion ? dollars.format(reward) : formattedRewardCount}</motion.span>
                </h1>
                <p className="text-lg font-medium text-black/60">Added to your balance</p>
              </motion.div>
              <button
                type="button"
                onClick={() => {
                  rewardCount.jump(reward);
                  setBursts([]);
                  setStep("categories");
                }}
                className={`relative ${primaryButton}`}
              >
                Continue
              </button>
            </>
          ) : (
            <>
              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain text-center">
                <div className="my-auto py-6">
                  <h1 ref={headingRef} tabIndex={-1} className={heading}>What are you interested in?</h1>
                  <div className="mt-7 flex flex-wrap justify-center gap-2" role="group" aria-label="Categories">
                    {INTEREST_IDS.map((interest) => {
                      const { icon, label } = INTERESTS[interest];
                      const selected = interests.includes(interest);
                      return (
                        <button
                          key={interest}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setInterests((current) => selected
                            ? current.filter((entry) => entry !== interest)
                            : [...current, interest])}
                          className={`flex min-h-11 items-center gap-2 rounded-[16px] px-3.5 text-[15px] font-semibold transition-[background-color,color,transform] motion-safe:active:scale-95 ${selected ? "bg-black text-white" : "bg-black/[0.08] text-black"}`}
                        >
                          <span aria-hidden="true">{icon}</span>{label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              <button type="button" onClick={() => onComplete(interests)} className={primaryButton}>Continue</button>
            </>
          )}
        </motion.div>
      </GlimmScope>
      {bursts.map((burst) => <CategoryConfetti key={burst.id} burst={burst} onComplete={finishBurst} />)}
    </section>
  );
}
