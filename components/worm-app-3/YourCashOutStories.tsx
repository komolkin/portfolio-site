"use client";

import Image from "next/image";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { cashOutBackgrounds, getCashOutBackground } from "./cashOutShareBackgrounds";
import type { CashOutStory } from "./cashOutStories";
import { resolveStoryFont } from "./shareCardFonts";
import { STORY_SECONDARY_SURFACE, StoryMarketTitle, StoryPredictionStatus } from "./StoryPlayback";

function StoryArtwork({ background }: { background: string | number | File }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [photo, setPhoto] = useState<{ file: File; url: string }>();
  const preset = typeof background === "number" ? cashOutBackgrounds[background] : null;

  useLayoutEffect(() => {
    if (typeof background === "number") {
      const canvas = canvasRef.current;
      const context = canvas?.getContext("2d");
      if (canvas && context) context.drawImage(getCashOutBackground(background), 0, 0, canvas.width, canvas.height);
    } else if (background instanceof File) {
      const url = URL.createObjectURL(background);
      setPhoto({ file: background, url });
      return () => URL.revokeObjectURL(url);
    }
  }, [background]);

  if (preset) {
    return <canvas ref={canvasRef} aria-hidden="true" width={288} height={360} className="absolute inset-0 size-full object-cover" style={{ backgroundColor: preset.dark }} />;
  }
  const src = typeof background === "string" ? background : photo?.file === background ? photo.url : undefined;
  return src ? <Image src={src} alt="" fill unoptimized draggable={false} className="object-cover object-top" /> : null;
}

export function YourStoryTile({ avatarSrc, hasStories, onOpenStory, onAddPrediction }: {
  avatarSrc: string;
  hasStories: boolean;
  onOpenStory: (button: HTMLButtonElement) => void;
  onAddPrediction: () => void;
}) {
  const avatar = <Image src={avatarSrc} alt="" width={62} height={62} unoptimized className="size-[62px] rounded-full object-cover" />;
  const addBadge = (
    <span aria-hidden className="pointer-events-none absolute bottom-0 right-0 grid size-6 place-items-center rounded-full border-2 border-[#E8E8E8] bg-black text-white">
      <svg viewBox="0 0 16 16" fill="none" className="size-3.5">
        <path d="M8 3.5v9m-4.5-4.5h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </span>
  );

  return (
    <div className="relative flex w-[82px] shrink-0 flex-col items-center text-center">
      {hasStories && (
        <button
          type="button"
          aria-label="View your story"
          aria-haspopup="dialog"
          onClick={(event) => onOpenStory(event.currentTarget)}
          className="absolute left-1/2 top-0 grid size-[72px] -translate-x-1/2 place-items-center rounded-full border-[3px] border-black p-0.5 active:scale-95"
        >
          {avatar}
        </button>
      )}
      <button
        type="button"
        onClick={onAddPrediction}
        className={`relative flex w-full flex-col items-center gap-1.5 rounded-xl text-center active:scale-95 ${hasStories ? "pointer-events-none" : ""}`}
      >
        <span className="relative grid size-[72px] place-items-center">
          {!hasStories && avatar}
          <span className="pointer-events-auto absolute bottom-0 right-0 size-8">{addBadge}</span>
        </span>
        <span className="pointer-events-auto whitespace-nowrap text-xs font-semibold">Add prediction</span>
      </button>
    </div>
  );
}

