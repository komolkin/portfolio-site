"use client";

import type { ReactNode, Ref } from "react";
import { accentPair } from "glimm";
import type { GlimmScopeProps } from "glimm/react";
import { MARKET_COLORS } from "@/components/worm-app-3/marketColors";
import CloseCountdownButton from "./CloseCountdownButton";
import { SuccessReceipt } from "./SuccessReceipt";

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

export default function PositionSuccess({
  light = true,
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

  return (
    <div className="relative flex h-full min-h-0 flex-col">
      <div className={`relative z-[3] flex shrink-0 items-center justify-end px-4 ${light ? "pt-1" : "pt-[38px]"}`}>
        <CloseCountdownButton light={light} onClose={onClose} />
      </div>
      <div
        ref={scrollRef}
        data-sheet-scroll
        className="relative z-[3] flex h-full min-h-0 flex-1 flex-col items-center overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden overscroll-contain px-6 pb-[max(36px,env(safe-area-inset-bottom))] text-center"
      >
        <div className="flex min-h-fit w-full flex-1 flex-col items-center justify-center py-6">
          <h2 className={`text-[34px] font-semibold tracking-[-0.03em] animate-[trade-success-fade_0.5s_cubic-bezier(0.32,0.72,0,1)_0.15s_both] motion-reduce:animate-none ${light ? ink : "mt-4 text-white [text-shadow:0_0_24px_rgba(255,255,255,0.35)]"}`}>
            {title}
          </h2>
          <div className="mt-7 flex w-full max-w-[300px] flex-col items-center animate-[predict-card-in_0.65s_cubic-bezier(0.32,0.72,0,1)_0.25s_both] motion-reduce:animate-none">
            {children}
          </div>
        </div>
        <div className="w-full shrink-0 animate-[trade-success-fade_0.5s_cubic-bezier(0.32,0.72,0,1)_0.45s_both] motion-reduce:animate-none">
          <SuccessReceipt
            light={light}
            rows={[
              { label: "Cost", value: cost },
              { label: detailLabel, value: detail },
              { label: "To win", value: payout },
            ]}
            onAction={onShare}
            action={shareLabel}
            actionClassName={`w-full ${light ? "bg-black/[0.06] text-black hover:bg-black/[0.1]" : "bg-white/10 text-white backdrop-blur-md hover:bg-white/[0.16]"}`}
            note={shareNote}
          />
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
      `}</style>
    </div>
  );
}
