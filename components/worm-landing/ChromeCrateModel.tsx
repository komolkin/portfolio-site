"use client";

import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import styles from "./DvdParachute.module.css";
import { canopyPanels, suspensionLines } from "./parachuteMesh";

const crateFaces = ["front", "right", "back", "left", "top", "bottom"] as const;

export default function ChromeCrateModel({ standalone = false }: { standalone?: boolean }) {
  const reducedMotion = Boolean(useReducedMotion());
  const turn = useMotionValue(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [model, setModel] = useState<"loading" | "ready" | "fallback">("loading");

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

  function spinCube() {
    if (reducedMotion) return;
    animate(turn, turn.get() + 360, {
      duration: 0.85,
      ease: [0.22, 0.72, 0.24, 1],
    });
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

  return standalone ? (
    <button
      type="button"
      aria-label="Spin chrome cube"
      className="mx-auto block cursor-pointer touch-manipulation select-none rounded-2xl transition-transform duration-200 ease-out active:scale-90 active:duration-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141416] motion-reduce:transition-none"
      onClick={spinCube}
    >
      {crateModel}
    </button>
  ) : crateModel;
}
