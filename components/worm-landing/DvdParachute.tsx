"use client";

import { useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef } from "react";
import styles from "./DvdParachute.module.css";
import ChromeCrateModel from "./ChromeCrateModel";

/** DVD-style bouncing airdrop parachute. */
export default function DvdParachute({ chromeCrate = false }: { chromeCrate?: boolean }) {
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
    const stationary = chromeCrate && reduceMotion;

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
  }, [reduceMotion, chromeCrate]);

  return (
    <span
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute left-0 top-0 z-[40] will-change-transform"
    >
      <span className={`relative block ${styles.rig}`}>
        {chromeCrate ? <ChromeCrateModel /> : (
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
