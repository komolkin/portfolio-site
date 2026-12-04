"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { ComboPickEmblem, comboMultiplier, type ComboSheetPick } from "./ComboSheet";

export type ComboFeedPick = ComboSheetPick & { title: string; percent: number };
const addActionClass = "flex h-11 w-full items-center justify-center rounded-xl bg-white/[0.16] text-[14px] font-semibold";

export default function ComboFeedCard({ title, image, video, picks, added, front, onAdd }: {
  title: string;
  image: string;
  video: ReactNode;
  picks: readonly ComboFeedPick[];
  added: boolean;
  front: boolean;
  onAdd: () => void;
}) {
  const multiplier = comboMultiplier(picks.map(({ percent }) => percent));

  return (
    <article
      aria-label={title}
      className="absolute inset-[3px] flex flex-col justify-end overflow-hidden rounded-[17px] bg-neutral-900 p-3 text-white [clip-path:inset(0_round_17px)]"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <Image src={image} alt="" fill sizes="262px" className="csw-photo" draggable={false} loading="eager" />
        {video}
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/5" />
      </div>
      {front && (
        <div className="relative">
          <h2 className="text-[13px] font-medium leading-tight text-white/85">{title}</h2>
          <p className="mt-1 text-[calc(40*var(--csw-unit))] font-semibold leading-none tracking-tight tabular-nums">{multiplier.toFixed(2)}x</p>
          <ul className="my-2.5 space-y-1" aria-label="Combo markets">
            {picks.map(({ id, title: pickTitle, logo, mark }) => (
              <li key={id} className="flex items-center gap-2 text-[clamp(11px,3.8cqw,13px)] font-semibold leading-tight">
                <ComboPickEmblem label={pickTitle} logo={logo} mark={mark} size={19} className="!rounded-[4px] !object-contain" />
                <span className="min-w-0" title={pickTitle}>{pickTitle}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            aria-disabled={added}
            onClick={added ? undefined : onAdd}
            className={`${addActionClass} transition-transform active:scale-[0.97] aria-disabled:active:scale-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white`}
          >
            {added ? "Combo added" : "Add combo"}
          </button>
        </div>
      )}
    </article>
  );
}
