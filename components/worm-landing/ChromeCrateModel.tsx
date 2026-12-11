"use client";

import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type AnimationEvent, type MouseEvent, type Ref } from "react";
import { BROWSE_CATEGORY_ARTWORK } from "@/components/worm-app-3/browseCategories";
import { playPress, playPreset, type Preset } from "@/lib/sfx";
import CategoryConfetti, { createConfettiBurst, type ConfettiBurst } from "./CategoryConfetti";
import styles from "./DvdParachute.module.css";
import { canopyPanels, suspensionLines } from "./parachuteMesh";

const crateFaces = ["front", "right", "back", "left", "top", "bottom"] as const;

// Toss by Bencho, Copyright (c) 2026 Lorenzo Cabra (MIT).
// https://github.com/cabralorenzo/bencho/blob/main/sounds/sounds.ts
const TOSS_SOUND: Preset = {
  masterGain: 1,
  layers: [
    {
      kind: "noise",
      filterType: "bandpass",
      filterFrequency: 1100,
      filterQ: 0.8,
      sustained: true,
      sweep: { frequency: 520, duration: 0.17 },
      offset: 0.005,
      attack: 0.04,
      decay: 0.13,
      peak: 0.03,
      linearAttack: true,
      endGain: 0.0001,
    },
  ],
};

export type ChromeCrateSpinHandle = {
  spin: (onComplete?: () => void) => void;
};

type ChromeCrateModelProps = {
  standalone?: boolean;
  interactive?: boolean;
  className?: string;
  onReady?: () => void;
  spinOnReady?: boolean;
  spinRef?: Ref<ChromeCrateSpinHandle>;
};

export default function ChromeCrateModel({
  standalone = false,
  interactive = true,
  className,
  onReady,
  spinOnReady = false,
  spinRef,
}: ChromeCrateModelProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const turn = useMotionValue(0);
  const tapped = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [model, setModel] = useState<"loading" | "ready" | "fallback">("loading");
  const modelVisible = model !== "loading";
  const [bursts, setBursts] = useState<ConfettiBurst[]>([]);
  const nextBurst = useRef(0);

  const spin = useCallback((onComplete?: () => void) => {
    tapped.current = true;
    if (reducedMotion) {
      onComplete?.();
      return;
    }

    playPreset(TOSS_SOUND);
    animate(turn, turn.get() + 360, {
      duration: 0.85,
      ease: [0.22, 0.72, 0.24, 1],
      onComplete,
    });
  }, [reducedMotion, turn]);

  useImperativeHandle(spinRef, () => ({ spin }), [spin]);

  useEffect(() => {
    if (!standalone || !interactive || reducedMotion) return;
    for (const artwork of BROWSE_CATEGORY_ARTWORK) {
      const image = new window.Image();
      image.src = artwork;
    }
  }, [standalone, interactive, reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let active = true;
    let dispose: (() => void) | undefined;
    setModel("loading");

    void import("./realisticParachute").then(({ mountChromeCrate }) => {
      if (!active) return;
      dispose = mountChromeCrate(canvas, reducedMotion, () => {
        dispose?.();
        dispose = undefined;
        if (active) setModel("fallback");
      }, standalone, () => turn.get());
      setModel("ready");
    }).catch(() => {
      if (active) setModel("fallback");
    });

    return () => {
      active = false;
      dispose?.();
      turn.jump(0);
    };
  }, [reducedMotion, standalone, turn]);

  useEffect(() => {
    if (model !== "loading") onReady?.();
  }, [model, onReady]);

  useEffect(() => {
    if (!standalone || !spinOnReady || !modelVisible || reducedMotion || tapped.current) return;

    const spin = animate(turn, [0, 360], {
      duration: 1.05,
      ease: [0.35, 0, 0.25, 1],
    });
    return () => spin.stop();
  }, [standalone, spinOnReady, modelVisible, reducedMotion, turn]);

  const finishBurst = useCallback((burstId: number) => {
    setBursts((current) => current.filter(({ id }) => id !== burstId));
  }, []);

  function spinOnReveal(event: AnimationEvent<HTMLElement>) {
    if (reducedMotion || event.target !== event.currentTarget) return;

    const reveal = event.currentTarget.getAnimations().find(
      (animation) => animation instanceof CSSAnimation && animation.animationName === event.animationName,
    );
    const duration = reveal?.effect?.getComputedTiming().activeDuration;
    if (typeof duration !== "number" || duration <= 0) return;

    animate(turn, turn.get() + 360, {
      duration: duration / 1000,
      ease: [0.35, 0, 0.25, 1],
    });
  }

  function spinCube(event: MouseEvent<HTMLButtonElement>) {
    if (reducedMotion) return;
    if (event.detail === 0) playPress();
    spin();
    const burst = createConfettiBurst(nextBurst.current++, event.currentTarget);
    setBursts((current) => [...current.slice(-2), burst]);
  }

  const crateModel = (
    <span className={standalone ? `${styles.modelFrame} ${styles.standalone}` : styles.modelFrame} data-model={model} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.renderCanvas} data-ready={model === "ready"} />
      {model === "fallback" && (
        <span className={styles.perspective}>
          <span className={styles.assembly}>
            {standalone ? null : (
              <>
                {suspensionLines.map((style) => <span key={style.transform} className={styles.rope} style={style} />)}
                {canopyPanels.map((style) => <span key={style.transform} className={styles.panel} style={style} />)}
              </>
            )}
            <span className={styles.crateStage}>
              <motion.span className="block size-full [transform-style:preserve-3d]" style={{ rotateY: turn }}>
                <span className={styles.crate}>
                  {crateFaces.map((face) => (
                    <span key={face} className={`${styles.face} ${styles[face]}`}>
                      {(standalone || face === "front" || face === "back") && <span className={styles.question}>?</span>}
                    </span>
                  ))}
                </span>
              </motion.span>
            </span>
          </span>
        </span>
      )}
    </span>
  );

  if (!standalone) return crateModel;
  if (!interactive) {
    return <span className={className} onAnimationStart={spinOnReveal}>{crateModel}</span>;
  }

  return (
    <>
      <button
        type="button"
        aria-label="Spin chrome cube"
        className="mx-auto block cursor-pointer touch-manipulation select-none rounded-2xl transition-transform duration-200 ease-out active:scale-90 active:duration-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141416] motion-reduce:transition-none"
        onAnimationStart={spinOnReveal}
        onPointerDown={(event) => {
          if (event.isPrimary && event.button === 0) playPress();
        }}
        onClick={spinCube}
      >
        {crateModel}
      </button>
      {reducedMotion ? null : bursts.map((burst) => (
        <CategoryConfetti key={burst.id} burst={burst} onComplete={finishBurst} />
      ))}
    </>
  );
}
