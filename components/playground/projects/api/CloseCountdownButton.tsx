"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import CloseIcon from "@/components/worm-app-3/CloseIcon";

const SUCCESS_AUTO_CLOSE_MS = 5000;
const CLOSE_RING_SIZE = 40;
const CLOSE_RING_STROKE = 2.25;

export default function CloseCountdownButton({
  light,
  onClose,
}: {
  light: boolean;
  onClose: () => void;
}) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const id = window.setTimeout(() => onCloseRef.current(), SUCCESS_AUTO_CLOSE_MS);
    return () => window.clearTimeout(id);
  }, []);

  const radius = (CLOSE_RING_SIZE - CLOSE_RING_STROKE) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <button
      type="button"
      aria-label="Close"
      onClick={onClose}
      className={`relative flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-md transition-colors ${
        light
          ? "bg-black/[0.06] text-black/70 hover:bg-black/[0.1] hover:text-black"
          : "bg-white/[0.1] text-white/85 hover:bg-white/[0.16] hover:text-white"
      }`}
    >
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0 -rotate-90"
        width={CLOSE_RING_SIZE}
        height={CLOSE_RING_SIZE}
        viewBox={`0 0 ${CLOSE_RING_SIZE} ${CLOSE_RING_SIZE}`}
      >
        <circle
          cx={CLOSE_RING_SIZE / 2}
          cy={CLOSE_RING_SIZE / 2}
          r={radius}
          fill="none"
          stroke={light ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.14)"}
          strokeWidth={CLOSE_RING_STROKE}
        />
        <circle
          cx={CLOSE_RING_SIZE / 2}
          cy={CLOSE_RING_SIZE / 2}
          r={radius}
          fill="none"
          stroke={light ? "#111111" : "#FFFFFF"}
          strokeWidth={CLOSE_RING_STROKE}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
          className="trade-close-ring"
          style={
            {
              ["--close-ring-length"]: circumference,
              animationDuration: `${SUCCESS_AUTO_CLOSE_MS}ms`,
            } as CSSProperties
          }
        />
      </svg>
      <CloseIcon className="relative z-[1] h-4 w-4" />
      <style>{`
        @keyframes trade-close-ring {
          from { stroke-dashoffset: var(--close-ring-length); }
          to { stroke-dashoffset: 0; }
        }
        .trade-close-ring {
          animation-name: trade-close-ring;
          animation-timing-function: linear;
          animation-fill-mode: forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .trade-close-ring {
            animation: none !important;
            stroke-dashoffset: 0 !important;
          }
        }
      `}</style>
    </button>
  );
}
