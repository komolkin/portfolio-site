"use client";

import Image from "next/image";
import { motion, useIsPresent, useReducedMotion } from "framer-motion";
import { useId, useLayoutEffect, useRef, type ReactNode, type Ref, type RefObject } from "react";
import { ComboPickEmblem, comboMultiplier } from "./ComboSheet";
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

export function categoryIcon(category: BrowseCategory) {
  if (category === "soccer") return "/worm-app-3/categories/browse-sports.webp";
  if (category === "tennis" || category === "basketball") return `/worm-app-3/categories/sports/${category}.webp`;
  // AI-restyled from Luca Fazzolari's Wikimedia Commons portrait, CC BY-SA 4.0.
  if (category === "culture") return "/worm-app-3/categories/browse-culture-elordi-cutout.webp";
  if (category === "weather") return "/worm-app-3/categories/browse-weather-sunshower.webp";
  if (category === "politics") return "/worm-app-3/categories/browse-politics-trump.png";
  return `/worm-app-3/categories/browse-${category}.webp`;
}

const bundlePresets = [
  {
    title: "Pop culture",
    spotlightColor: "#9E27E4",
    picks: [
      ["margaret-qualley-bond", "Qualley as Bond girl"],
      ["charli-xcx-album", "Charli XCX album in 2027"],
      ["met-gala-theme", "Met Gala theme leaks early"],
      ["oscars-best-picture", "Non-English film wins Best Picture"],
    ],
  },
  {
    title: "AI & tech",
    spotlightColor: "#1755F5",
    picks: [
      ["nvidia-ceo", "Huang leaves NVIDIA"],
      ["apple-foldable", "Foldable iPhone announced in 2027"],
      ["openai-ipo", "OpenAI files for IPO before 2028"],
      ["scotus-ai", "Supreme Court takes up AI copyright"],
    ],
  },
  {
    title: "Entertainment",
    spotlightColor: "#DF3024",
    picks: [
      ["gta-vi-nov19", "GTA VI on PC in 2026"],
      ["grammys-album", "Hip-hop wins Album of the Year"],
      ["netflix-top-title", "Non-English series tops Netflix"],
      ["stranger-things-finale", "Stranger Things finale tops 50M views"],
      ["traitors-quit", "A Traitors contestant quits"],
      ["box-office-billion", "Film crosses $1B in 2026"],
      ["taylor-swift-album", "Taylor Swift album in 2027"],
      ["coachella-headliner", "Coachella names headliners early"],
    ],
  },
] as const;

export const popularBundles = bundlePresets.map(({ title, spotlightColor, picks: presetPicks }) => {
  const picks = presetPicks.flatMap(([id, label]) => {
    const market = MARKETS.find((item) => item.id === id);
    return market ? [{ market, label }] : [];
  });
  return { title, spotlightColor, picks, multiplier: comboMultiplier(picks.map(({ market }) => market.yesPercent)) };
}).filter(({ picks }) => picks.length >= 2);

const headingClass = "text-[22px] font-semibold leading-tight tracking-[-0.035em]";
const pressClass = "transition-transform active:scale-[0.97] motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
const visibleBundleMarkets = 3;

function BundleMarketTitle({ title }: { title: string }) {
  const titleRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    const text = titleRef.current;
    const viewport = text?.parentElement;
    if (!text || !viewport || reducedMotion) return;

    let animation: Animation | undefined;
    let previousOverflow = 0;
    const observer = new ResizeObserver(() => {
      const overflow = Math.max(0, text.scrollWidth - viewport.clientWidth);
      if (overflow === previousOverflow) return;
      previousOverflow = overflow;
      animation?.cancel();
      if (overflow === 0) return;

      const end = `translateX(-${overflow}px)`;
      const pause = 750;
      const duration = pause * 2 + overflow * 30;
      animation = text.animate([
        { transform: "translateX(0)" },
        { transform: "translateX(0)", offset: pause / duration },
        { transform: end, offset: 1 - pause / duration },
        { transform: end },
      ], { duration, iterations: Infinity, direction: "alternate" });
    });
    observer.observe(viewport);
    observer.observe(text);
    return () => {
      observer.disconnect();
      animation?.cancel();
    };
  }, [reducedMotion]);

  return (
    <span className="min-w-0 flex-1 overflow-hidden" title={title}>
      <span ref={titleRef} className="block w-max whitespace-nowrap motion-reduce:w-auto motion-reduce:truncate">
        {title}
      </span>
    </span>
  );
}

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
  const bundleDescriptionId = useId();

  return (
    <div className="flex flex-col gap-8 pt-1">
      <section aria-labelledby="worm-popular-bundles" className="flex flex-col gap-3.5">
        <h2 id="worm-popular-bundles" className={`px-1 ${headingClass}`}>Popular bundles</h2>
        <div className="-mx-4 flex snap-x snap-proximity gap-2.5 overflow-x-auto overscroll-x-contain px-4 pb-0.5 pt-0.5 [scroll-padding-inline:1rem] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {popularBundles.map(({ title, picks, multiplier }, index) => (
            <button
              key={title}
              type="button"
              onClick={() => onBundle(picks.map(({ market }) => market))}
              aria-label={`Use ${title} bundle in combo, ${multiplier.toFixed(2)} times payout`}
              aria-describedby={`${bundleDescriptionId}-${index}`}
              className={`flex min-h-[162px] w-44 shrink-0 snap-start flex-col overflow-hidden rounded-[24px] bg-white px-3.5 pb-4 pt-2.5 text-left ${pressClass}`}
            >
              <span className="text-[15px] font-medium leading-tight text-black/45">{title}</span>
              <span className="mt-0.5 text-[33px] font-semibold leading-none tracking-[-0.04em] tabular-nums">
                {Number(multiplier.toFixed(2))}<span className="ml-px text-[20px]">x</span>
              </span>
              <span id={`${bundleDescriptionId}-${index}`} className="mt-3 flex w-full flex-col gap-1">
                {picks.slice(0, visibleBundleMarkets).map(({ market, label }) => (
                  <span key={market.id} className="flex items-center gap-1.5 text-xs font-medium leading-tight">
                    <ComboPickEmblem label={label} logo={market.thumb} size={16} className="!rounded-[4px]" />
                    <BundleMarketTitle title={label} />
                  </span>
                ))}
                {picks.length > visibleBundleMarkets && (
                  <span className="text-center text-xs font-medium leading-4 text-black/55">
                    +{picks.length - visibleBundleMarkets} more {picks.length === visibleBundleMarkets + 1 ? "prediction" : "predictions"}
                  </span>
                )}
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
