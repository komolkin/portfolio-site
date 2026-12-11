"use client";

import type { Ref } from "react";
import CloseIcon from "./CloseIcon";
import { OutcomeSticker, type OutcomeStickerStyle } from "./OutcomeSticker";

export const STORY_SECONDARY_SURFACE = "bg-white/10 backdrop-blur-md";
const storyControlClass = `grid size-11 touch-manipulation place-items-center rounded-full ${STORY_SECONDARY_SURFACE} transition-transform duration-150 ease-out active:scale-[0.94] motion-reduce:transition-none`;

export function StoryMarketTitle({ title }: { title: string }) {
  return (
    <h2 className="pointer-events-none absolute inset-x-5 top-[calc(max(10px,env(safe-area-inset-top))+72px)] text-pretty text-[clamp(18px,6.2cqw,26px)] font-semibold leading-tight">
      {title}
    </h2>
  );
}

export function StoryPredictionStatus({ outcome, stickerStyle, plainText = false }: {
  outcome: string;
  stickerStyle?: OutcomeStickerStyle;
  plainText?: boolean;
}) {
  return (
    <div className={`pointer-events-none relative flex h-[52px] items-center justify-center gap-3 rounded-[18px] text-[16px] font-semibold ${STORY_SECONDARY_SURFACE}`}>
      {plainText ? (
        <span className="px-2 text-center">You predicted: {outcome}</span>
      ) : (
        <>
          <span>You predicted</span>
          <OutcomeSticker label={outcome} size="md" stickerStyle={stickerStyle} />
        </>
      )}
    </div>
  );
}

export function StoryProgress({ ids, index, paused, onComplete }: {
  ids: readonly string[];
  index: number;
  paused: boolean;
  onComplete: () => void;
}) {
  return (
    <div
      role="group"
      aria-label={`Prediction ${index + 1} of ${ids.length}`}
      className="pointer-events-none absolute inset-x-5 top-[max(10px,env(safe-area-inset-top))] z-20 flex gap-1"
    >
      {ids.map((id, segment) => (
        <span key={id} aria-hidden className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/30">
          {segment === index ? (
            <span
              className="block h-full origin-left rounded-full bg-white"
              style={{ animation: "worm-story-progress 8s linear both", animationPlayState: paused ? "paused" : "running" }}
              onAnimationEnd={onComplete}
            />
          ) : segment < index ? <span className="block h-full rounded-full bg-white" /> : null}
        </span>
      ))}
    </div>
  );
}

export function StoryPlaybackControls({ paused, onToggle, onClose, closeRef }: {
  paused: boolean;
  onToggle: () => void;
  onClose: () => void;
  closeRef?: Ref<HTMLButtonElement>;
}) {
  return (
    <div data-story-control className="absolute right-5 top-[calc(max(10px,env(safe-area-inset-top))+12px)] z-20 flex gap-2">
      <button type="button" aria-label={paused ? "Play story" : "Pause story"} onClick={onToggle} className={storyControlClass}>
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="currentColor">
          {paused ? (
            <path d="M7 4.8a.8.8 0 0 1 1.23-.67l8 5.2a.8.8 0 0 1 0 1.34l-8 5.2A.8.8 0 0 1 7 15.2Z" />
          ) : (
            <>
              <rect x="5.5" y="4.5" width="3" height="11" rx="1" />
              <rect x="11.5" y="4.5" width="3" height="11" rx="1" />
            </>
          )}
        </svg>
      </button>
      <button ref={closeRef} type="button" aria-label="Close story" onClick={onClose} className={storyControlClass}>
        <CloseIcon />
      </button>
    </div>
  );
}
