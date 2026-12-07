"use client";

import Image from "next/image";
import { motion, useIsPresent, useReducedMotion } from "framer-motion";
import { useId, useLayoutEffect, type ReactNode, type Ref, type RefObject } from "react";
import { comboMultiplier } from "./ComboSheet";
import { MARKETS, type Market } from "./markets";
import { leaguesForCategory, marketSport, type SportLeague } from "./sports";

export const CATEGORY_TRANSITION = { duration: 0.34, ease: [0.22, 1, 0.36, 1] } as const;

export const BROWSE_CATEGORIES = {
  finance: "Finance",
  soccer: "Soccer",
  tennis: "Tennis",
  basketball: "Basketball",
  politics: "Politics",
  weather: "Weather",
  culture: "Culture",
  esports: "Esports",
} as const;

export type BrowseCategory = keyof typeof BROWSE_CATEGORIES;

export function marketBrowseCategory(market: Market): BrowseCategory | undefined {
  if (market.category === "CS2") return "esports";
  if (market.category === "Weather") return "weather";
  if (market.topic === "crypto" || market.id === "fed-cut" || market.id === "openai-ipo") {
    return "finance";
  }
  if (market.topic === "sports") {
    const sport = marketSport(market);
    return sport === "soccer" || sport === "tennis" || sport === "basketball" ? sport : undefined;
  }
  if (market.topic === "tech") return undefined;
  return market.topic;
}

function categoryIcon(category: BrowseCategory) {
  if (category === "soccer") return "/worm-app-3/categories/browse-sports.webp";
  if (category === "tennis" || category === "basketball") return `/worm-app-3/categories/sports/${category}.webp`;
  // AI-restyled from Luca Fazzolari's Wikimedia Commons portrait, CC BY-SA 4.0.
  if (category === "culture") return "/worm-app-3/categories/browse-culture-elordi-cutout.webp";
  if (category === "weather") return "/worm-app-3/categories/browse-weather-sunshower.webp";
  if (category === "politics") return "/worm-app-3/categories/browse-politics-trump.png";
  return `/worm-app-3/categories/browse-${category}.webp`;
}

const bundlePresets = [
  { title: "Pop culture", spotlightColor: "#9E27E4", markets: ["margaret-qualley-bond", "charli-xcx-album", "met-gala-theme", "oscars-best-picture"] },
  { title: "AI & tech", spotlightColor: "#1755F5", markets: ["nvidia-ceo", "apple-foldable", "openai-ipo", "scotus-ai"] },
  { title: "Entertainment", spotlightColor: "#DF3024", markets: ["gta-vi-nov19", "grammys-album", "netflix-top-title", "stranger-things-finale"] },
] as const;

