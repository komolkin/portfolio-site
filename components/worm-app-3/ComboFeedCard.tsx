"use client";

import { useReducedMotion } from "framer-motion";
import { ComboPickEmblem, comboMultiplier, type ComboSheetPick } from "./ComboSheet";
import { MARKET_CARD_ACTION, MARKET_CARD_RADIUS, MARKET_MEDIA_ACTION, MARKET_MEDIA_CARD, MARKET_MEDIA_CARD_MIN_HEIGHT, MarketImageBg, MarketVideoBg } from "./MarketCardPresentation";

export type ComboFeedPick = ComboSheetPick & { title: string; percent: number };

export default function ComboFeedCard({ category, image, video, picks, added, onAdd }: {
  category: string;
  image: string;
  video?: string;
  picks: readonly ComboFeedPick[];
  added: boolean;
  onAdd: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const multiplier = comboMultiplier(picks.map(({ percent }) => percent));

  return (
    <article aria-label={`${category} combo`} className={`relative isolate overflow-hidden ${MARKET_CARD_RADIUS} ${MARKET_MEDIA_CARD_MIN_HEIGHT} ${MARKET_MEDIA_CARD}`}>
      {video && !reducedMotion ? (
        <MarketVideoBg src={video} poster={image} showSoundControl={false} scrim="soft-bottom" />
      ) : (
        <MarketImageBg src={image} scrim="soft-bottom" />
      )}
      <div className="relative z-[2] mt-auto pt-24">
        <h2 className="text-[15px] font-medium text-white/85">{category}</h2>
        <p className="mt-1 text-[60px] font-semibold leading-none tracking-tight tabular-nums text-white">
          {multiplier.toFixed(2)}x
        </p>
        <ul className="my-5 space-y-3" aria-label="Combo picks">
          {picks.map(({ id, title, logo, mark }) => (
            <li key={id} className="flex items-center gap-3 text-base font-semibold leading-tight">
              <ComboPickEmblem label={title} logo={logo} mark={mark} size={28} className="!object-contain" />
              <span>{title}</span>
            </li>
          ))}
        </ul>
        <button
          type="button"
          disabled={added}
          onClick={onAdd}
          className={`${MARKET_CARD_ACTION} ${MARKET_MEDIA_ACTION} w-full disabled:text-white/60 disabled:active:scale-100`}
        >
          {added ? "Combo added" : "Add combo"}
        </button>
      </div>
    </article>
  );
}
