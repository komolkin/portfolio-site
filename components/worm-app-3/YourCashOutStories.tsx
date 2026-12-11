"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import CloseIcon from "./CloseIcon";
import type { CashOutStory } from "./cashOutStories";

export default function YourCashOutStories({ avatarSrc, stories, onAddPrediction }: {
  avatarSrc: string;
  stories: readonly CashOutStory[];
  onAddPrediction: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [preview, setPreview] = useState<{ story: CashOutStory; url: string }>();
  const active = activeIndex === null ? undefined : stories[activeIndex];
  const hasStories = stories.length > 0;
  const avatar = <Image src={avatarSrc} alt="" width={62} height={62} unoptimized className="size-[62px] rounded-full object-cover" />;
  const addBadge = (
    <span aria-hidden className="pointer-events-none absolute bottom-0 right-0 grid size-6 place-items-center rounded-full border-2 border-[#E8E8E8] bg-black text-white">
      <svg viewBox="0 0 16 16" fill="none" className="size-3.5">
        <path d="M8 3.5v9m-4.5-4.5h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </span>
  );

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (active && dialog && !dialog.open) dialog.showModal();
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const url = URL.createObjectURL(active.image);
    setPreview({ story: active, url });
    return () => URL.revokeObjectURL(url);
  }, [active]);

  function nextStory() {
    if (activeIndex === null) return;
    if (activeIndex + 1 < stories.length) setActiveIndex(activeIndex + 1);
    else dialogRef.current?.close();
  }

  return (
    <>
      <div className="relative flex w-[82px] shrink-0 flex-col items-center text-center">
        {hasStories && (
          <button
            type="button"
            aria-label="View your story"
            aria-haspopup="dialog"
            onClick={() => setActiveIndex(0)}
            className="absolute left-1/2 top-0 -translate-x-1/2 rounded-full border-[3px] border-black p-0.5 active:scale-95"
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
            <span className="pointer-events-auto absolute bottom-0 right-0 size-9">{addBadge}</span>
          </span>
          <span className="pointer-events-auto whitespace-nowrap text-xs font-semibold">Add prediction</span>
        </button>
      </div>
      <dialog
        ref={dialogRef}
        aria-label="Your story"
        onClose={() => setActiveIndex(null)}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" && activeIndex !== null && activeIndex > 0) setActiveIndex(activeIndex - 1);
          if (event.key === "ArrowRight") nextStory();
        }}
        className="worm-app-3-device fixed inset-0 m-auto max-h-none max-w-none overflow-hidden border-0 bg-black p-0 text-white backdrop:bg-transparent"
      >
        {active && activeIndex !== null && (
          <div className="relative flex h-full flex-col px-4 pb-[max(20px,env(safe-area-inset-bottom))] pt-[max(12px,env(safe-area-inset-top))]">
            <div className="flex items-center justify-between gap-3 pb-3">
              <p className="font-semibold">Your story <span className="ml-1 text-sm font-medium text-white/65">{activeIndex + 1} / {stories.length}</span></p>
              <button type="button" aria-label="Close story" onClick={() => dialogRef.current?.close()} className="grid size-10 place-items-center rounded-full bg-white/10">
                <CloseIcon />
              </button>
            </div>
            <div className="relative min-h-0 flex-1">
              {preview?.story === active && <Image src={preview.url} alt={active.title} fill unoptimized className="object-contain" />}
              {activeIndex > 0 && (
                <button type="button" aria-label="Previous story" onClick={() => setActiveIndex(activeIndex - 1)} className="absolute inset-y-0 left-0 w-1/4" />
              )}
              {stories.length > 1 && (
                <button type="button" aria-label={activeIndex === stories.length - 1 ? "Close story viewer" : "Next story"} onClick={nextStory} className="absolute inset-y-0 right-0 w-1/4" />
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
