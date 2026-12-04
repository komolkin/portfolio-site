"use client";

import Image from "next/image";
import type { Ref } from "react";
import { comboMultiplier } from "./ComboSheet";
import { MARKETS, type Market } from "./markets";

export const BROWSE_CATEGORIES = {
  finance: "Finance",
  politics: "Politics",
  weather: "Weather",
  culture: "Culture",
  sports: "Sports",
  esports: "Esports",
} as const;

export type BrowseCategory = keyof typeof BROWSE_CATEGORIES;

export function marketBrowseCategory(market: Market): BrowseCategory | undefined {
  if (market.category === "CS2") return "esports";
  if (market.category === "Weather") return "weather";
  if (market.topic === "crypto" || market.id === "fed-cut" || market.id === "openai-ipo") {
    return "finance";
  }
  if (market.topic === "tech") return undefined;
  return market.topic;
}

const categoryIcon = (category: BrowseCategory) => `/worm-app-3/categories/browse-${category}.webp`;

const bundlePresets = [
  { title: "Pop culture", markets: ["margaret-qualley-bond", "charli-xcx-album", "met-gala-theme", "oscars-best-picture"] },
  { title: "AI & tech", markets: ["nvidia-ceo", "apple-foldable", "openai-ipo", "scotus-ai"] },
  { title: "Entertainment", markets: ["gta-vi-nov19", "grammys-album", "netflix-top-title", "stranger-things-finale"] },
] as const;

const bundles = bundlePresets.map(({ title, markets: ids }) => {
  const markets = ids.flatMap((id) => {
    const market = MARKETS.find((item) => item.id === id);
    return market ? [market] : [];
  });
  return { title, markets, multiplier: comboMultiplier(markets.map((market) => market.yesPercent)) };
}).filter(({ markets }) => markets.length >= 2);

const headingClass = "text-[22px] font-semibold leading-tight tracking-[-0.035em]";
const pressClass = "transition-transform active:scale-[0.97] motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

export function SearchBar({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="mx-1 flex h-[52px] items-center gap-3 rounded-full bg-white px-5 shadow-sm focus-within:ring-1 focus-within:ring-black/30">
      <svg viewBox="0 0 24 24" width={20} height={20} fill="none" aria-hidden="true" className="shrink-0 text-black/45">
        <circle cx="10.5" cy="10.5" r="6.25" stroke="currentColor" strokeWidth="2" />
        <path d="m15 15 4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) event.currentTarget.blur();
        }}
        aria-label="Search markets"
        className="h-full min-w-0 flex-1 bg-transparent text-base font-medium text-black outline-none placeholder:text-black/40"
        placeholder="Try Nvidia"
        autoComplete="off"
        enterKeyHint="search"
      />
    </label>
  );
}

export function SearchBrowse({ onCategory, onBundle }: {
  onCategory: (category: BrowseCategory) => void;
  onBundle: (markets: readonly Market[]) => void;
}) {
  return (
    <div className="flex flex-col gap-8 pt-1">
      <section aria-labelledby="worm-popular-bundles" className="flex flex-col gap-3.5">
        <h2 id="worm-popular-bundles" className={`px-1 ${headingClass}`}>Popular bundles</h2>
        <div className="-mx-4 flex snap-x snap-proximity gap-2.5 overflow-x-auto overscroll-x-contain px-4 pb-0.5 pt-0.5 [scroll-padding-inline:1rem] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {bundles.map(({ title, markets, multiplier }) => (
            <button
              key={title}
              type="button"
              onClick={() => onBundle(markets)}
              aria-label={`Open ${title} bundle, ${multiplier.toFixed(2)} times payout`}
              aria-haspopup="dialog"
              className={`relative flex h-[162px] w-[144px] shrink-0 snap-start flex-col overflow-hidden rounded-[24px] bg-black/[0.05] px-3.5 pt-2.5 text-left ${pressClass}`}
            >
              <span className="text-[15px] font-medium leading-tight text-black/45">{title}</span>
              <span className="mt-0.5 text-[33px] font-semibold leading-none tracking-[-0.04em] tabular-nums">
                {Number(multiplier.toFixed(2))}<span className="ml-px text-[20px]">x</span>
              </span>
              <span aria-hidden="true" className="absolute inset-x-1 bottom-3 flex h-[62px] items-center">
                {markets.map((market, index) => (
                  <span
                    key={market.id}
                    className="relative -ml-[38px] size-[62px] shrink-0 overflow-hidden rounded-[16px] border-2 border-[#dbdbdb] bg-black/10 first:ml-0"
                    style={{ transform: `rotate(${(index - (markets.length - 1) / 2) * 7}deg)` }}
                  >
                    <Image src={market.backdrop ?? market.thumb} alt="" fill sizes="62px" className="object-cover" />
                  </span>
                ))}
              </span>
            </button>
          ))}
        </div>
      </section>
      <section aria-labelledby="worm-browse-categories" className="flex flex-col gap-4">
        <h2 id="worm-browse-categories" className={`px-1 ${headingClass}`}>Browse</h2>
        <div className="grid grid-cols-2 gap-2.5">
          {(Object.keys(BROWSE_CATEGORIES) as BrowseCategory[]).map((category) => (
            <button
              key={category}
              id={`worm-browse-${category}`}
              type="button"
              onClick={() => onCategory(category)}
              className={`relative isolate flex aspect-[1.17] min-h-[112px] items-start overflow-hidden rounded-[22px] bg-white/70 p-4 text-left ${pressClass}`}
            >
              <span className="relative z-10 text-[clamp(16px,5.2vw,20px)] font-semibold leading-tight tracking-[-0.035em]">
                {BROWSE_CATEGORIES[category]}
              </span>
              <Image
                src={categoryIcon(category)}
                alt=""
                width={144}
                height={144}
                unoptimized
                loading="eager"
                className="pointer-events-none absolute -bottom-[14%] -right-[6%] h-[83%] w-[82%] object-contain object-bottom"
              />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export function SearchCategoryHeader({ category, titleRef, onBack }: {
  category: BrowseCategory;
  titleRef: Ref<HTMLHeadingElement>;
  onBack: () => void;
}) {
  return (
    <header className="relative isolate flex min-h-24 items-center gap-3 overflow-hidden rounded-[24px] bg-white/70 px-4 py-4">
      <button
        type="button"
        aria-label="Back to Search"
        onClick={onBack}
        className={`relative z-10 grid size-11 shrink-0 place-items-center rounded-full bg-black/[0.06] ${pressClass}`}
      >
        <svg viewBox="0 0 24 24" width={20} height={20} fill="none" aria-hidden="true">
          <path d="m14 6-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <h1 ref={titleRef} tabIndex={-1} className={`relative z-10 outline-none ${headingClass}`}>
        {BROWSE_CATEGORIES[category]}
      </h1>
      <Image src={categoryIcon(category)} alt="" width={100} height={100} unoptimized className="pointer-events-none absolute -bottom-3 right-2 size-[100px] object-contain" />
    </header>
  );
}
