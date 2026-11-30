"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode, type Ref } from "react";
import { accentPair } from "glimm";
import type { GlimmScopeProps } from "glimm/react";
import { allo, instrumentSans } from "@/lib/fonts";
import CloseIcon from "@/components/worm-app-3/CloseIcon";
import ShareIcon from "@/components/worm-app-3/ShareIcon";
import { MARKET_COLORS } from "@/components/worm-app-3/marketColors";

export const positionSuccessSweep = {
  direction: "btt",
  origin: [0.5, 1],
  originOffset: [0, 16],
  curve: 0.12,
  span: 1,
  fade: [0.08, 0.7],
  sweepMs: 1500,
  gatherMs: 420,
  peakAlpha: 1.05,
  bandTight: 22,
  style: { position: "absolute", inset: 0, width: "100%", height: "100%" },
} satisfies Omit<GlimmScopeProps, "children">;

export const positionSuccessPalette = accentPair(MARKET_COLORS.gain.accent, "#6B4EFF");

const SUCCESS_AUTO_CLOSE_MS = 5000;
const CLOSE_RING_SIZE = 40;
const CLOSE_RING_STROKE = 2.25;

function CloseCountdownButton({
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
    </button>
  );
}

export default function PositionSuccess({
  light = true,
  glow,
  title,
  cost,
  detailLabel,
  detail,
  payout,
  onClose,
  onShare,
  shareLabel = "Share",
  shareNote,
  scrollRef,
  children,
}: {
  light?: boolean;
  glow?: string;
  title: string;
  cost: string;
  detailLabel: string;
  detail: string;
  payout: string;
  onClose: () => void;
  onShare: () => void;
  shareLabel?: string;
  shareNote?: string;
  scrollRef?: Ref<HTMLDivElement>;
  children: ReactNode;
}) {
  const ink = light ? "text-black" : "text-white";
  const muted = light ? "text-black/55" : "text-white/60";
  const appFont = light ? allo.className : instrumentSans.className;

  return (
    <div className="relative flex h-full min-h-0 flex-col">
      <div className={`relative z-[3] flex shrink-0 items-center justify-end px-4 ${light ? "pt-1" : "pt-[38px]"}`}>
        <CloseCountdownButton light={light} onClose={onClose} />
      </div>
      <div
        ref={scrollRef}
        data-sheet-scroll
        className="relative z-[3] flex h-full min-h-0 flex-1 flex-col items-center overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden overscroll-contain px-6 pb-9 text-center"
      >
        <div className="flex w-full min-h-full flex-1 flex-col items-center">
          <h2 className={`text-[34px] font-semibold tracking-[-0.03em] animate-[trade-success-fade_0.5s_cubic-bezier(0.32,0.72,0,1)_0.15s_both] motion-reduce:animate-none ${light ? ink : "mt-4 text-white [text-shadow:0_0_24px_rgba(255,255,255,0.35)]"}`}>
            {title}
          </h2>
          <div className="mt-7 w-full max-w-[300px] animate-[predict-card-in_0.65s_cubic-bezier(0.32,0.72,0,1)_0.25s_both] motion-reduce:animate-none">
            <div
              className={`flex flex-col items-center rounded-[28px] px-4 pb-4 pt-6 ${light ? "bg-white shadow-[0_16px_40px_rgba(0,0,0,0.08)]" : "shadow-[0_20px_60px_rgba(0,0,0,0.45)]"}`}
              style={{
                background: light
                  ? "radial-gradient(120% 70% at 50% 0%, rgba(107, 78, 255, 0.1) 0%, rgba(107, 78, 255, 0) 55%), #fff"
                  : `radial-gradient(120% 70% at 50% 0%, rgba(140, 150, 255, 0.16) 0%, rgba(140, 150, 255, 0) 55%), linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(${glow}, 0.16) 100%)`,
              }}
            >
              {children}
              <dl className={`mt-5 w-full rounded-[18px] px-4 py-3.5 text-left ${light ? "bg-black/[0.04]" : "bg-white/[0.06]"}`}>
                <div className="flex items-center justify-between text-[12px]">
                  <dt className={muted}>Cost</dt>
                  <dd className={`font-semibold tabular-nums ${ink}`}>{cost}</dd>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[12px]">
                  <dt className={muted}>{detailLabel}</dt>
                  <dd className={`font-semibold tabular-nums ${ink}`}>{detail}</dd>
                </div>
                <div className={`mt-3 flex items-end justify-between gap-2 border-t pt-3 ${light ? "border-black/[0.08]" : "border-white/[0.1]"}`}>
                  <dt className={`shrink-0 pb-1.5 text-[16px] font-medium ${muted}`}>To win</dt>
                  <dd className={`text-[44px] font-semibold leading-none tracking-tight ${ink} ${appFont}`}>{payout}</dd>
                </div>
              </dl>
            </div>
          </div>
          <div className="mt-auto w-full pt-8 animate-[trade-success-fade_0.5s_cubic-bezier(0.32,0.72,0,1)_0.45s_both] motion-reduce:animate-none">
            <button
              type="button"
              onClick={onShare}
              className={`mx-auto flex h-[52px] w-[min(100%,220px)] items-center justify-center gap-2 rounded-[18px] text-[16px] font-semibold transition-[transform,colors] duration-150 ease-out active:scale-[0.94] ${light ? "bg-black text-white hover:bg-black/90" : "bg-white text-black hover:bg-white/90"}`}
            >
              <ShareIcon className="size-5 shrink-0" />
              {shareLabel}
            </button>
            {shareNote && (
              <p className={`mx-auto mt-3 max-w-[250px] text-center text-[14px] leading-snug ${light ? "text-black/50" : "text-white/60"}`}>
                {shareNote}
              </p>
            )}
          </div>
        </div>
      </div>
      <style>{`
        @keyframes predict-card-in {
          from { opacity: 0; transform: translateY(24px) scale(0.94); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes trade-success-fade {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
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
    </div>
  );
}
