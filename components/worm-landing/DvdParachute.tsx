"use client";

import { useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./DvdParachute.module.css";
import { canopyPanels, suspensionLines } from "./parachuteMesh";

const crateFaces = ["front", "right", "back", "left", "top", "bottom"] as const;

function WoodenAirdrop({ reducedMotion }: { reducedMotion: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [model, setModel] = useState<"loading" | "ready" | "fallback">("loading");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let active = true;
    let dispose: (() => void) | undefined;
    setModel("loading");

    void import("./realisticParachute").then(({ mountRealisticParachute }) => {
      if (!active) return;
      dispose = mountRealisticParachute(canvas, reducedMotion, () => {
        dispose?.();
        dispose = undefined;
        if (active) setModel("fallback");
      });
      setModel("ready");
    }).catch(() => {
      if (active) setModel("fallback");
    });

    return () => {
      active = false;
      dispose?.();
    };
  }, [reducedMotion]);

  return (
    <span className={styles.modelFrame} data-model={model}>
      <canvas ref={canvasRef} className={styles.renderCanvas} data-ready={model === "ready"} />
      {model === "fallback" && (
        <span className={styles.perspective}>
          <span className={styles.assembly}>
            {suspensionLines.map((style) => <span key={style.transform} className={styles.rope} style={style} />)}
            {canopyPanels.map((style) => <span key={style.transform} className={styles.panel} style={style} />)}
            <span className={styles.crateStage}>
              <span className={styles.crate}>
                {crateFaces.map((face) => (
                  <span key={face} className={`${styles.face} ${styles[face]}`}>
                    {(face === "front" || face === "back") && <span className={styles.question}>?</span>}
                  </span>
                ))}
              </span>
            </span>
          </span>
        </span>
      )}
    </span>
  );
}

/** DVD-style bouncing airdrop parachute. */
export default function DvdParachute({ woodenCrate = false }: { woodenCrate?: boolean }) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const root = el?.parentElement;
    if (!el || !root) return;

    const speed = reduceMotion ? 42 : 126;
    const vySpeed = speed * 0.85;
    let vx = Math.random() > 0.5 ? speed : -speed;
    let vy = Math.random() > 0.5 ? vySpeed : -vySpeed;
    let x = 0;
    let y = 0;
    let maxX = 0;
    let maxY = 0;
    let frame = 0;
    let previousTime: number | undefined;
    const stationary = woodenCrate && reduceMotion;

    const paint = () => {
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const measure = () => {
      maxX = Math.max(0, root.clientWidth - el.offsetWidth);
      maxY = Math.max(0, root.clientHeight - el.offsetHeight);
      x = stationary ? maxX * 0.84 : Math.min(x, maxX);
      y = stationary ? maxY * 0.24 : Math.min(y, maxY);
      paint();
    };

    measure();
    if (!stationary) {
      x = Math.random() * maxX;
      y = Math.random() * maxY;
      paint();
    }

    const tick = (now: number) => {
      const elapsed = Math.min((now - (previousTime ?? now)) / 1000, 0.04);
      previousTime = now;
      x += vx * elapsed;
      y += vy * elapsed;
      if (x < 0 || x > maxX) {
        x = Math.max(0, Math.min(x, maxX));
        vx = x === 0 ? Math.abs(vx) : -Math.abs(vx);
      }
      if (y < 0 || y > maxY) {
        y = Math.max(0, Math.min(y, maxY));
        vy = y === 0 ? Math.abs(vy) : -Math.abs(vy);
      }
      paint();
      frame = window.requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(measure);
    resize.observe(root);
    resize.observe(el);
    if (!stationary) frame = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frame);
      resize.disconnect();
    };
  }, [reduceMotion, woodenCrate]);

  return (
    <span
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute left-0 top-0 z-[40] will-change-transform"
    >
      <span className={`relative block ${styles.rig}`}>
        {woodenCrate ? <WoodenAirdrop reducedMotion={Boolean(reduceMotion)} /> : (
          <Image
            src="/worm/parachute.png"
            alt=""
            width={840}
            height={991}
            sizes="(max-width: 639px) 110px, 128px"
            draggable={false}
            className="block h-auto w-[110px] select-none sm:w-[128px]"
          />
        )}
      </span>
    </span>
  );
}
