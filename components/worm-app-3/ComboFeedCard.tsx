"use client";

import { ComboPickEmblem, comboMultiplier, type ComboSheetPick } from "./ComboSheet";

export type ComboFeedPick = ComboSheetPick & { title: string; percent: number };
const addActionClass = "flex h-11 w-full shrink-0 items-center justify-center rounded-xl text-[14px] font-semibold";

export default function ComboFeedCard({ title, backgroundColor, darkText = false, picks, added, front, onAdd }: {
  title: string;
  backgroundColor: string;
  darkText?: boolean;
  picks: readonly ComboFeedPick[];
  added: boolean;
  front: boolean;
  onAdd: () => void;
}) {
  const multiplier = comboMultiplier(picks.map(({ percent }) => percent));
  const previewPicks = picks.length > 5 ? picks.slice(0, 4) : picks;
  const remainingPicks = picks.length - previewPicks.length;

  return (
    <article
      aria-label={title}
      className={`absolute inset-0 flex flex-col justify-end overflow-hidden rounded-[inherit] p-[calc(12*var(--csw-unit)+3px)] ${darkText ? "text-black" : "text-white"}`}
      style={{ backgroundColor }}
    >
      {front && (
        <div>
          <h2 className="text-[13px] font-medium leading-tight">{title}</h2>
          <p className="mt-1 text-[calc(40*var(--csw-unit))] font-semibold leading-none tracking-tight tabular-nums">{multiplier.toFixed(2)}x</p>
          <ul className="my-2.5 space-y-1" aria-label="Combo markets">
            {previewPicks.map(({ id, title: pickTitle, logo, mark }) => (
              <li key={id} className="flex items-center gap-2 text-[clamp(11px,3.8cqw,13px)] font-semibold leading-tight">
                <ComboPickEmblem label={pickTitle} logo={logo} mark={mark} size={19} className="!rounded-[4px] !object-contain" />
                <span className="min-w-0">{pickTitle}</span>
              </li>
            ))}
            {remainingPicks > 0 && (
              <li className="text-center text-xs font-medium opacity-75">+{remainingPicks} more predictions</li>
            )}
          </ul>
          <button
            type="button"
            aria-disabled={added}
            onClick={added ? undefined : onAdd}
            className={`${addActionClass} ${darkText ? "bg-black/10" : "bg-black/20"} transition-transform active:scale-[0.97] aria-disabled:active:scale-100 focus-visible:outline focus-visible:outline-2`}
          >
            {added ? "Combo added" : "Add combo"}
          </button>
        </div>
      )}
    </article>
  );
}