export function YourStorySlide({ story, avatarSrc, username, marketArtwork, actionsOpen, setActionsOpen, onRemoveStory }: {
  story: CashOutStory;
  avatarSrc: string;
  username: string;
  marketArtwork?: string;
  actionsOpen: boolean;
  setActionsOpen: (open: boolean) => void;
  onRemoveStory: () => Promise<void>;
}) {
  const moreRef = useRef<HTMLButtonElement>(null);
  const removeRef = useRef<HTMLButtonElement>(null);
  const actionsId = useId();
  const [removing, setRemoving] = useState(false);
  const [removeFailed, setRemoveFailed] = useState(false);
  const content = "headline" in story ? story : legacyStoryContent(story.title);
  const preset = typeof content.background === "number" ? cashOutBackgrounds[content.background] : null;
  const predictedOutcome = content.summaryLabel?.match(/^Predicted:\s*(.+)$/)?.[1];
  const headlineFont = resolveStoryFont(
    "fontId" in content ? content.fontId : undefined,
    "fontIndex" in content ? content.fontIndex : undefined,
  );

  function legacyStoryContent(label: string) {
    const separator = label.indexOf(" · ");
    const title = separator < 0 ? label : label.slice(0, separator);
    return {
      title,
      headline: separator < 0 ? "" : label.slice(separator + 3),
      fontIndex: 0,
      background: marketArtwork ?? 0,
      summaryLabel: undefined,
      summaryValue: undefined,
    };
  }

  useLayoutEffect(() => {
    if (!actionsOpen) return;
    removeRef.current?.focus({ preventScroll: true });
    const trigger = moreRef.current;
    return () => trigger?.focus({ preventScroll: true });
  }, [actionsOpen]);

  function closeActions() {
    setActionsOpen(false);
    setRemoveFailed(false);
  }

  async function removeActiveStory() {
    if (removing) return;
    setRemoving(true);
    setRemoveFailed(false);
    try {
      await onRemoveStory();
    } catch {
      setRemoveFailed(true);
    } finally {
      setRemoving(false);
    }
  }

  return (
    <div className="absolute inset-0">
      <StoryArtwork background={content.background} />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/35 to-black/95" />
      <div className="absolute left-5 top-[calc(max(10px,env(safe-area-inset-top))+12px)] z-20 flex h-11 max-w-[calc(100%-144px)] items-center gap-3">
        <Image src={avatarSrc} alt="" width={36} height={36} unoptimized className="size-9 shrink-0 rounded-full object-cover" />
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-[16px] font-semibold">{username}</span>
          {predictedOutcome && content.summaryValue && (
            <span className="mt-0.5 block truncate text-xs font-medium tabular-nums text-white/75">
              {content.summaryValue.replace(/\s+\([+−-]?[\d.,]+%\)$/, "")}
            </span>
          )}
        </span>
      </div>
      <StoryMarketTitle title={content.title} />
      <div
        data-share-headline-font
        className="pointer-events-none absolute inset-x-5 top-1/2 -translate-y-1/2 whitespace-pre-wrap break-words text-center font-bold leading-[1.08]"
        style={{
          fontFamily: headlineFont.family,
          fontSize: content.headline.length <= 32 && content.headline.split("\n").length <= 2
            ? "clamp(32px, 16cqw, 64px)"
            : "clamp(24px, 11cqw, 48px)",
          color: preset?.headlineColor ?? "white",
        }}
      >
        {content.headline}
      </div>
      {actionsOpen && (
        <div aria-hidden="true" data-story-control className="absolute inset-0 z-30" onClick={() => { if (!removing) closeActions(); }} />
      )}
      <div className={`pointer-events-none absolute inset-x-5 bottom-[max(24px,env(safe-area-inset-bottom))] flex items-end gap-2 ${actionsOpen ? "z-40" : "z-20"}`}>
        <div className="min-w-0 flex-1">
          {predictedOutcome ? (
            <StoryPredictionStatus outcome={predictedOutcome} plainText />
          ) : (
            <div className="space-y-0.5 font-mono text-xs leading-tight">
              {content.summaryLabel && <p>{content.summaryLabel}</p>}
              {content.summaryValue && <p className="text-white/75">{content.summaryValue}</p>}
            </div>
          )}
        </div>
        <div data-story-control className="pointer-events-auto relative shrink-0">
          {actionsOpen && (
            <div id={actionsId} className="absolute bottom-full right-0 mb-2 w-44 overflow-hidden rounded-2xl bg-neutral-900/95 p-1.5 shadow-lg backdrop-blur-md">
              <button
                ref={removeRef}
                type="button"
                disabled={removing}
                className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-300 hover:bg-white/10 disabled:opacity-60"
                onClick={() => void removeActiveStory()}
              >
                {removing ? "Removing…" : "Remove story"}
              </button>
              {removeFailed && <p role="alert" className="px-3 pb-2 text-xs">Couldn’t remove the story. Try again.</p>}
            </div>
          )}
          <button
            ref={moreRef}
            type="button"
            aria-label="Story options"
            aria-expanded={actionsOpen}
            aria-controls={actionsOpen ? actionsId : undefined}
            disabled={removing}
            onClick={() => actionsOpen ? closeActions() : setActionsOpen(true)}
            className={`grid size-[52px] place-items-center rounded-full ${STORY_SECONDARY_SURFACE} transition-transform active:scale-95 motion-reduce:transition-none`}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-5">
              <circle cx="5" cy="12" r="1.75" />
              <circle cx="12" cy="12" r="1.75" />
              <circle cx="19" cy="12" r="1.75" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