export const popularBundles = bundlePresets.map(({ title, spotlightColor, markets: ids }) => {
  const markets = ids.flatMap((id) => {
    const market = MARKETS.find((item) => item.id === id);
    return market ? [market] : [];
  });
  return { title, spotlightColor, markets, multiplier: comboMultiplier(markets.map((market) => market.yesPercent)) };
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
          {popularBundles.map(({ title, markets, multiplier }) => (
            <button
              key={title}
              type="button"
              onClick={() => onBundle(markets)}
              aria-label={`Use ${title} bundle in combo, ${multiplier.toFixed(2)} times payout`}
              className={`relative flex h-[162px] w-[144px] shrink-0 snap-start flex-col overflow-hidden rounded-[24px] bg-white px-3.5 pt-2.5 text-left ${pressClass}`}
            >
              <span className="text-[15px] font-medium leading-tight text-black/45">{title}</span>
              <span className="mt-0.5 text-[33px] font-semibold leading-none tracking-[-0.04em] tabular-nums">
                {Number(multiplier.toFixed(2))}<span className="ml-px text-[20px]">x</span>
              </span>
              <span aria-hidden="true" className="absolute inset-x-1 bottom-3 flex h-[62px] items-center">
                {markets.map((market, index) => (
                  <span
                    key={market.id}
                    className="relative -ml-[38px] size-[62px] shrink-0 overflow-hidden rounded-[16px] border-2 border-white bg-black/10 first:ml-0"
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
        <h2 id="worm-browse-categories" className={`px-1 ${headingClass}`}>Explore</h2>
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
                className={`pointer-events-none absolute w-[82%] object-contain object-bottom ${
                  category === "culture" || category === "weather" || category === "politics"
                    ? "-bottom-[2%] -right-[3%]"
                    : "-bottom-[14%] -right-[6%]"
                } ${
                  category === "culture"
                    ? "h-[84%]"
                    : category === "weather" || category === "politics" ? "h-[76%]" : "h-[83%]"
                }`}
              />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function SearchCategoryHeader({ category, titleRef, onBack }: {
  category: BrowseCategory;
  titleRef: Ref<HTMLHeadingElement>;
  onBack: () => void;
}) {
  return (
    <header className="flex items-center gap-3 py-2">
      <button
        type="button"
        aria-label="Back to Search"
        onClick={onBack}
        className={`grid size-11 shrink-0 place-items-center rounded-full bg-black/[0.06] ${pressClass}`}
      >
        <svg viewBox="0 0 24 24" width={20} height={20} fill="none" aria-hidden="true">
          <path d="m14 6-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <h1 ref={titleRef} tabIndex={-1} className="text-[32px] font-semibold leading-tight tracking-[-0.035em] outline-none">
        {BROWSE_CATEGORIES[category]}
      </h1>
    </header>
  );
}

export function SportLeagueTabs({ category, selected, onSelect, children }: {
  category: BrowseCategory;
  selected: SportLeague | null;
  onSelect: (league: SportLeague | null) => void;
  children: ReactNode;
}) {
  const id = useId();
  const tabId = (league: SportLeague | null) => `${id}-${league?.id ?? "all"}`;
  const panelId = `${id}-markets`;
  const leagues = leaguesForCategory(category);
  if (!leagues.length) return <div className="flex min-w-0 flex-col gap-4">{children}</div>;

  const leagueTabs = [null, ...leagues];

  return (
    <>
      <div
        role="tablist"
        aria-label={`${BROWSE_CATEGORIES[category]} leagues`}
        className="-mx-4 flex min-w-0 gap-2 overflow-x-auto overscroll-x-contain px-4 py-1 [scroll-padding-inline:1rem] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {leagueTabs.map((league, index) => {
          const active = league?.id === selected?.id;
          return (
            <button
              key={league?.id ?? "all"}
              id={tabId(league)}
              type="button"
              role="tab"
              tabIndex={active ? 0 : -1}
              aria-selected={active}
              aria-controls={panelId}
              onClick={() => onSelect(league)}
              onKeyDown={(event) => {
                const last = leagueTabs.length - 1;
                let next: number;
                switch (event.key) {
                  case "ArrowRight": next = index === last ? 0 : index + 1; break;
                  case "ArrowLeft": next = index === 0 ? last : index - 1; break;
                  case "Home": next = 0; break;
                  case "End": next = last; break;
                  default: return;
                }
                event.preventDefault();
                const nextLeague = leagueTabs[next];
                onSelect(nextLeague);
                document.getElementById(tabId(nextLeague))?.focus();
              }}
              className={`flex h-11 min-w-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-3 text-[15px] font-semibold ${active ? "bg-black text-white" : "bg-white/70 text-black/80"} ${pressClass}`}
            >
              {league?.label ?? "All"}
            </button>
          );
        })}
      </div>
      <div id={panelId} role="tabpanel" aria-labelledby={tabId(selected)} className="flex min-w-0 flex-col gap-4">
        {children}
      </div>
    </>
  );
}

export function SearchCategoryPage({
  category,
  titleRef,
  scrollRef,
  onBack,
  league,
  onLeagueChange,
  children,
}: {
  category: BrowseCategory;
  titleRef: Ref<HTMLHeadingElement>;
  scrollRef: RefObject<HTMLDivElement>;
  onBack: () => void;
  league: SportLeague | null;
  onLeagueChange: (league: SportLeague | null) => void;
  children: ReactNode;
}) {
  const isPresent = useIsPresent();
  const reducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    if (scrollRef.current) scrollRef.current.inert = !isPresent;
  }, [isPresent, scrollRef]);

  return (
    <motion.div
      ref={scrollRef}
      layoutScroll
      initial={reducedMotion ? false : { x: "100%" }}
      animate={{ x: "0%" }}
      exit={{ x: "100%" }}
      transition={reducedMotion ? { duration: 0 } : CATEGORY_TRANSITION}
      aria-hidden={!isPresent || undefined}
      className="absolute inset-0 z-10 overflow-x-clip overflow-y-auto overscroll-y-contain bg-[#E8E8E8] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      style={{
        paddingTop: "max(16px, env(safe-area-inset-top, 0px))",
        paddingBottom: "calc(168px + env(safe-area-inset-bottom, 0px))",
      }}
    >
      <div className="flex min-w-0 flex-col gap-4 px-4">
        <SearchCategoryHeader category={category} titleRef={titleRef} onBack={onBack} />
        <SportLeagueTabs category={category} selected={league} onSelect={onLeagueChange}>{children}</SportLeagueTabs>
      </div>
    </motion.div>
  );
}
