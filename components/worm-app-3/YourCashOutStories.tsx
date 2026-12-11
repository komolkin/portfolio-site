"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import CloseIcon from "./CloseIcon";
import type { CashOutStory } from "./cashOutStories";

export default function YourCashOutStories({ stories }: { stories: readonly CashOutStory[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [preview, setPreview] = useState<{ story: CashOutStory; url: string }>();
  const active = activeIndex === null ? undefined : stories[activeIndex];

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
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setActiveIndex(0)}
        className="flex w-[74px] shrink-0 flex-col items-center gap-1.5 rounded-xl text-center active:scale-95"
      >
        <span className="rounded-full border-[3px] border-black p-0.5">
          <Image src="/worm-app-3/stories/1.webp" alt="" width={62} height={62} className="size-[62px] rounded-full object-cover" />
        </span>
        <span className="text-xs font-semibold">Your story</span>
      </button>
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
