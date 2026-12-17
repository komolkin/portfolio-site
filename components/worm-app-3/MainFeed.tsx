"use client";

import {
  AnimatePresence,
  animate,
  easeInOut,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import dynamic from "next/dynamic";
import Image from "next/image";
import { createPortal } from "react-dom";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { TextMorph } from "torph/react";
import { allo } from "@/lib/fonts";
import {
  playComboAdd,
  playComboFull,
  playComboRemove,
} from "@/lib/combo-sound";
import {
  hapticNudge,
  hapticStep,
  hapticSuccess,
  hapticTap,
  unlockHaptics,
} from "@/lib/haptics";
import type { PolymarketMarketData } from "@/lib/polymarketscan";
import { playPress } from "@/lib/sfx";
import { OutcomeSticker, outcomeStickerStylesForLabel, type OutcomeStickerStyle } from "./OutcomeSticker";
import CloseIcon from "./CloseIcon";
import PositionsSheet, { type ClosedPositionRow, type PlacedCombo } from "./PositionsSheet";
import ProfileTab from "./ProfileTab";
import type { PredictionRecord } from "./ProfileStats";
import type { ProfileActivityEntry, ProfileActivityEvent } from "./ProfileActivity";
import SendWalletSheet from "./SendWalletSheet";
import ProfileFollowSheet, { type FollowListKind, type FollowListPerson } from "./ProfileFollowSheet";
import StoryPublicProfile from "./StoryPublicProfile";
import MarketActivitySheet, { RankedMarketPositions } from "./MarketActivitySheet";
import { getFeaturedActivityPosition, getMarketActivityPositions, predictionDollars } from "./marketActivity";
import TopToast, { useTopToast } from "./TopToast";
import { SHEET_ENTER_SPRING, SHEET_EXIT_EASE, SHEET_EXIT_TRANSITION, SHEET_INSTANT_TRANSITION } from "./sheetMotion";
import BookmarkIcon from "./BookmarkIcon";
import { MARKET_COLORS } from "./marketColors";
import TradeFlowModal from "@/components/playground/projects/api/TradeFlowModal";
import DepositModal, { WORM_DEPOSIT_OPTIONS } from "@/components/playground/projects/api/DepositModal";
import {
  ComboSheet,
  comboMultiplier,
  type ComboSheetPick,
} from "./ComboSheet";
import type { ComboFeedPick } from "./ComboFeedCard";
import ComboSpotlight, { type ComboSpotlightCard } from "./ComboSpotlight";
import BreakingMarketHeader from "./BreakingMarketHeader";
import CashOutShareDialog, { ShareCardEditor } from "./CashOutShareDialog";
import { readCashOutStories, removeCashOutStory, saveCashOutStory, type CashOutStory, type CashOutStoryContent } from "./cashOutStories";
import { YourStorySlide, YourStoryTile } from "./YourCashOutStories";
import { StoryMarketTitle, StoryPlaybackControls, StoryPredictionStatus, StoryProgress } from "./StoryPlayback";
import CashOutSheet, { cashOutAmounts, type CashOutQuote } from "./CashOutSheet";
import CashOutToast, { useCashOutToast, type CashOutFeedback } from "./CashOutToast";
import { cashOutSound } from "./tradeSounds";
import type { WormAppIcon } from "./appIcons";
import MarketScreen, {
  MARKET_SHEET_HEIGHT,
  MarketOptionRow,
  type MarketScreenMarket,
  type MarketScreenOption,
  type MarketScreenPick,
} from "./MarketScreen";
import { activePositionShareCard, cashOutShareCard, SHARED_MARKET_PARAM, type EditableShareCard } from "./marketShareCards";
import { MarketCardAtmosphere } from "./MarketCardAtmosphere";
import {
  MARKET_CARD_ACTION,
  MARKET_CARD_RADIUS,
  MARKET_LIGHT_ACTION,
  MARKET_MEDIA_ACTION,
  MARKET_MEDIA_ACTION_MUTED,
  MARKET_MEDIA_CARD,
  MARKET_MEDIA_CARD_MIN_HEIGHT,
  MARKET_SWIPE_LABEL_MAX,
  MARKET_SWIPE_LABEL_MIN,
  MARKET_SWIPE_MAX,
  MARKET_SWIPE_REVEAL_RATIO,
  MarketCardHeader,
  MarketImageBg,
  MarketVideoBg,
  outcomeFromOffset,
} from "./MarketCardPresentation";
import MatchScoreboard from "./MatchScoreboard";
import { EVENT_OUTCOME_MARKETS, MARKETS, MATCH_RESULT_MARKETS, POSITION_MARKETS, marketOutcomeLabel, type Market, type Topic } from "./markets";
import MarketResolution from "./MarketResolution";
import CategoryEmptyArtwork from "./CategoryEmptyArtwork";
import { matchesInterests, type Interest } from "./onboardingTopics";
import {
  BROWSE_CATEGORIES,
  CATEGORY_TRANSITION,
  SearchBar,
  SearchBrowse,
  SearchCategoryPage,
  marketBrowseCategory,
  popularBundles,
  type BrowseCategory,
} from "./SearchDiscovery";
import { matchesSportLeague, type SportLeague } from "./sports";
import {
  cashOutValue,
  MIN_POSITION_STAKE,
  POSITION_ADJUST_STEP,
  PositionFooter,
  type ActivePosition,
  type PlacedPosition,
} from "./PositionFooter";

const BG = "#E8E8E8";
const BOOKMARKS_STORAGE_KEY = "worm-app-3:bookmarked-markets";

const MIN_BET = 1;
const MAX_BET = 10;
const COMBO_OVERDRAG_PX = 72;
const COMBO_ARM_PX = MARKET_SWIPE_MAX + 28;
const BET_STEP = 1;
const COMMIT_AMOUNT = 1;
const LIVE_PERCENT_HIGH_MIN = 75;
const LIVE_PERCENT_HIGH_MAX = 88;
const LIVE_PERCENT_BAND = 5;
const LIVE_PERCENT_TICK_MS = 3000;
/** ±1–2pp each tick so rounded % / cents visibly move. */
const LIVE_PERCENT_STEP_MIN = 1;
const LIVE_PERCENT_STEP_MAX = 2.2;
const MAX_COMBO_PICKS = 8;
const MAX_CHIP_LOGOS = 3;
const PUBLIC_PROFILE_PUSH = { duration: 0.36, ease: SHEET_EXIT_EASE };

type Outcome = "Yes" | "No";
export type FeedTab = "home" | "search" | "bookmarks" | "profile";

type TradeFlowState = {
  market: Market;
  outcome: Outcome;
  amount: number;
  storyDialog?: HTMLDialogElement;
};

type FeedCategory = {
  id: "trending" | Topic;
  label: string;
  icon: string;
};

const FEED_CATEGORIES: FeedCategory[] = [
  {
    id: "trending",
    label: "Trending",
    icon: "/worm-app-3/categories/arrow.png?v=3",
  },
  {
    id: "culture",
    label: "Culture",
    icon: "/worm-app-3/categories/alien.png?v=3",
  },
  {
    id: "sports",
    label: "Sports",
    icon: "/worm-app-3/categories/soccer.png?v=3",
  },
  {
    id: "crypto",
    label: "Crypto",
    icon: "/worm-app-3/categories/cash.png?v=3",
  },
  {
    id: "tech",
    label: "Tech",
    icon: "/worm-app-3/categories/crystal-a.png?v=3",
  },
  {
    id: "politics",
    label: "Politics",
    icon: "/worm-app-3/categories/flag-r.png?v=3",
  },
];

function eventOption(contract: Market): MarketScreenOption {
  return {
    id: `${contract.id}-Yes`,
    label: contract.affirmativeLabel ?? "Yes",
    portrait: contract.outcomePortrait,
    percent: contract.yesPercent,
    color: MARKET_COLORS.gain.accent,
  };
}

function toMarketScreenData(market: Market): {
  market: MarketScreenMarket;
  pick: MarketScreenPick;
} {
  const results = MATCH_RESULT_MARKETS[market.id];
  const eventOptions = EVENT_OUTCOME_MARKETS[market.id]?.map(eventOption);
  const yesOption = {
    id: `${market.id}-Yes`,
    label: "Yes",
    percent: market.yesPercent,
    color: MARKET_COLORS.gain.accent,
  };
  const noOption = {
    id: `${market.id}-No`,
    label: "No",
    percent: 100 - market.yesPercent,
    color: MARKET_COLORS.loss.accent,
  };
  return {
    market: {
      id: market.id,
      kind: market.topic === "crypto" ? "crypto" : "topic",
      title: market.category,
    },
    pick: {
      id: market.id,
      title: market.match?.title ?? market.question,
      background: market.match ? undefined : market.backdrop ?? market.thumb,
      video: market.video,
      match: market.match,
      rules: market.rules,
      context: market.context,
      resolvedOutcome: market.resolvedOutcome,
      moreMarketsUrl: market.moreMarketsUrl,
      options: eventOptions ?? (results && market.match ? [
        { ...yesOption, label: market.match.home.name },
        { id: `${results.draw.id}-Yes`, label: "Draw", percent: results.draw.yesPercent, color: "#737373" },
        { ...noOption, id: `${results.away.id}-Yes`, label: market.match.away.name, percent: results.away.yesPercent },
      ] : [yesOption, noOption]),
    },
  };
}

function resolveMarketOption(market: Market, option: MarketScreenOption): { market: Market; outcome: Outcome } {
  const contract = EVENT_OUTCOME_MARKETS[market.id]?.find(({ id }) => option.id === `${id}-Yes`);
  if (contract) return { market: contract, outcome: "Yes" };
  const results = MATCH_RESULT_MARKETS[market.id];
  if (results && option.id === `${results.draw.id}-Yes`) return { market: results.draw, outcome: "Yes" };
  if (results && option.id === `${results.away.id}-Yes`) return { market: results.away, outcome: "Yes" };
  return { market, outcome: option.id === `${market.id}-No` ? "No" : "Yes" };
}

function resolveFeedOutcome(market: Market, outcome: Outcome): { market: Market; outcome: Outcome } {
  const alternative = EVENT_OUTCOME_MARKETS[market.id]?.[1] ?? MATCH_RESULT_MARKETS[market.id]?.away;
  return outcome === "No" && alternative ? { market: alternative, outcome: "Yes" } : { market, outcome };
}

function soccerTradePresentation(market: Market, outcome: Outcome) {
  const parent = market.parentMarketId
    ? MARKETS.find(({ id }) => id === market.parentMarketId)
    : market;
  if (!parent?.match) return undefined;

  const { match } = parent;
  let selectedTeam;
  if (outcome === "Yes") {
    if (market.id === parent.id) selectedTeam = match.home;
    if (market.id === MATCH_RESULT_MARKETS[parent.id]?.away.id) selectedTeam = match.away;
  }
  return { title: match.title, selectedTeam };
}

function toTradeMarket(market: Market): PolymarketMarketData {
  const yes = market.yesPercent / 100;
  const no = 1 - yes;
  return {
    marketId: market.id,
    title: market.question,
    slug: market.id,
    category: market.category,
    yesPrice: yes,
    noPrice: no,
    volumeUsd: 0,
    volume24h: 0,
    liquidityUsd: 0,
    image: market.thumb,
    closesAt: null,
    isResolved: Boolean(market.resolvedOutcome),
    price24hChange: null,
    eventTitle: market.match?.title ?? market.category,
    groupItemTitle: null,
  };
}

function amountFromOffset(offsetX: number) {
  const abs = Math.abs(offsetX);
  // Hold $0 until the bet panel is fully revealed, then dial $MIN_BET–$MAX_BET.
  const deadzone = MARKET_SWIPE_MAX * MARKET_SWIPE_REVEAL_RATIO;
  if (abs <= deadzone) return 0;
  const progress = Math.min(1, (abs - deadzone) / (MARKET_SWIPE_MAX - deadzone));
  const raw = MIN_BET + progress * (MAX_BET - MIN_BET);
  return Math.round(raw / BET_STEP) * BET_STEP;
}

function isComboZone(offsetX: number) {
  return Math.abs(offsetX) >= COMBO_ARM_PX;
}

export function toComboPick(market: Market, outcome: Outcome): ComboSheetPick {
  const percent =
    outcome === "Yes" ? market.yesPercent : 100 - market.yesPercent;
  const match = (MARKETS.find(({ id }) => id === market.parentMarketId) ?? market).match;
  const matchup = match ?? market.bundleMatch;
  const label = marketOutcomeLabel(market, outcome) ?? (outcome === "Yes"
    ? matchup?.home.name ?? "Happens"
    : matchup ? `${matchup.home.name} doesn’t win` : "Doesn’t happen");
  return {
    id: `${market.id}-${outcome}`,
    groupId: market.parentMarketId ?? market.id,
    label: `${label} · ${percent}%`,
    subtitle: matchup?.title ?? market.question.replace(/^Will /, "").replace(/\?$/, ""),
    logo: market.thumb,
    percent,
  };
}

const sportsComboPicks: ComboFeedPick[] = [
  { marketId: "barca-madrid", title: "Barcelona to win", logo: "/worm-app-3/logos/barcelona.png" },
  { marketId: "man-city-leeds", title: "Manchester City to win" },
  { marketId: "coventry-ipswich", title: "Coventry City to win" },
].flatMap(({ marketId, title, logo }) => {
  const market = MARKETS.find(({ id }) => id === marketId);
  return market ? [{ ...toComboPick(market, "Yes"), title, percent: market.yesPercent, logo: logo ?? market.thumb }] : [];
});

export const comboSpotlightCards: readonly ComboSpotlightCard[] = [
  {
    id: "sports",
    title: "Sports Combo",
    backgroundColor: "#BDFA45",
    darkText: true,
    picks: sportsComboPicks,
  },
  ...popularBundles.map(({ title, spotlightColor, picks }) => ({
    id: title,
    title,
    backgroundColor: spotlightColor,
    picks: picks.map(({ market, label }) => ({
      ...toComboPick(market, "Yes"),
      title: label,
      percent: market.yesPercent,
    })),
  })),
].filter(({ picks }) => picks.length >= 2);

const BREAKING_MARKET = MARKETS.find(({ breakingNews }) => breakingNews);
const BREAKING_GAUGE_COLOR = "#F74657";

const gaugeEmbers = [
  { x: -17, y: -38, size: 1.25, start: 0.05, end: 0.43, color: "#FFE1A8" },
  { x: 9, y: -50, size: 1, start: 0.09, end: 0.5, color: "#FFAA68" },
  { x: -28, y: -31, size: 0.85, start: 0.13, end: 0.42, color: "#FF8D56" },
  { x: 20, y: -42, size: 1.45, start: 0.17, end: 0.51, color: "#FFD38B" },
  { x: -6, y: -55, size: 1.1, start: 0.46, end: 0.95, color: "#FFE7AD" },
  { x: 4, y: -29, size: 0.9, start: 0.49, end: 0.79, color: "#FFAA68" },
  { x: -23, y: -46, size: 1.2, start: 0.52, end: 0.94, color: "#FFD38B" },
  { x: 26, y: -27, size: 0.8, start: 0.56, end: 0.83, color: "#FF8D56" },
  { x: -11, y: -45, size: 1.35, start: 0.61, end: 0.98, color: "#FFE1A8" },
] as const;

function GaugeEmber({ phase, ember }: { phase: MotionValue<number>; ember: typeof gaugeEmbers[number] }) {
  const age = useTransform(phase, [ember.start, ember.end], [0, 1]);
  const x = useTransform(age, [0, 0.22, 0.67, 1], [0, ember.x * 0.15, ember.x * 0.72, ember.x]);
  const y = useTransform(age, [0, 0.22, 0.67, 1], [-3, ember.y * 0.36, ember.y * 0.78, ember.y]);
  const radius = useTransform(age, [0.22, 1], [ember.size, 0.25]);
  const opacity = useTransform(age, [0, 0.22, 0.67, 1], [0, 0.95, 0.55, 0]);

  return <motion.circle r={radius} fill={ember.color} style={{ x, y, opacity }} />;
}

function GaugeHeat({ progress, shakeX, cx, cy, radius, stroke }: {
  progress: MotionValue<number>;
  shakeX: MotionValue<number>;
  cx: number;
  cy: number;
  radius: number;
  stroke: number;
}) {
  const surgePhase = useMotionValue(0);
  const surgePeak = useMotionValue(0);
  const surgeFraction = useTransform(surgePhase, [0, 0.22, 0.44, 0.66, 1], [0, 0.55, 0.15, 1, 0], { ease: easeInOut });
  const maxLength = Math.PI * radius;
  const tipLength = useTransform(() => {
    const base = progress.get();
    return base + Math.max(0, Math.min(maxLength - base, surgePeak.get())) * surgeFraction.get();
  });
  const pointX = (length: number) => cx - radius * Math.cos(length / radius);
  const pointY = (length: number) => cy - radius * Math.sin(length / radius);
  const x = useTransform(tipLength, pointX);
  const y = useTransform(tipLength, pointY);
  const extension = useTransform(() => {
    const start = progress.get();
    const end = tipLength.get();
    return `M ${pointX(start)} ${pointY(start)} A ${radius} ${radius} 0 0 1 ${pointX(end)} ${pointY(end)}`;
  });
  const opacity = useTransform(progress, [0, 3, maxLength - 1, maxLength], [0, 1, 1, 0]);

  useEffect(() => {
    let active = true;
    let animation: ReturnType<typeof animate>;
    let shakeAnimation: ReturnType<typeof animate>;

    function playSurge(delay: number) {
      const peak = 7 + Math.random() * 8;
      const duration = 1.1 + Math.random() * 0.7;
      const direction = Math.random() < 0.5 ? -1 : 1;
      const offset = direction * (0.8 + (peak - 7) * 0.22);
      surgePeak.set(peak);
      shakeAnimation = animate(shakeX, [0, offset, -offset * 0.55, offset * 0.2, 0], {
        delay: delay + duration * 0.66 - 0.04,
        duration: 0.26,
        times: [0, 0.18, 0.42, 0.68, 1],
        ease: "easeOut",
      });
      animation = animate(surgePhase, [0, 1], {
        duration,
        delay,
        ease: "linear",
        onComplete: () => {
          if (active) playSurge(0.9 + Math.random() * 1.7);
        },
      });
    }

    playSurge(0.95);
    return () => {
      active = false;
      animation.stop();
      shakeAnimation.stop();
      shakeX.set(0);
    };
  }, [shakeX, surgePeak, surgePhase]);

  return (
    <>
      <motion.path d={extension} fill="none" stroke={BREAKING_GAUGE_COLOR} strokeWidth={stroke} strokeLinecap="round" />
      <motion.g style={{ x, y, opacity }}>
        <motion.circle
          r={10}
          fill={BREAKING_GAUGE_COLOR}
          style={{ filter: "blur(6px)" }}
          animate={{ opacity: [0.44, 0.85, 0.44] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        />
        <g style={{ filter: "drop-shadow(0 0 1.5px rgb(255 117 76 / 0.55))" }}>
          {gaugeEmbers.map((ember) => (
            <GaugeEmber key={ember.start} phase={surgePhase} ember={ember} />
          ))}
        </g>
      </motion.g>
    </>
  );
}

function OddsSpikeFlame({ animated }: { animated: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4 shrink-0 overflow-visible">
      <motion.g
        initial={false}
        style={{ originX: 0.5, originY: 1 }}
        animate={animated ? { rotate: [0, -7, 5, -3, 0], scaleY: [1, 0.88, 1.08, 0.94, 1] } : { rotate: 0, scaleY: 1 }}
        transition={animated ? { duration: 1.35, repeat: Infinity, ease: "easeInOut" } : { duration: 0 }}
      >
        <path
          d="M10.8 1.4c.5 3.8 5.7 5.2 5.7 10.2a6.5 6.5 0 1 1-13 0c0-2 1-4 2.8-5.5-.1 1.7.4 2.8 1.4 3.5-.1-3.5 1-6.1 3.1-8.2Z"
          fill="#FF594D"
        />
        <motion.path
          d="M10.3 9.4c.6 1.9 2.7 2.9 2.7 5.2a3.1 3.1 0 0 1-6.2 0c0-1.6 1.5-2.7 3.5-5.2Z"
          fill="#FFD38B"
          initial={false}
          style={{ originX: 0.5, originY: 1 }}
          animate={animated ? { scaleY: [1, 0.84, 1.08, 1] } : { scaleY: 1 }}
          transition={animated ? { duration: 0.95, repeat: Infinity, ease: "easeInOut" } : { duration: 0 }}
        />
      </motion.g>
    </svg>
  );
}

function oddsSpikeCaption(previousPercent: number, currentPercent: number) {
  return `${previousPercent}% → ${currentPercent}% in 1h`;
}

function ChanceGauge({ percent, caption, breaking = false, paused = false }: {
  percent: number;
  caption?: string;
  breaking?: boolean;
  paused?: boolean;
}) {
  const width = 220;
  const height = 128;
  const stroke = 16;
  const r = 96;
  const cx = width / 2;
  const cy = height - 4;
  const circumference = Math.PI * r;
  const target = Math.max(0, Math.min(100, percent));
  const targetFilled = (target / 100) * circumference;

  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(false);
  const reducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(0);
  const displayRef = useRef(0);
  const playedRef = useRef(false);
  const progress = useMotionValue(0);
  const shakeX = useMotionValue(0);
  const dashOffset = useTransform(progress, (p) => circumference - p);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const isVisible = entry.isIntersecting && entry.intersectionRatio >= 0.35;
        if (isVisible) setInView(true);
        if (breaking) setVisible(isVisible);
      },
      { threshold: [0, 0.35, 0.6] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [breaking]);

  useEffect(() => {
    if (!inView || paused) return;
    if (playedRef.current) {
      const controls = animate(progress, targetFilled, {
        duration: 0.45,
        ease: [0.22, 1, 0.36, 1],
      });
      const valueControls = animate(displayRef.current, target, {
        duration: 0.45,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (v) => {
          const next = Math.round(v);
          displayRef.current = next;
          setDisplay(next);
        },
      });
      return () => {
        controls.stop();
        valueControls.stop();
      };
    }
    playedRef.current = true;
    progress.set(0);
    displayRef.current = 0;
    setDisplay(0);
    const controls = animate(progress, targetFilled, {
      duration: 0.95,
      ease: [0.22, 1, 0.36, 1],
    });
    const valueControls = animate(0, target, {
      duration: 0.95,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        const next = Math.round(v);
        displayRef.current = next;
        setDisplay(next);
      },
    });
    return () => {
      controls.stop();
      valueControls.stop();
    };
  }, [inView, paused, progress, target, targetFilled]);

  return (
    <motion.div ref={rootRef} className="relative mx-auto w-[220px] pb-6" style={breaking ? { x: shakeX } : undefined}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="block overflow-visible"
        aria-hidden
      >
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={breaking ? "rgba(255,255,255,0.22)" : "#EDEDED"}
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        <motion.path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={breaking ? BREAKING_GAUGE_COLOR : "#111111"}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          style={{ strokeDashoffset: dashOffset }}
        />
        {breaking && visible && !reducedMotion && !paused && <GaugeHeat progress={progress} shakeX={shakeX} cx={cx} cy={cy} radius={r} stroke={stroke} />}
      </svg>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-0.5 flex-col items-center">
        <p className={`text-[44px] font-semibold leading-none tabular-nums ${breaking ? "text-white" : "text-black"}`}>
          {display}%
        </p>
        <p className={`mt-1 flex items-center gap-1 text-center text-[15px] font-medium ${breaking ? "text-white/75" : "text-black/35"}`}>
          {caption ?? "Chance"}
          {breaking && caption && <OddsSpikeFlame animated={visible && !reducedMotion && !paused} />}
        </p>
      </div>
    </motion.div>
  );
}

function amountFontSize(amount: number) {
  const t = Math.min(1, Math.max(0, amount / MAX_BET));
  return MARKET_SWIPE_LABEL_MIN + t * (MARKET_SWIPE_LABEL_MAX - MARKET_SWIPE_LABEL_MIN);
}

function toWinFromAmount(amount: number, percent: number) {
  if (amount <= 0 || percent <= 0) return 0;
  return amount / (percent / 100);
}

function formatToWin(value: number) {
  const rounded = Math.round(value);
  return `$${rounded.toLocaleString("en-US")}`;
}

function livePercentBounds(anchor: number): [number, number] {
  const a = Math.max(1, Math.min(99, anchor));
  // High-probability sides keep the fuller 75–88 bar; others hug true odds.
  if (a >= 70) return [LIVE_PERCENT_HIGH_MIN, LIVE_PERCENT_HIGH_MAX];
  return [
    Math.max(1, Math.round(a - LIVE_PERCENT_BAND)),
    Math.min(99, Math.round(a + LIVE_PERCENT_BAND)),
  ];
}

function clampLivePercent(value: number, anchor: number) {
  const [min, max] = livePercentBounds(anchor);
  return Math.min(max, Math.max(min, value));
}

function positionOdds(position: PlacedPosition, market?: Market) {
  if (!market) return position.entryPercent;
  return position.outcome === "Yes" ? market.yesPercent : 100 - market.yesPercent;
}

type SimulatedPositionOdds = { outcome: Outcome; percent: number };

function currentPositionOdds(
  position: PlacedPosition,
  market: Market | undefined,
  simulated?: SimulatedPositionOdds,
) {
  const anchor = positionOdds(position, market);
  return simulated?.outcome === position.outcome
    ? simulated.percent
    : clampLivePercent(anchor, anchor);
}

function BetReveal({
  side,
  amountMV,
  percent,
  comboArmed,
  comboRemove,
  opacity,
  width,
}: {
  side: Outcome;
  amountMV: MotionValue<number>;
  percent: number;
  comboArmed: boolean;
  comboRemove: boolean;
  opacity: ReturnType<typeof useTransform<number, number>>;
  width: ReturnType<typeof useTransform<number, number>>;
}) {
  const [amount, setAmount] = useState(0);
  useMotionValueEvent(amountMV, "change", (value) => {
    setAmount((prev) => (prev === value ? prev : value));
  });

  const fontSize = amountFontSize(amount);
  const dollarSize = fontSize * 0.62;
  const isYes = side === "Yes";
  const toWin = toWinFromAmount(amount, percent);
  const showAmount = amount > 0;

  return (
    <motion.div
      aria-hidden
      className={`absolute inset-y-0 flex items-center justify-center overflow-visible ${
        isYes ? "left-0" : "right-0"
      }`}
      style={{ opacity, width }}
    >
      <div className="relative z-[1] flex min-w-[120px] flex-col items-center justify-center px-2">
        <AnimatePresence mode="wait" initial={false}>
          {comboArmed ? (
            <motion.div
              key={comboRemove ? "combo-remove" : "combo-add"}
              initial={{ opacity: 0, scale: 0.72 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ type: "spring", stiffness: 480, damping: 28 }}
              className="flex flex-col items-center"
            >
              <span className="flex size-[56px] items-center justify-center rounded-full bg-black text-white">
                <svg
                  viewBox="0 0 24 24"
                  width={28}
                  height={28}
                  fill="none"
                  aria-hidden
                >
                  {comboRemove ? (
                    <path
                      d="M5 12h14"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                  ) : (
                    <path
                      d="M12 5v14M5 12h14"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                  )}
                </svg>
              </span>
              <p className="mt-2.5 text-center text-[13px] font-bold text-black">
                {comboRemove ? "Remove from bundle" : "Add to bundle"}
              </p>
            </motion.div>
          ) : showAmount ? (
            <motion.div
              key="amount"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center justify-center"
            >
              <p className="text-[13px] font-semibold tracking-[0.02em] text-black/45">
                Predict
              </p>
              <p
                className="mt-1 flex items-baseline justify-center text-black transition-[font-size] duration-100 ease-out"
                style={{ fontSize }}
              >
                <span
                  className="font-semibold leading-none"
                  style={{ fontSize: dollarSize }}
                >
                  $
                </span>
                <span className="font-semibold leading-none tabular-nums">
                  {amount}
                </span>
              </p>
              <p className="mt-1 whitespace-nowrap text-[13px] font-bold text-black">
                To win{" "}
                <span className="tabular-nums" style={{ color: MARKET_COLORS.gain.text }}>
                  {formatToWin(toWin)}
                </span>
              </p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export function MarketCard({
  market,
  breakingNews,
  comboOutcomes,
  activePositions,
  onOpenMarket,
  socialActions,
  onCommitTrade,
  onToggleCombo,
  onCashOut,
}: {
  market: Market;
  breakingNews?: Market["breakingNews"];
  comboOutcomes: Set<string>;
  activePositions: ActivePosition[];
  onOpenMarket: (market: Market) => void;
  socialActions: { onOpenProfile: (profile: PublicProfile) => void; onOpenPositions: () => void };
  onCommitTrade: (market: Market, outcome: Outcome, amount: number) => void;
  onToggleCombo: (market: Market, outcome: Outcome) => void;
  onCashOut: (position: PlacedPosition) => void;
}) {
  const { market: rightMarket, outcome: rightOutcome } = resolveFeedOutcome(market, "No");
  const rightPercent = rightOutcome === "Yes" ? rightMarket.yesPercent : 100 - market.yesPercent;
  const leftLabel = market.match?.home.shortName ?? market.affirmativeLabel ?? "Yes";
  const rightLabel = market.match?.away.shortName ?? rightMarket.affirmativeLabel ?? "No";
  const stackOdds = market.alternatives?.length && Math.max(leftLabel.length, rightLabel.length) > 10;

  function actionLabel(label: string, percent: number) {
    if (!stackOdds) return `${label} ${percent}%`;
    return (
      <span className="flex flex-col items-center gap-0.5 leading-tight">
        <span className="text-[14px]">{label}</span>
        <span className="tabular-nums">{percent}%</span>
      </span>
    );
  }
  const activity = market.social;
  const featuredPredictor = activity && PUBLIC_PROFILES.find(({ name }) => name === activity.name);
  const [dragAmount, setDragAmount] = useState(0);
  const [dragOutcome, setDragOutcome] = useState<Outcome | null>(null);
  const [comboArmed, setComboArmed] = useState(false);
  const [dragging, setDragging] = useState(false);
  const yesInCombo = comboOutcomes.has(`${market.id}-Yes`);
  const noInCombo = comboOutcomes.has(`${rightMarket.id}-${rightOutcome}`);
  const primaryPosition = activePositions[0];
  const hasPosition = activePositions.length > 0;
  const resolvedOutcome = market.resolvedOutcome;
  const canPredict = !hasPosition && !resolvedOutcome;
  const immersive = Boolean(breakingNews || market.video || market.backdrop);
  // Controller-style wash once a position is open (media + white cards).
  const atmosphereVariant: "green" | "red" =
    primaryPosition &&
    cashOutValue(primaryPosition.position, primaryPosition.currentPercent) >= primaryPosition.position.stake
      ? "green"
      : "red";
  const chrome = immersive;
  const x = useMotionValue(0);
  const yesAmountMV = useMotionValue(0);
  const noAmountMV = useMotionValue(0);
  const committedRef = useRef(false);
  const lastAmountRef = useRef(0);
  const lastOutcomeRef = useRef<Outcome | null>(null);
  const lastComboArmedRef = useRef(false);
  const [cardPressed, setCardPressed] = useState(false);
  const cardTapRef = useRef<{ pointerId: number; x: number; y: number } | null>(null);

  const onOutcomeClick = useCallback(
    (outcome: Outcome) => {
      hapticTap();
      const selection = resolveFeedOutcome(market, outcome);
      onCommitTrade(selection.market, selection.outcome, 0);
    },
    [market, onCommitTrade],
  );

  const yesOpacity = useTransform(x, [0, 20, 48], [0, 0.7, 1]);
  const noOpacity = useTransform(x, [0, -20, -48], [0, 0.7, 1]);
  const yesWidth = useTransform(x, (v) => Math.max(0, v));
  const noWidth = useTransform(x, (v) => Math.max(0, -v));

  const syncDragFromX = useCallback(() => {
    const latest = x.get();
    const nextAmount = amountFromOffset(latest);
    const nextOutcome = outcomeFromOffset(latest);
    const nextCombo = isComboZone(latest);

    if (nextAmount !== lastAmountRef.current) {
      // Must run in the pointer gesture (onDrag), not a motion subscription —
      // otherwise navigator.vibrate is dropped outside user activation.
      if (nextAmount > 0) hapticStep();
      lastAmountRef.current = nextAmount;
      setDragAmount(nextAmount);
    }
    yesAmountMV.set(nextOutcome === "Yes" ? nextAmount : 0);
    noAmountMV.set(nextOutcome === "No" ? nextAmount : 0);

    if (nextOutcome !== lastOutcomeRef.current) {
      lastOutcomeRef.current = nextOutcome;
      setDragOutcome(nextOutcome);
    }
    if (nextCombo !== lastComboArmedRef.current) {
      if (nextCombo) hapticNudge();
      lastComboArmedRef.current = nextCombo;
      setComboArmed(nextCombo);
    }
  }, [noAmountMV, x, yesAmountMV]);

  const snapBack = useCallback(() => {
    void animate(x, 0, { type: "spring", stiffness: 420, damping: 36 });
    lastAmountRef.current = 0;
    lastOutcomeRef.current = null;
    lastComboArmedRef.current = false;
    yesAmountMV.set(0);
    noAmountMV.set(0);
    setDragAmount(0);
    setDragOutcome(null);
    setComboArmed(false);
  }, [noAmountMV, x, yesAmountMV]);

  return (
    <div className="relative overflow-visible">
      {/* Each swipe reveals the corresponding feed action. */}
      {canPredict ? (
        <>
          <BetReveal
            side="Yes"
            amountMV={yesAmountMV}
            percent={market.yesPercent}
            comboArmed={dragOutcome === "Yes" && comboArmed}
            comboRemove={yesInCombo}
            opacity={yesOpacity}
            width={yesWidth}
          />
          <BetReveal
            side="No"
            amountMV={noAmountMV}
            percent={rightPercent}
            comboArmed={dragOutcome === "No" && comboArmed}
            comboRemove={noInCombo}
            opacity={noOpacity}
            width={noWidth}
          />
        </>
      ) : null}

      <motion.article
        layout="size"
        drag={canPredict ? "x" : false}
        dragConstraints={{
          left: -(MARKET_SWIPE_MAX + COMBO_OVERDRAG_PX),
          right: MARKET_SWIPE_MAX + COMBO_OVERDRAG_PX,
        }}
        dragElastic={0.12}
        dragDirectionLock
        dragMomentum={false}
        animate={{ scale: cardPressed || dragging ? 0.97 : 1 }}
        transition={{ type: "spring", stiffness: 480, damping: 36 }}
        style={{
          x,
          touchAction: "pan-y",
        }}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget || event.repeat) return;
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          playPress();
          hapticTap();
          onOpenMarket(market);
        }}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          const target = event.target as Element;
          // Controls keep their own press scale — don't shrink the whole card.
          if (target.closest("button, a, input, [data-no-card-tap]")) return;
          cardTapRef.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
          setCardPressed(true);
        }}
        onPointerMove={(event) => {
          const tap = cardTapRef.current;
          if (tap?.pointerId !== event.pointerId) return;
          if (Math.hypot(event.clientX - tap.x, event.clientY - tap.y) > 10) {
            cardTapRef.current = null;
            setCardPressed(false);
          }
        }}
        onPointerUp={(event) => {
          const tap = cardTapRef.current;
          if (tap?.pointerId !== event.pointerId) return;
          cardTapRef.current = null;
          setCardPressed(false);
          if (Math.hypot(event.clientX - tap.x, event.clientY - tap.y) > 10) return;
          playPress();
          hapticTap();
          onOpenMarket(market);
        }}
        onLostPointerCapture={(event) => {
          if (cardTapRef.current?.pointerId !== event.pointerId) return;
          cardTapRef.current = null;
          setCardPressed(false);
        }}
        onDragStart={() => {
          if (!canPredict) return;
          unlockHaptics();
          committedRef.current = false;
          setDragging(true);
          setCardPressed(true);
        }}
        onDrag={() => {
          if (!canPredict) return;
          syncDragFromX();
        }}
        onDragEnd={(_, info) => {
          if (!canPredict) return;
          setDragging(false);
          setCardPressed(false);
          const offset = x.get();
          const amount = amountFromOffset(offset);
          const outcome = outcomeFromOffset(offset);
          const combo = isComboZone(offset);
          if (combo && outcome && !committedRef.current) {
            committedRef.current = true;
            hapticSuccess();
            void animate(x, 0, { type: "spring", stiffness: 380, damping: 34 });
            lastAmountRef.current = 0;
            lastOutcomeRef.current = null;
            lastComboArmedRef.current = false;
            yesAmountMV.set(0);
            noAmountMV.set(0);
            setDragAmount(0);
            setDragOutcome(null);
            setComboArmed(false);
            const selection = resolveFeedOutcome(market, outcome);
            onToggleCombo(selection.market, selection.outcome);
            return;
          }
          const flicked =
            Math.abs(info.offset.x) > 56 ||
            Math.abs(info.velocity.x) > 700 ||
            amount >= COMMIT_AMOUNT;
          if (
            flicked &&
            outcome &&
            amount >= COMMIT_AMOUNT &&
            !committedRef.current
          ) {
            committedRef.current = true;
            hapticSuccess();
            const finalAmount = Math.max(COMMIT_AMOUNT, amount);
            void animate(x, 0, { type: "spring", stiffness: 380, damping: 34 });
            lastAmountRef.current = 0;
            lastOutcomeRef.current = null;
            lastComboArmedRef.current = false;
            yesAmountMV.set(0);
            noAmountMV.set(0);
            setDragAmount(0);
            setDragOutcome(null);
            setComboArmed(false);
            const selection = resolveFeedOutcome(market, outcome);
            onCommitTrade(selection.market, selection.outcome, finalAmount);
            return;
          }
          snapBack();
        }}
        className={`relative touch-pan-y overflow-hidden will-change-transform ${MARKET_CARD_RADIUS} ${
          chrome
            ? `${MARKET_MEDIA_CARD_MIN_HEIGHT} ${MARKET_MEDIA_CARD}`
            : hasPosition
              ? "flex min-h-[420px] flex-col bg-white px-5 pb-6 pt-5 shadow-[0_1px_0_rgba(0,0,0,0.04)]"
              : "bg-white px-5 pb-6 pt-5 shadow-[0_1px_0_rgba(0,0,0,0.04)]"
        } ${
          !canPredict
            ? "cursor-default"
            : dragging
              ? "cursor-grabbing"
              : "cursor-grab"
        }`}
      >
        {breakingNews ? null : market.video ? (
          <MarketVideoBg src={market.video} poster={market.thumb} />
        ) : market.backdrop ? (
          <MarketImageBg src={market.backdrop} objectPosition={market.imagePosition} />
        ) : null}
        <AnimatePresence>
          {hasPosition && !resolvedOutcome ? (
            <motion.div
              key={`atmosphere-${market.id}`}
              className="pointer-events-none absolute inset-0 z-[1]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            >
              <MarketCardAtmosphere
                variant={atmosphereVariant}
                tone={immersive ? "media" : "light"}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>

        {breakingNews ? (
          <BreakingMarketHeader market={market} signal={breakingNews} />
        ) : (
          <MarketCardHeader
            category={market.category}
            question={market.match?.title ?? market.question}
            immersive={chrome}
            thumbnail={!chrome && !market.match ? market.thumb : undefined}
          />
        )}

        {market.match && (
          <div className="relative z-[2] my-10">
            <MatchScoreboard match={market.match} />
          </div>
        )}

        {chrome && !hasPosition ? (
          <div
            className="pointer-events-none relative z-[2] min-h-[180px] flex-1"
            aria-hidden
          />
        ) : null}

        <AnimatePresence mode="popLayout" initial={false}>
          {resolvedOutcome ? (
            <div key="market-resolution" className="relative z-[2] mt-auto pt-5">
              <MarketResolution outcome={resolvedOutcome} position={primaryPosition?.position} immersive={chrome} />
            </div>
          ) : hasPosition ? activePositions.map(({ position, currentPercent, stickerReady }) => (
            <motion.div
              key={`position-${position.marketId}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6, pointerEvents: "none" }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="relative z-[2] mt-auto flex min-h-0 w-full flex-1 flex-col overflow-hidden"
            >
              <PositionFooter
                position={position}
                currentPercent={currentPercent}
                video={chrome}
                stickerReady={stickerReady}
                onCashOut={() => onCashOut(position)}
                className="mt-0"
              />
            </motion.div>
          )) : !chrome && market.alternatives?.length ? (
            <div key="event-actions" className="relative z-[2] mt-6 flex flex-col gap-2">
              {[market, rightMarket].map((contract, index) => {
                const side = index === 0 ? "Yes" : "No";
                const selected = index === 0 ? yesInCombo : noInCombo;
                const accent = index === 0 ? MARKET_COLORS.gain.accent : MARKET_COLORS.loss.accent;
                return (
                  <MarketOptionRow
                    key={contract.id}
                    option={eventOption(contract)}
                    compact
                    activeColor={selected || dragOutcome === side ? accent : undefined}
                    muted={dragOutcome !== null && dragOutcome !== side}
                    onClick={() => onOutcomeClick(side)}
                  />
                );
              })}
            </div>
          ) : (
            <motion.div
              key="trade-actions"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              {!chrome && !market.match ? (
                <div className="relative z-[2] mb-2 mt-6">
                  <ChanceGauge percent={market.yesPercent} />
                </div>
              ) : null}
              <div
                className={`relative z-[2] grid grid-cols-2 gap-2.5 ${
                  chrome || market.match ? "mt-auto" : "mt-8"
                }`}
              >
                <button
                  type="button"
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={() => onOutcomeClick("Yes")}
                  className={`${MARKET_CARD_ACTION} ${market.match ? "whitespace-nowrap px-2 text-center leading-tight" : ""} ${
                    dragOutcome === "No"
                      ? chrome
                        ? MARKET_MEDIA_ACTION_MUTED
                        : "bg-black/[0.05] text-black/35"
                      : yesInCombo || dragOutcome === "Yes"
                        ? "text-white"
                        : chrome
                          ? MARKET_MEDIA_ACTION
                          : MARKET_LIGHT_ACTION
                  }`}
                  style={
                    yesInCombo || dragOutcome === "Yes"
                      ? { backgroundColor: MARKET_COLORS.gain.accent, color: MARKET_COLORS.gain.onAccent }
                      : undefined
                  }
                >
                  {actionLabel(leftLabel, market.yesPercent)}
                </button>
                <button
                  type="button"
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={() => onOutcomeClick("No")}
                  className={`${MARKET_CARD_ACTION} ${market.match ? "whitespace-nowrap px-2 text-center leading-tight" : ""} ${
                    dragOutcome === "Yes"
                      ? chrome
                        ? MARKET_MEDIA_ACTION_MUTED
                        : "bg-black/[0.05] text-black/35"
                      : noInCombo || dragOutcome === "No"
                        ? "text-white"
                        : chrome
                          ? MARKET_MEDIA_ACTION
                          : MARKET_LIGHT_ACTION
                  }`}
                  style={
                    noInCombo || dragOutcome === "No"
                      ? { backgroundColor: MARKET_COLORS.loss.accent }
                      : undefined
                  }
                >
                  {actionLabel(rightLabel, rightPercent)}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {activity && featuredPredictor ? (
          <p
            className={`relative z-[2] mt-4 text-center text-[13px] font-medium ${
              chrome ? "text-white/60" : "text-black/40"
            }`}
          >
            <button type="button" aria-haspopup="dialog" className={`font-semibold ${chrome ? "text-white" : "text-black"}`} onPointerDown={(event) => event.stopPropagation()} onClick={() => socialActions.onOpenProfile(featuredPredictor)}>{featuredPredictor.name}</button>
            {" & "}
            <button type="button" aria-haspopup="dialog" className={`font-semibold ${chrome ? "text-white" : "text-black"}`} onPointerDown={(event) => event.stopPropagation()} onClick={socialActions.onOpenPositions}>{activity.others} others</button>
            {" predicted"}
          </p>
        ) : null}
      </motion.article>
    </div>
  );
}

const PROFILE_NAME = "Nass";
const STORY_USERS = [
  { name: PROFILE_NAME, avatar: "1", follows: [], predictions: [
    { marketId: "nvidia-ceo", outcome: "Yes", stake: 25, entryPercent: 16 },
    { marketId: "scotus-ai", outcome: "Yes", stake: 10, entryPercent: 52 },
  ] },
  { name: "Tanya", avatar: "6", follows: ["1", "leen", "2"], predictions: [
    { marketId: "fed-cut", outcome: "Yes", stake: 20, entryPercent: 49 },
  ] },
  { name: "Leen", avatar: "leen", follows: ["1", "6", "4"], predictions: [
    { marketId: "openai-ipo", outcome: "Yes", stake: 25, entryPercent: 38 },
    { marketId: "midterm-turnout", outcome: "No", stake: 15, entryPercent: 63 },
    { marketId: "met-gala-theme", outcome: "Yes", stake: 10, entryPercent: 21 },
  ] },
  { name: "Maya", avatar: "2", follows: ["1", "leen", "3"], predictions: [
    { marketId: "lakers-celtics", outcome: "No", stake: 30, entryPercent: 55 },
    { marketId: "grammys-album", outcome: "Yes", stake: 12, entryPercent: 39 },
  ] },
  { name: "Sam", avatar: "3", follows: ["1", "2", "5"], predictions: [
    { marketId: "btc-100k", outcome: "Yes", stake: 25, entryPercent: 57 },
    { marketId: "netflix-top-title", outcome: "No", stake: 15, entryPercent: 56 },
  ] },
  { name: "Priya", avatar: "4", follows: ["1", "6", "3"], predictions: [
    { marketId: "eth-5k", outcome: "Yes", stake: 20, entryPercent: 42 },
    { marketId: "spotify-global-1", outcome: "Yes", stake: 10, entryPercent: 50 },
  ] },
  { name: "Jordan", avatar: "5", follows: ["1", "leen", "4"], predictions: [
    { marketId: "nba-hawks", outcome: "No", stake: 25, entryPercent: 52 },
    { marketId: "stranger-things-finale", outcome: "Yes", stake: 15, entryPercent: 65 },
  ] },
] as const;

type PublicProfile = FollowListPerson & {
  follows: readonly string[];
  predictions: readonly StoryPosition[];
};

type StoryMarket = { marketId: string; image?: string };
type StoryPosition = StoryMarket & Pick<PlacedPosition, "stake" | "outcome" | "entryPercent">;
type StoryGroup =
  | { kind: "featured"; user: FollowListPerson; predictions: readonly (StoryMarket & { previousYesPercent: number })[] }
  | { kind: "user"; user: PublicProfile; predictions: readonly StoryPosition[] };

const WORM_STORY_GROUP = {
  kind: "featured",
  user: { name: "Worm", avatar: "worm", avatarSrc: "/worm-app-3/stories/worm.png" },
  predictions: [
    { marketId: "nvidia-ceo", previousYesPercent: 8, image: "/worm-app-3/bg/jensen-huang.jpg" },
    { marketId: "btc-100k", previousYesPercent: 47, image: "/worm-app-3/bg/bitcoin-coins.jpg" },
    { marketId: "barca-madrid", previousYesPercent: 38, image: "/worm-app-3/bg/barcelona-clasico-highlight.jpg" },
    { marketId: "charli-xcx-album", previousYesPercent: 29 },
    { marketId: "gta-vi-nov19", previousYesPercent: 40, image: "/worm-app-3/bg/gta-vi-trailer-2.jpg" },
  ],
} as const satisfies StoryGroup;

// Demo history from before the markets in the current feed.
const profileResults = new Map<string, PredictionRecord>([
  [PROFILE_NAME, { wins: 3, total: 4 }],
  ["Tanya", { wins: 8, total: 12 }],
  ["Leen", { wins: 9, total: 11 }],
  ["Maya", { wins: 7, total: 10 }],
  ["Sam", { wins: 0, total: 3 }],
  ["Priya", { wins: 5, total: 8 }],
]);
const activityPredictions = new Map<string, StoryPosition[]>();
const predictorNames = new Set<string>();
for (const market of POSITION_MARKETS) {
  if (market.social) predictorNames.add(market.social.name);
  for (const { name, outcome, stake, entryPercent } of getMarketActivityPositions(market)) {
    predictorNames.add(name);
    if (market.resolvedOutcome) {
      const results = profileResults.get(name) ?? { wins: 0, total: 0 };
      results.total++;
      if (market.resolvedOutcome === outcome) results.wins++;
      profileResults.set(name, results);
    }
    const prediction = { marketId: market.id, outcome, stake, entryPercent };
    const previous = activityPredictions.get(name);
    if (previous) previous.push(prediction);
    else activityPredictions.set(name, [prediction]);
  }
}

const PUBLIC_PROFILES: readonly PublicProfile[] = [
  ...STORY_USERS,
  ...Array.from(predictorNames).filter((name) => !STORY_USERS.some((user) => user.name === name)).map((name) => ({
    name,
    avatar: name.toLowerCase(),
    avatarSrc: null,
    follows: [],
    predictions: [],
  })),
];

function storyFollowers(avatar: string) {
  return PUBLIC_PROFILES.filter(({ follows }) => follows.includes(avatar));
}

const PROFILE_AVATAR = "1";
const PROFILE_AVATAR_SRC = `/worm-app-3/stories/${PROFILE_AVATAR}.webp`;
const PROFILE_FOLLOWERS = storyFollowers(PROFILE_AVATAR);
const VIEWER = { name: "You", avatar: PROFILE_AVATAR };
const SHOW_WORM_STORIES = false;
const STORY_GROUPS: readonly StoryGroup[] = [
  ...(SHOW_WORM_STORIES ? [WORM_STORY_GROUP] : []),
  ...STORY_USERS.filter(({ avatar }) => avatar !== PROFILE_AVATAR)
    .map((user) => ({ kind: "user" as const, user, predictions: user.predictions })),
];
const PREDICTION_STORIES = STORY_GROUPS.flatMap((group) =>
  group.predictions.map((prediction, cardIndex) => ({
    kind: "prediction" as const,
    id: storyId(group.user.avatar, prediction.marketId),
    group,
    prediction,
    cardIndex,
  })),
);
const FOLLOWED_PROFILES_KEY = "worm-app-3:followed-story-profiles";

function storyId(avatar: string, marketId: string) {
  return `${avatar}:${marketId}`;
}

function PredictionProfile({ user, followedProfiles, onToggleFollow, onBack, backLabel, featuredMarketId }: {
  user: PublicProfile;
  followedProfiles: readonly string[];
  onToggleFollow: (avatar: string) => void;
  onBack: () => void;
  backLabel?: string;
  featuredMarketId?: string;
}) {
  const isFollowing = followedProfiles.includes(user.avatar);
  const storyMarkets = new Set(user.predictions.map(({ marketId }) => marketId));
  const predictions = [
    ...MARKETS.flatMap((market) => {
      if (market.social?.name !== user.name || storyMarkets.has(market.id)) return [];
      const position = getFeaturedActivityPosition(market);
      return position ? [{ ...position, marketId: market.id }] : [];
    }),
    ...user.predictions,
  ];
  const knownMarkets = new Set(predictions.map(({ marketId }) => marketId));
  predictions.push(...(activityPredictions.get(user.name) ?? []).filter(({ marketId }) => !knownMarkets.has(marketId)));
  if (featuredMarketId) {
    predictions.sort((a, b) => Number(b.marketId === featuredMarketId) - Number(a.marketId === featuredMarketId));
  }

  return (
    <StoryPublicProfile
      name={user.name}
      results={profileResults.get(user.name)}
      avatar={user.avatarSrc === undefined ? `/worm-app-3/stories/${user.avatar}.webp` : user.avatarSrc}
      followers={[...storyFollowers(user.avatar), ...(isFollowing ? [VIEWER] : [])]}
      following={PUBLIC_PROFILES.filter(({ avatar }) => user.avatar === PROFILE_AVATAR
        ? followedProfiles.includes(avatar)
        : user.follows.some((id) => id === avatar))}
      isFollowing={isFollowing}
      onToggleFollow={() => onToggleFollow(user.avatar)}
      predictions={predictions.flatMap((position) => {
        const market = POSITION_MARKETS.find(({ id }) => id === position.marketId);
        if (!market) return [];
        const { outcome, stake } = position;
        const value = cashOutValue(position, outcome === "Yes" ? market.yesPercent : 100 - market.yesPercent);
        return [{ id: market.id, question: market.question, image: market.thumb, outcome, stake, value }];
      })}
      onBack={onBack}
      backLabel={backLabel}
    />
  );
}

function findPersonalStoryMarket(story: CashOutStory) {
  const title = "headline" in story ? story.title : story.title.split(" · ", 1)[0];
  const market = ("marketId" in story && story.marketId
    ? POSITION_MARKETS.find(({ id }) => id === story.marketId)
    : undefined)
    ?? POSITION_MARKETS.find(({ question }) => question === title)
    ?? MARKETS.find(({ match }) => match?.title === title);
  return market?.parentMarketId ? MARKETS.find(({ id }) => id === market.parentMarketId) ?? market : market;
}

function PredictionStories({
  cashOutStories,
  username,
  followedProfiles,
  onAddPrediction,
  onRemoveStory,
  onOpenMarket,
  onPredict,
  onStoryViewed,
  onToggleFollow,
  onViewingChange,
  paused,
  positions,
  viewed,
}: {
  cashOutStories: readonly CashOutStory[];
  username: string;
  followedProfiles: readonly string[];
  onAddPrediction?: () => void;
  onRemoveStory: (id: string) => Promise<void>;
  onOpenMarket: (market: Market, storyDialog: HTMLDialogElement) => void;
  onPredict: (market: Market, outcome: Outcome, amount: number, storyDialog: HTMLDialogElement) => void;
  onStoryViewed: (id: string) => void;
  onToggleFollow: (avatar: string) => void;
  onViewingChange: (viewing: boolean) => void;
  paused: boolean;
  positions: Readonly<Partial<Record<string, PlacedPosition>>>;
  viewed: readonly string[];
}) {
  const storyFeed = useMemo(() => [
    ...cashOutStories.map((story, cardIndex) => ({ kind: "personal" as const, id: `personal:${story.id}`, story, cardIndex })),
    ...PREDICTION_STORIES,
  ], [cashOutStories]);
  const [activeStory, setActiveStory] = useState<{ id: string; stickerStyle?: OutcomeStickerStyle } | null>(null);
  const storyIndex = storyFeed.findIndex(({ id }) => id === activeStory?.id);
  const activeIndex = storyIndex < 0 ? null : storyIndex;
  const [manuallyPaused, setManuallyPaused] = useState(false);
  const [storyActionsOpen, setStoryActionsOpen] = useState(false);
  const [profilePage, setProfilePage] = useState<"story" | "profile" | "returning">("story");
  const [openingMask, setOpeningMask] = useState<[string, string] | null>(null);
  const [direction, setDirection] = useState(1);
  const reducedMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const storyContentRef = useRef<HTMLDivElement>(null);
  const closeStoryButtonRef = useRef<HTMLButtonElement>(null);
  const storyTriggerRef = useRef<HTMLButtonElement | null>(null);
  const storyPointer = useRef<{ id: number; x: number; y: number; time: number; axis?: "x" | "y" } | null>(null);
  const suppressStoryClick = useRef(false);
  const dismissingStory = useRef(false);
  const [storyGestureActive, setStoryGestureActive] = useState(false);
  const storyPull = useMotionValue(0);
  const storyBackdrop = useTransform(storyPull, [0, 240], ["rgba(0,0,0,0.75)", "rgba(0,0,0,0)"]);
  const entry = activeIndex === null ? undefined : storyFeed[activeIndex];
  const active = entry?.kind === "prediction" ? entry : undefined;
  const personal = entry?.kind === "personal" ? entry : undefined;
  const viewing = activeIndex !== null;
  const featuredPrediction = active?.group.kind === "featured" ? active.group.predictions[active.cardIndex] : null;
  const isFeatured = active?.group.kind === "featured";
  const lastStoryIndex = storyFeed.length - 1;
  const isLastStory = activeIndex === lastStoryIndex;
  const activeUser = active?.group.user;
  const activeProfile = active?.group.kind === "user" ? active.group.user : null;
  const StoryAuthor = isFeatured ? "div" : "button";
  const market = personal
    ? findPersonalStoryMarket(personal.story)
    : active && MARKETS.find((item) => item.id === active.prediction.marketId);
  const storyPosition = active?.group.kind === "user" ? active.group.predictions[active.cardIndex] : null;
  const storyValue = storyPosition && market
    ? cashOutValue(storyPosition, storyPosition.outcome === "Yes" ? market.yesPercent : 100 - market.yesPercent)
    : null;
  const position = market ? positions[market.id] : undefined;
  const profileCoveringStory = profilePage !== "story";
  const playbackPaused = paused || manuallyPaused || profileCoveringStory || storyGestureActive || storyActionsOpen;
  const storyTapAreaTop = "top-[calc(max(10px,env(safe-area-inset-top))+64px)]";

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (activeIndex === null || !dialog || dialog.open) return;
    // Let the browser focus the visible close control instead of the large market tap target.
    closeStoryButtonRef.current?.setAttribute("autofocus", "");
    dialog.showModal();
  }, [activeIndex]);

  useEffect(() => {
    onViewingChange(viewing);
    return () => onViewingChange(false);
  }, [onViewingChange, viewing]);

  useLayoutEffect(() => {
    if (storyContentRef.current) storyContentRef.current.inert = paused || profileCoveringStory;
    if (!paused && !profileCoveringStory && storyTriggerRef.current) {
      storyTriggerRef.current.focus({ preventScroll: true });
      storyTriggerRef.current = null;
    }
  }, [activeIndex, paused, profileCoveringStory]);

  const closePublicProfile = () => {
    setProfilePage((current) => current === "profile" ? "returning" : current);
  };

  function openStory(index: number, automatic = false) {
    const story = storyFeed[index];
    if (!story) return;
    if (!automatic) hapticTap();
    const outcome = story.kind === "prediction" && story.group.kind === "user"
      ? story.group.predictions[story.cardIndex].outcome
      : null;
    const styles = outcome ? outcomeStickerStylesForLabel(outcome) : undefined;
    const stickerStyle = styles?.[Math.floor(Math.random() * styles.length)];
    setDirection(activeIndex !== null && index < activeIndex ? -1 : 1);
    setStoryActionsOpen(false);
    setActiveStory({ id: story.id, stickerStyle });
  }

  function openFromAvatar(index: number, button: HTMLButtonElement) {
    const avatar = button.firstElementChild?.getBoundingClientRect();
    const frame = button.closest(".worm-app-3-device")?.getBoundingClientRect();
    if (avatar && frame) {
      const x = avatar.left - frame.left + avatar.width / 2;
      const y = avatar.top - frame.top + avatar.height / 2;
      const origin = `at ${x}px ${y}px`;
      const radius = Math.ceil(Math.hypot(frame.width, frame.height));
      setOpeningMask([`circle(${avatar.width / 2}px ${origin})`, `circle(${radius}px ${origin})`]);
    }
    openStory(index);
  }

  async function removePersonalStory(story: CashOutStory, index: number) {
    const next = storyFeed[index + 1] ?? storyFeed[index - 1];
    await onRemoveStory(story.id);
    if (!dialogRef.current?.open) return;
    setStoryActionsOpen(false);
    if (!next) {
      dialogRef.current.close();
      return;
    }
    setDirection(index === lastStoryIndex ? -1 : 1);
    setActiveStory((current) => current?.id === `personal:${story.id}` ? { id: next.id } : current);
    closeStoryButtonRef.current?.focus({ preventScroll: true });
  }

  function startStoryGesture(event: React.PointerEvent<HTMLDivElement>) {
    if (paused || profileCoveringStory || storyActionsOpen || dismissingStory.current || !event.isPrimary || event.button !== 0) return;
    suppressStoryClick.current = false;
    const target = event.target as Element;
    if (target.closest("[data-story-control]")) return;
    storyPointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, time: performance.now() };
    (target.closest("button") ?? event.currentTarget).setPointerCapture(event.pointerId);
  }

  function moveStoryGesture(event: React.PointerEvent<HTMLDivElement>) {
    const start = storyPointer.current;
    if (start?.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!start.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      start.axis = Math.abs(dy) > Math.abs(dx) ? "y" : "x";
      suppressStoryClick.current = true;
      setStoryGestureActive(true);
    }
    if (start.axis === "y" && !reducedMotion) {
      storyPull.stop();
      storyPull.set(Math.max(0, dy));
    }
  }

  function endStoryGesture(event: React.PointerEvent<HTMLDivElement>) {
    const start = storyPointer.current;
    if (start?.id !== event.pointerId) return;
    storyPointer.current = null;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const speed = dy / Math.max(1, performance.now() - start.time);
    const dialog = dialogRef.current;
    if (event.type === "pointerup" && start.axis === "y" && dialog?.open && (dy > 72 || (dy > 24 && speed > 0.6))) {
      dismissingStory.current = true;
      if (reducedMotion) dialog.close();
      else void animate(storyPull, dialog.clientHeight, { ...SHEET_EXIT_TRANSITION, onComplete: () => dialog.close() });
      return;
    }
    setStoryGestureActive(false);
    if (storyPull.get() > 0) void animate(storyPull, 0, SHEET_ENTER_SPRING);
    if (event.type === "pointerup" && start.axis === "x" && Math.abs(dx) >= 48 && activeIndex !== null) {
      const next = activeIndex + (dx < 0 ? 1 : -1);
      if (next >= 0 && next <= lastStoryIndex) openStory(next);
    }
  }

  return (
    <>
      <div
        role="group"
        aria-label="Prediction Stories"
        className="-mx-4 flex gap-2 overflow-x-auto overscroll-x-contain px-4 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {onAddPrediction && (
          <YourStoryTile
            avatarSrc={PROFILE_AVATAR_SRC}
            hasStories={cashOutStories.length > 0}
            onOpenStory={(button) => openFromAvatar(0, button)}
            onAddPrediction={onAddPrediction}
          />
        )}
        {STORY_GROUPS.map(({ kind, user, predictions }) => {
          const unread = predictions.find(({ marketId }) => !viewed.includes(storyId(user.avatar, marketId)));
          const first = unread ?? predictions[0];
          const index = storyFeed.findIndex((story) => story.kind === "prediction" && story.prediction === first);
          const seen = !unread;
          return (
            <button
              key={user.name}
              type="button"
              aria-label={user.name + (seen ? ", viewed story" : ", new story")}
              onClick={(event) => openFromAvatar(index, event.currentTarget)}
              className="flex w-[74px] shrink-0 flex-col items-center gap-1.5 rounded-xl text-center active:scale-95"
            >
              <span
                className={`relative rounded-full border-[3px] p-0.5 transition-colors motion-reduce:transition-none ${seen ? "border-black/25" : "border-black"}`}
                style={kind === "featured" ? { borderColor: MARKET_COLORS.gain.accent } : undefined}
              >
                <Image
                  src={user.avatarSrc ?? `/worm-app-3/stories/${user.avatar}.webp`}
                  alt=""
                  width={62}
                  height={62}
                  unoptimized
                  className="size-[62px] rounded-full object-cover"
                />
                {kind === "featured" && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 72 72"
                    className="pointer-events-none absolute -inset-0.5 size-[calc(100%+4px)] overflow-visible"
                    style={{ filter: `drop-shadow(0 0 2px ${MARKET_COLORS.gain.accent})` }}
                  >
                    {[
                      { x: 64, y: 17, drift: 5, rise: 10, size: 1.6, delay: 0, duration: 1.45 },
                      { x: 12, y: 17, drift: -4, rise: 12, size: 1, delay: 0.32, duration: 1.7 },
                      { x: 68, y: 48, drift: 5, rise: 11, size: 1.25, delay: 0.64, duration: 1.3 },
                      { x: 9, y: 58, drift: -4, rise: 12, size: 1.4, delay: 0.92, duration: 1.6 },
                      { x: 57, y: 64, drift: 7, rise: 9, size: 1.1, delay: 1.24, duration: 1.42 },
                      { x: 3, y: 39, drift: -3, rise: 13, size: 1.3, delay: 1.56, duration: 1.65 },
                    ].map(({ x, y, drift, rise, size, delay, duration }) => (
                      <motion.circle
                        key={delay}
                        cx={x}
                        cy={y}
                        r={size}
                        fill={size > 1.3 ? MARKET_COLORS.gain.accent : MARKET_COLORS.gain.display}
                        initial={false}
                        animate={reducedMotion ? { opacity: 0.75 } : {
                          cx: [x, x + drift * 0.3, x + drift],
                          cy: [y, y - rise * 0.4, y - rise],
                          r: [size * 0.75, size, size * 0.4],
                          opacity: [0, 0.95, 0],
                        }}
                        transition={reducedMotion ? { duration: 0 } : { duration, delay, repeat: Infinity, repeatDelay: 0.3, ease: "easeOut" }}
                      />
                    ))}
                  </svg>
                )}
              </span>
              <span className="w-full truncate text-xs font-semibold">{user.name}</span>
            </button>
          );
        })}
      </div>

      <dialog
        ref={dialogRef}
        aria-label={profileCoveringStory && activeUser ? `${activeUser.name}’s profile` : "Prediction Stories"}
        onClose={(event) => {
          if (event.target !== event.currentTarget) return;
          setActiveStory(null);
          setManuallyPaused(false);
          setStoryActionsOpen(false);
          setOpeningMask(null);
          setProfilePage("story");
          storyPointer.current = null;
          suppressStoryClick.current = false;
          dismissingStory.current = false;
          setStoryGestureActive(false);
          storyPull.stop();
          storyPull.set(0);
          storyTriggerRef.current = null;
        }}
        onCancel={(event) => {
          if (event.target !== event.currentTarget) return;
          if (paused || profileCoveringStory || storyActionsOpen) event.preventDefault();
          if (storyActionsOpen) setStoryActionsOpen(false);
          if (profileCoveringStory) closePublicProfile();
        }}
        onKeyDown={(event) => {
          if (paused || profileCoveringStory || storyActionsOpen || activeIndex === null) return;
          if (event.key === "ArrowLeft" && activeIndex > 0) openStory(activeIndex - 1);
          if (event.key === "ArrowRight" && !isLastStory) {
            openStory(activeIndex + 1);
          }
        }}
        className={`worm-app-3-device fixed inset-0 m-auto max-h-none max-w-none overflow-hidden border-0 bg-transparent p-0 text-white backdrop:bg-transparent ${allo.className}`}
      >
        {entry && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ backgroundColor: storyBackdrop }}
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reducedMotion ? 0 : 0.38, ease: "easeOut" }}
          />
        )}
        {entry && activeIndex !== null && (
          <motion.div
            ref={storyContentRef}
            className="relative h-full touch-none bg-black"
            style={{ y: storyPull }}
            onPointerDown={startStoryGesture}
            onPointerMove={moveStoryGesture}
            onPointerUp={endStoryGesture}
            onPointerCancel={endStoryGesture}
            onLostPointerCapture={endStoryGesture}
            onClickCapture={(event) => {
              if (!suppressStoryClick.current || event.detail === 0) return;
              event.preventDefault();
              event.stopPropagation();
            }}
            initial={!reducedMotion && openingMask ? { clipPath: openingMask[0], opacity: 0.6 } : false}
            animate={{
              clipPath: openingMask?.[1] ?? "none",
              x: profilePage === "profile" && !reducedMotion ? "-24%" : "0%",
              opacity: profilePage === "profile" ? 0.72 : 1,
            }}
            transition={{ duration: reducedMotion ? 0 : 0.38, ease: [0.22, 1, 0.36, 1] }}
          >
            <StoryProgress
              ids={entry.kind === "personal"
                ? cashOutStories.map(({ id }) => `personal:${id}`)
                : entry.group.predictions.map(({ marketId }) => storyId(entry.group.user.avatar, marketId))}
              index={entry.cardIndex}
              paused={playbackPaused}
              onComplete={() => {
                if (playbackPaused || !dialogRef.current?.open) return;
                if (entry.kind === "prediction") onStoryViewed(entry.id);
                if (!isLastStory) openStory(activeIndex + 1, true);
                else dialogRef.current.close();
              }}
            />
            <div className="relative h-full [container-type:inline-size] [perspective:900px]">
              <AnimatePresence initial={false} custom={direction}>
                  <motion.div
                      key={entry.id}
                      custom={direction}
                      variants={{
                        enter: (dir: number) => ({ x: `${dir * 85}%`, rotateY: dir * 60, originX: dir > 0 ? 0 : 1 }),
                        center: { x: 0, rotateY: 0 },
                        exit: (dir: number) => ({ x: `${-dir * 85}%`, rotateY: -dir * 60, originX: dir > 0 ? 1 : 0 }),
                      }}
                      initial={reducedMotion ? false : "enter"}
                      animate="center"
                      exit={reducedMotion ? undefined : "exit"}
                      transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.25, 0.65, 0.35, 1] }}
                      className="absolute inset-0 flex flex-col overflow-hidden bg-black px-5 pb-[max(24px,env(safe-area-inset-bottom))] pt-[calc(max(10px,env(safe-area-inset-top))+12px)] [backface-visibility:hidden]"
                  >
                      {personal ? (
                        <YourStorySlide
                          story={personal.story}
                          avatarSrc={PROFILE_AVATAR_SRC}
                          username={username}
                          marketArtwork={market?.backdrop ?? market?.thumb}
                          actionsOpen={storyActionsOpen}
                          setActionsOpen={setStoryActionsOpen}
                          onRemoveStory={() => removePersonalStory(personal.story, activeIndex)}
                        />
                      ) : active && activeUser && market && (
                        <>
                          <Image
                            key={market.id}
                            src={active.prediction.image ?? (isFeatured ? market.breakingNews?.image : undefined) ?? market.backdrop ?? market.thumb}
                            alt=""
                            fill
                            sizes="430px"
                            draggable={false}
                            className="object-cover opacity-60"
                            style={isFeatured ? { objectPosition: market.imagePosition } : undefined}
                          />
                          <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/35 to-black/95" />
                          <StoryAuthor
                            type={isFeatured ? undefined : "button"}
                            data-story-control={isFeatured ? undefined : true}
                            aria-label={isFeatured ? undefined : `View ${activeUser.name}’s profile`}
                            aria-describedby={storyValue === null ? undefined : `worm-story-value-${activeIndex}`}
                            onClick={isFeatured ? undefined : (event) => {
                              hapticTap();
                              if (event.currentTarget instanceof HTMLButtonElement) storyTriggerRef.current = event.currentTarget;
                              setProfilePage("profile");
                            }}
                            className={`relative flex h-11 w-fit max-w-[calc(100%-104px)] shrink-0 items-center gap-3 rounded-full text-left ${isFeatured ? "" : "transition-transform active:scale-95"}`}
                          >
                            <Image
                              src={activeUser.avatarSrc ?? `/worm-app-3/stories/${activeUser.avatar}.webp`}
                              alt=""
                              width={36}
                              height={36}
                              unoptimized
                              className="size-9 shrink-0 rounded-full object-cover"
                            />
                            <span className="min-w-0 leading-tight">
                              <span className="block truncate text-[16px] font-semibold">{activeUser.name}{isFeatured ? "" : " predicted"}</span>
                              {storyPosition && storyValue !== null && (
                                <span id={`worm-story-value-${activeIndex}`} className="mt-0.5 block whitespace-nowrap text-xs font-medium tabular-nums text-white/75">
                                  {predictionDollars.format(storyPosition.stake)} → {predictionDollars.format(storyValue)}
                                </span>
                              )}
                            </span>
                          </StoryAuthor>
                          <StoryMarketTitle title={market.question} />
                          <div className="pointer-events-none relative flex min-h-0 flex-1 flex-col items-center justify-center text-center">
                            {featuredPrediction ? (
                              <ChanceGauge
                                percent={market.yesPercent}
                                caption={oddsSpikeCaption(featuredPrediction.previousYesPercent, market.yesPercent)}
                                breaking
                                paused={playbackPaused}
                              />
                            ) : storyPosition && (
                              <OutcomeSticker label={storyPosition.outcome} size="xl" stickerStyle={activeStory?.stickerStyle} />
                            )}
                          </div>
                          {position ? (
                            <StoryPredictionStatus outcome={position.outcome} stickerStyle={position.stickerStyle} />
                          ) : (
                            <div className="pointer-events-none relative grid grid-cols-2 gap-2.5">
                              {(["Yes", "No"] as const).map((outcome) => (
                                <button
                                  key={outcome}
                                  type="button"
                                  onClick={() => {
                                    const dialog = dialogRef.current;
                                    if (dialog) onPredict(market, outcome, 0, dialog);
                                  }}
                                  className={`pointer-events-auto ${MARKET_CARD_ACTION} ${MARKET_MEDIA_ACTION}`}
                                >
                                  {outcome} {outcome === "Yes" ? market.yesPercent : 100 - market.yesPercent}%
                                </button>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                      {market && (
                        <button
                          type="button"
                          aria-label={`Open market: ${market.match?.title ?? market.question}`}
                          disabled={storyActionsOpen}
                          onClick={(event) => {
                            const dialog = dialogRef.current;
                            if (!dialog?.open) return;
                            hapticTap();
                            storyTriggerRef.current = event.currentTarget;
                            onOpenMarket(market, dialog);
                          }}
                          className={`absolute inset-x-1/4 bottom-24 ${storyTapAreaTop} z-[1] touch-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white`}
                        />
                      )}
                  </motion.div>
              </AnimatePresence>
            </div>
            <StoryPlaybackControls
              paused={manuallyPaused}
              onToggle={() => {
                hapticTap();
                setManuallyPaused((current) => !current);
              }}
              onClose={() => dialogRef.current?.close()}
              closeRef={closeStoryButtonRef}
            />
            <button
              type="button"
              aria-label="Previous story"
              disabled={activeIndex === 0 || storyActionsOpen}
              onClick={() => openStory(activeIndex - 1)}
              className={`absolute bottom-24 left-0 ${storyTapAreaTop} z-10 w-1/4 touch-manipulation disabled:hidden`}
            />
            <button
              type="button"
              aria-label={isLastStory ? "Close story viewer" : "Next story"}
              disabled={storyActionsOpen}
              onClick={() => {
                if (isLastStory) {
                  hapticTap();
                  dialogRef.current?.close();
                } else {
                  openStory(activeIndex + 1);
                }
              }}
              className={`absolute bottom-24 right-0 ${storyTapAreaTop} z-10 w-1/4 touch-manipulation`}
            />
          </motion.div>
        )}
        <AnimatePresence onExitComplete={() => {
          setProfilePage((current) => current === "returning" ? "story" : current);
        }}>
          {profilePage === "profile" && activeProfile && (
            <motion.section
              key={activeProfile.name}
              aria-label={`${activeProfile.name}’s public profile`}
              className="absolute inset-0 z-30 bg-[#E8E8E8] px-4 pt-[max(16px,env(safe-area-inset-top))]"
              initial={reducedMotion ? false : { x: "100%" }}
              animate={{ x: "0%" }}
              exit={{ x: "100%" }}
              transition={{ duration: reducedMotion ? 0 : 0.36, ease: SHEET_EXIT_EASE }}
            >
              <PredictionProfile
                user={activeProfile}
                followedProfiles={followedProfiles}
                onToggleFollow={onToggleFollow}
                onBack={closePublicProfile}
              />
            </motion.section>
          )}
        </AnimatePresence>
      </dialog>
    </>
  );
}

function CategoryTabs({
  active,
  onChange,
}: {
  active: FeedCategory["id"];
  onChange: (id: FeedCategory["id"]) => void;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [fadeLeft, setFadeLeft] = useState(false);
  const [fadeRight, setFadeRight] = useState(false);

  const updateFades = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setFadeLeft(el.scrollLeft > 4);
    setFadeRight(max > 4 && el.scrollLeft < max - 4);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    updateFades();
    const onScroll = () => updateFades();
    el.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(updateFades);
    ro.observe(el);
    window.addEventListener("resize", updateFades);
    return () => {
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
      window.removeEventListener("resize", updateFades);
    };
  }, [updateFades]);

  return (
    <div className="relative -mx-4 min-w-0">
      <div
        ref={scrollerRef}
        className="overflow-x-auto overscroll-x-contain [overscroll-behavior-y:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="tablist"
        aria-label="Categories"
      >
        <div className="flex w-max items-center gap-2.5 px-4 py-0.5">
          {FEED_CATEGORIES.map((category) => {
            const selected = category.id === active;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  hapticTap();
                  onChange(category.id);
                }}
                className={`flex h-[34px] shrink-0 items-center gap-1.5 rounded-full pl-1.5 pr-3 transition-[box-shadow,background-color,transform] duration-200 ease-out active:scale-[0.98] ${
                  selected
                    ? "bg-[#E4E4E6] shadow-[inset_0_1px_3px_rgba(0,0,0,0.14),inset_0_-0.5px_0_rgba(255,255,255,0.65)]"
                    : "bg-white shadow-[0_2px_10px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.03]"
                }`}
              >
                <Image
                  src={category.icon}
                  alt=""
                  width={44}
                  height={44}
                  unoptimized
                  className="size-[22px] object-contain"
                  draggable={false}
                />
                <span className="text-[14px] font-semibold tracking-[-0.01em] text-black">
                  {category.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-y-0 left-0 z-[1] w-10 bg-gradient-to-r from-[#E8E8E8] to-transparent transition-opacity duration-200 ${
          fadeLeft ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-y-0 right-0 z-[1] w-10 bg-gradient-to-l from-[#E8E8E8] to-transparent transition-opacity duration-200 ${
          fadeRight ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}

function PicksChip({
  picks,
  onOpen,
  shakeKey = 0,
}: {
  picks: ComboSheetPick[];
  onOpen: () => void;
  shakeKey?: number;
}) {
  const count = picks.length;
  const logos = picks.slice(-MAX_CHIP_LOGOS);
  const label = count === 1 ? "1 pick" : `${count} picks`;
  const multiplier = useMemo(
    () => comboMultiplier(picks.map((pick) => pick.percent ?? 50)),
    [picks],
  );
  const showMultiplier = count >= 2;
  const multiplierLabel = `${multiplier.toFixed(2)}x`;
  const prevCount = useRef(count);
  const prevShakeKey = useRef(shakeKey);
  const [shaking, setShaking] = useState(false);
  const popScale = useMotionValue(1);

  useEffect(() => {
    if (count > prevCount.current) {
      popScale.set(0.92);
      void animate(popScale, 1, {
        type: "spring",
        stiffness: 620,
        damping: 14,
        mass: 0.45,
      });
    }
    prevCount.current = count;
  }, [count, popScale]);

  useEffect(() => {
    // Ignore mount / remount — only shake when the key bumps while visible.
    if (shakeKey === prevShakeKey.current) return;
    prevShakeKey.current = shakeKey;
    if (!shakeKey) return;
    setShaking(true);
    const id = window.setTimeout(() => setShaking(false), 420);
    return () => window.clearTimeout(id);
  }, [shakeKey]);

  if (count === 0) return null;

  return (
    <motion.button
      type="button"
      data-combo-chip
      layout
      onClick={() => {
        hapticTap();
        onOpen();
      }}
      whileTap={{ scale: 0.96 }}
      initial={{ opacity: 0, y: 12, scale: 0.92 }}
      animate={
        shaking
          ? {
              opacity: 1,
              y: 0,
              scale: 1,
              x: [0, -9, 9, -7, 7, -4, 4, 0],
            }
          : { opacity: 1, y: 0, x: 0 }
      }
      style={shaking ? undefined : { scale: popScale }}
      exit={{ opacity: 0, y: 10, scale: 0.96 }}
      transition={{
        layout: { type: "spring", stiffness: 420, damping: 36, mass: 0.75 },
        opacity: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
        y: { type: "spring", stiffness: 420, damping: 34 },
        scale: { type: "spring", stiffness: 480, damping: 28, mass: 0.6 },
        x: shaking
          ? { duration: 0.4, ease: [0.36, 0.07, 0.19, 0.97] }
          : { duration: 0.2 },
      }}
      className="relative inline-flex min-h-12 origin-center items-center justify-center gap-3 overflow-hidden rounded-full bg-black px-5 py-3 shadow-[0_10px_40px_rgba(0,0,0,0.28)] ring-1 ring-white/10"
    >
      <TextMorph
        as="span"
        numbers
        duration={320}
        ease={{ stiffness: 420, damping: 36, mass: 0.75 }}
        className="text-[15px] font-semibold tabular-nums text-white"
      >
        {label}
      </TextMorph>
      <span className="inline-flex shrink-0 items-center">
        <AnimatePresence initial={false} mode="popLayout">
          {logos.map((pick, index) => (
            <motion.span
              key={pick.id}
              layout
              initial={{ opacity: 0, scale: 0.35, x: 14 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.35, x: -10 }}
              transition={{
                type: "spring",
                stiffness: 520,
                damping: 30,
                mass: 0.65,
              }}
              className={`relative inline-flex size-6 shrink-0 overflow-hidden rounded-[7px] bg-white/10 ring-2 ring-black ${
                index === 0 ? "" : "-ml-2"
              }`}
            >
              {pick.logo ? (
                <Image
                  src={pick.logo}
                  alt=""
                  width={24}
                  height={24}
                  className="size-6 object-cover"
                />
              ) : (
                <span className="grid size-6 place-items-center text-[9px] font-bold text-white/55">
                  {(pick.mark ?? pick.label).slice(0, 2).toUpperCase()}
                </span>
              )}
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
      {showMultiplier ? (
        <TextMorph
          as="span"
          numbers
          decimals={2}
          duration={320}
          ease={{ stiffness: 480, damping: 34, mass: 0.7 }}
          className="shrink-0 text-[15px] font-semibold tabular-nums"
          style={{ color: MARKET_COLORS.gain.accent }}
        >
          {multiplierLabel}
        </TextMorph>
      ) : null}
      <span className="inline-flex shrink-0 rotate-180 opacity-55" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/worm-app-3/icons/chevron.svg"
          alt=""
          width={10}
          height={5}
          className="h-1.5 w-2.5"
        />
      </span>
    </motion.button>
  );
}

const TabBarGlass = dynamic(
  () => import("simple-liquid-glass").then(({ LiquidGlass }) => LiquidGlass),
  { ssr: false, loading: () => <div className="worm-tab-bar-frost size-full rounded-full" /> },
);

function BottomNav({
  activeTab,
  positionCount,
  onSelectTab,
  onOpenPositions,
}: {
  activeTab: FeedTab;
  positionCount: number;
  onSelectTab: (tab: FeedTab) => void;
  onOpenPositions: () => void;
}) {
  const item =
    "relative z-10 flex h-full min-w-0 flex-1 items-center justify-center";
  const tabItem = (tab: FeedTab) => `${item} ${activeTab === tab ? "text-black" : "text-black/60"}`;
  const reducedMotion = useReducedMotion();
  const activeBackground = (
    <motion.span
      aria-hidden="true"
      layoutId="worm-app-3-active-tab"
      className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-black/[0.06]"
      transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 35 }}
    />
  );

  return (
    <nav
      aria-label="Main sections"
      className="relative isolate mx-auto flex h-[62px] w-full max-w-[360px] items-center rounded-full px-1 py-1 shadow-[0_8px_28px_rgba(0,0,0,0.14)] [@media(prefers-reduced-transparency:reduce)]:bg-white"
    >
      <div
        aria-hidden="true"
        className="worm-tab-bar-surface pointer-events-none absolute inset-0 rounded-full [@media(prefers-reduced-transparency:reduce)]:hidden"
      >
        <div className="worm-tab-bar-frost-mobile absolute inset-0 rounded-full" />
        <div className="worm-tab-bar-glass size-full">
          <TabBarGlass
            radius={31}
            lens="rim"
            scale={42}
            blur={3}
            saturation={145}
            quality="low"
            mobileFallback="svg"
            glassColor="rgba(255, 255, 255, 0.18)"
            borderColor="rgba(255, 255, 255, 0.78)"
          >
            <div className="size-full rounded-full bg-gradient-to-b from-white/55 to-white/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),inset_0_-1px_1px_rgba(0,0,0,0.12)]" />
          </TabBarGlass>
        </div>
      </div>
      <button
        type="button"
        aria-label="Home"
        aria-current={activeTab === "home" ? "page" : undefined}
        onClick={() => onSelectTab("home")}
        className={tabItem("home")}
      >
        {activeTab === "home" && activeBackground}
        <svg viewBox="0 0 24 24" width={24} height={24} fill="none" aria-hidden>
          {/* Amicons home (round/solid) — https://amicons.design/icons/home */}
          {activeTab === "home" ? (
            <path
              fill="currentColor"
              d="M11.019 1.959a2 2 0 0 1 2.09.079l7.11 4.74A4 4 0 0 1 22 10.104V19.5a2.5 2.5 0 0 1-2.5 2.5H17a2.5 2.5 0 0 1-2.5-2.5V17a1 1 0 0 0-1-1h-3a1 1 0 0 0-1 1v2.5A2.5 2.5 0 0 1 7 22H4.5A2.5 2.5 0 0 1 2 19.5v-9.395a4 4 0 0 1 1.781-3.328l7.11-4.74z"
            />
          ) : (
            <path
              d="m3.8 8 7.1-4.9a2 2 0 0 1 2.2 0l7.1 4.9a2 2 0 0 1 .8 1.7V19a1.5 1.5 0 0 1-1.5 1.5H16a1 1 0 0 1-1-1V16a1.5 1.5 0 0 0-1.5-1.5h-3A1.5 1.5 0 0 0 9 16v3.5a1 1 0 0 1-1 1H4.5A1.5 1.5 0 0 1 3 19V9.7A2 2 0 0 1 3.8 8Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          )}
        </svg>
      </button>
      <button
        type="button"
        aria-label="Search"
        aria-current={activeTab === "search" ? "page" : undefined}
        onClick={() => onSelectTab("search")}
        className={tabItem("search")}
      >
        {activeTab === "search" && activeBackground}
        <svg viewBox="0 0 24 24" width={24} height={24} fill="none" aria-hidden>
          {/* Amicons magnifying-glass — https://amicons.design/icons/magnifying-glass */}
          <path
            fill="currentColor"
            stroke={activeTab === "search" ? "currentColor" : undefined}
            strokeWidth={1}
            strokeLinejoin="round"
            d="M11 2a9 9 0 0 1 7.03 14.616l3.677 3.677.068.076a1 1 0 0 1-1.406 1.406l-.076-.068-3.677-3.677A9 9 0 1 1 11 2m0 2a7 7 0 1 0 0 14 7 7 0 0 0 0-14"
          />
        </svg>
      </button>
      <button
        type="button"
        aria-label={`Predictions, ${positionCount} open`}
        aria-haspopup="dialog"
        onClick={onOpenPositions}
        className={item}
      >
        <span data-cash-out-destination className="flex h-9 min-w-9 items-center justify-center rounded-[8px] bg-black/[0.06] px-2.5 text-[16px] font-semibold tabular-nums text-black">
          {positionCount}
        </span>
      </button>
      <button
        type="button"
        aria-label="Bookmarks"
        aria-current={activeTab === "bookmarks" ? "page" : undefined}
        onClick={() => onSelectTab("bookmarks")}
        className={tabItem("bookmarks")}
      >
        {activeTab === "bookmarks" && activeBackground}
        <BookmarkIcon filled={activeTab === "bookmarks"} className="scale-x-[0.9167]" />
      </button>
      <button
        type="button"
        aria-label="Profile"
        aria-current={activeTab === "profile" ? "page" : undefined}
        onClick={() => onSelectTab("profile")}
        className={tabItem("profile")}
      >
        {activeTab === "profile" && activeBackground}
        <svg viewBox="0 0 24 24" width={24} height={24} fill="none" aria-hidden>
          {/* Amicons person (round/line) — https://amicons.design/icons/person */}
          <path
            fill="currentColor"
            d={activeTab === "profile"
              ? "M12 2a6 6 0 0 1 3.932 10.53c1.134.342 2.075.834 2.852 1.428 1.535 1.174 2.34 2.677 2.759 3.974a2.92 2.92 0 0 1-.645 2.93c-.668.723-1.664 1.138-2.71 1.138H5.811c-1.046 0-2.042-.415-2.71-1.139a2.92 2.92 0 0 1-.644-2.93c.418-1.296 1.223-2.799 2.758-3.973.777-.594 1.718-1.086 2.852-1.429A6 6 0 0 1 12 2Z"
              : "M12 2a6 6 0 0 1 3.932 10.53c1.134.342 2.075.834 2.852 1.428 1.535 1.174 2.34 2.677 2.759 3.974a2.92 2.92 0 0 1-.645 2.93c-.668.723-1.664 1.138-2.71 1.138H5.811c-1.046 0-2.042-.415-2.71-1.139a2.92 2.92 0 0 1-.644-2.93c.418-1.296 1.223-2.799 2.758-3.973.777-.594 1.718-1.086 2.852-1.429A6 6 0 0 1 12 2m0 12c-2.707 0-4.443.684-5.57 1.546-1.132.866-1.742 1.983-2.07 2.999a.92.92 0 0 0 .21.96c.26.281.708.495 1.241.495h12.377c.533 0 .98-.214 1.24-.495.24-.26.333-.58.21-.96-.328-1.016-.937-2.133-2.07-3C16.443 14.685 14.707 14 12 14m0-10a4 4 0 1 0 0 8 4 4 0 0 0 0-8"}
          />
        </svg>
      </button>
    </nav>
  );
}

export function BottomChrome({
  activeTab,
  picks,
  positionCount,
  onOpenCombo,
  onOpenPositions,
  onSelectTab,
  shakeKey = 0,
  elevated = false,
  pushedBack = false,
  cashOutToast,
}: {
  activeTab: FeedTab;
  picks: ComboSheetPick[];
  positionCount: number;
  onOpenCombo: () => void;
  onOpenPositions: () => void;
  onSelectTab: (tab: FeedTab) => void;
  shakeKey?: number;
  /** Sit above MarketScreen; keep combo chip, hide feed tab bar. */
  elevated?: boolean;
  pushedBack?: boolean;
  cashOutToast?: ReactNode;
}) {
  return (
    <motion.div
      initial={false}
      animate={{ x: pushedBack ? "-24%" : "0%" }}
      transition={PUBLIC_PROFILE_PUSH}
      className={`pointer-events-none absolute inset-x-0 bottom-0 ${
        elevated ? "z-[45]" : "z-20"
      }`}
      style={{
        paddingBottom: "max(28px, env(safe-area-inset-bottom, 0px))",
      }}
    >
      <motion.div
        aria-hidden
        className={`api-progressive-blur ${elevated ? "h-[150px]" : "worm-tab-bar-edge-blur"}`}
        data-edge="bottom"
        initial={false}
        animate={{ opacity: elevated ? 0.85 : 1 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        <i />
        <i />
        <i />
        <i />
      </motion.div>
      {cashOutToast}
      <div className="pointer-events-auto relative z-[1] flex flex-col items-center gap-3 px-5 pb-1">
        <div>
          <AnimatePresence initial={false}>
            {picks.length > 0 ? (
              <PicksChip
                key="picks-chip"
                picks={picks}
                onOpen={onOpenCombo}
                shakeKey={shakeKey}
              />
            ) : null}
          </AnimatePresence>
        </div>
        {elevated ? null : (
          <BottomNav
            activeTab={activeTab}
            positionCount={positionCount}
            onOpenPositions={onOpenPositions}
            onSelectTab={onSelectTab}
          />
        )}
      </div>
    </motion.div>
  );
}

export default function MainFeed({
  isSignedIn,
  interests,
  startingBalance = 0,
  onBalanceChange,
  appIcon,
  onChooseAppIcon,
  onOpenSignIn,
  onSignOut,
  onResetOnboarding,
}: {
  isSignedIn: boolean;
  interests: readonly Interest[];
  startingBalance?: number;
  onBalanceChange?: (balance: number) => void;
  appIcon: WormAppIcon;
  onChooseAppIcon: (icon: WormAppIcon) => void;
  onOpenSignIn: (onSuccess?: () => void) => void;
  onSignOut: () => void;
  onResetOnboarding?: () => void;
}) {
  const [tradeFlow, setTradeFlow] = useState<TradeFlowState | null>(null);
  const [username, setUsername] = useState("nass");
  const [balance, setBalance] = useState(startingBalance);
  useEffect(() => {
    onBalanceChange?.(balance);
  }, [balance, onBalanceChange]);
  const [profileActivity, setProfileActivity] = useState<ProfileActivityEntry[]>([]);
  const recordActivity = useCallback((event: ProfileActivityEvent) => {
    const at = Date.now();
    setProfileActivity((current) => [
      { ...event, id: (current[0]?.id ?? 0) + 1, at },
      ...current,
    ]);
  }, []);
  const addDeposit = (amount: number) => {
    setBalance((current) => current + amount);
    recordActivity({ kind: "deposit", amount });
  };
  const [positionsMode, setPositionsMode] = useState<"browse" | "story" | null>(null);
  const [storyCard, setStoryCard] = useState<EditableShareCard>();
  const [storiesOpen, setStoriesOpen] = useState(false);
  const [viewedStories, setViewedStories] = useState<string[]>([]);
  const markStoryViewed = useCallback((id: string) => {
    setViewedStories((current) => current.includes(id) ? current : [...current, id]);
  }, []);
  const [depositSource, setDepositSource] = useState<"profile" | "market" | null>(null);
  const [sendWalletOpen, setSendWalletOpen] = useState(false);
  const [profileFollowList, setProfileFollowList] = useState<FollowListKind | null>(null);
  const [activityMarket, setActivityMarket] = useState<Market | null>(null);
  const [publicProfile, setPublicProfile] = useState<PublicProfile | null>(null);
  const publicProfileDialog = useRef<HTMLDialogElement>(null);
  const [followedProfiles, setFollowedProfiles] = useState<string[] | null>(null);
  const profileFollowing = PUBLIC_PROFILES.filter(({ avatar }) => followedProfiles?.includes(avatar));
  const [activeTab, setActiveTab] = useState<FeedTab>("home");
  const [bookmarkedIds, setBookmarkedIds] = useState<string[] | null>(null);
  const { message: feedToast, showToast: showFeedToast } = useTopToast();
  const { notice: cashOutNotice, shareResult, showCashOut, finishToast, dismissShare } = useCashOutToast();
  const [cashOutStories, setCashOutStories] = useState<CashOutStory[]>([]);
  const pendingCashOut = useRef<CashOutFeedback | null>(null);
  const reducedMotion = useReducedMotion();
  const [placedCombos, setPlacedCombos] = useState<PlacedCombo[]>([]);
  const [closedPositions, setClosedPositions] = useState<ClosedPositionRow[]>([]);
  const nextComboId = useRef(0);

  useEffect(() => {
    if (!isSignedIn) return;
    let active = true;
    void readCashOutStories().then((stored) => {
      if (!active) return;
      setCashOutStories((current) => {
        const currentIds = new Set(current.map(({ id }) => id));
        return [...current, ...stored.filter(({ id }) => !currentIds.has(id))];
      });
    }, () => {});
    return () => { active = false; };
  }, [isSignedIn]);

  async function addCashOutStory(content: CashOutStoryContent) {
    const story = await saveCashOutStory(content);
    setCashOutStories((current) => [story, ...current]);
    showFeedToast("Added to your story");
  }

  async function deleteStory(id: string) {
    await removeCashOutStory(id);
    setCashOutStories((current) => current.filter((story) => story.id !== id));
  }

  useLayoutEffect(() => {
    const dialog = publicProfileDialog.current;
    if (publicProfile && dialog && !dialog.open) dialog.showModal();
  }, [publicProfile]);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(FOLLOWED_PROFILES_KEY) ?? "[]");
      setFollowedProfiles(Array.isArray(saved) ? saved.filter((id): id is string => typeof id === "string") : []);
    } catch {
      setFollowedProfiles([]);
    }
  }, []);

  useEffect(() => {
    if (followedProfiles === null) return;
    try {
      localStorage.setItem(FOLLOWED_PROFILES_KEY, JSON.stringify(followedProfiles));
    } catch {
      // Follows still work for the current session.
    }
  }, [followedProfiles]);

  function toggleFollow(avatar: string) {
    hapticTap();
    setFollowedProfiles((current) => {
      const profiles = current ?? [];
      return profiles.includes(avatar)
        ? profiles.filter((id) => id !== avatar)
        : [...profiles, avatar];
    });
  }

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(BOOKMARKS_STORAGE_KEY) ?? "[]");
      setBookmarkedIds(Array.isArray(saved) ? Array.from(new Set(saved.filter((id): id is string => typeof id === "string"))) : []);
    } catch {
      setBookmarkedIds([]);
    }
  }, []);

  useEffect(() => {
    if (bookmarkedIds === null) return;
    try {
      localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(bookmarkedIds));
    } catch {
      // Bookmarks still work for the current session.
    }
  }, [bookmarkedIds]);

  const bookmarkedMarkets = useMemo(() => (bookmarkedIds ?? []).flatMap((id) => {
    const market = MARKETS.find((entry) => entry.id === id);
    return market ? [market] : [];
  }), [bookmarkedIds]);
  const [positions, setPositions] = useState<Record<string, PlacedPosition>>(
    {},
  );
  const [simulatedOdds, setSimulatedOdds] = useState<Record<string, SimulatedPositionOdds>>({});
  const hasOpenPositions = Object.keys(positions).length > 0;
  const liveOddsRef = useRef(simulatedOdds);
  liveOddsRef.current = simulatedOdds;
  const positionRows = useMemo(() => POSITION_MARKETS.flatMap((market) => {
    const position = positions[market.id];
    if (!position) return [];
    const currentPercent = currentPositionOdds(position, market, simulatedOdds[market.id]);
    return [{
      position: { ...position, outcomeLabel: marketOutcomeLabel(market, position.outcome) ?? position.outcomeLabel },
      title: market.question,
      image: market.thumb,
      currentPercent,
    }];
  }), [positions, simulatedOdds]);
  const recentCutoff = Date.now() - 86_400_000;
  const realizedProfit = closedPositions.reduce((total, position) => (
    position.at > recentCutoff ? total + position.payout - position.position.stake : total
  ), 0);

  useEffect(() => {
    if (!hasOpenPositions) {
      setSimulatedOdds((current) => Object.keys(current).length ? {} : current);
      return;
    }
    const timer = window.setInterval(() => {
      const next: Record<string, SimulatedPositionOdds> = {};
      for (const position of Object.values(positionsRef.current)) {
        const market = POSITION_MARKETS.find((item) => item.id === position.marketId);
        const anchor = positionOdds(position, market);
        const current = currentPositionOdds(position, market, liveOddsRef.current[position.marketId]);
        const magnitude = LIVE_PERCENT_STEP_MIN + Math.random() * (LIVE_PERCENT_STEP_MAX - LIVE_PERCENT_STEP_MIN);
        const delta = (Math.random() < 0.5 ? -1 : 1) * magnitude;
        const percent = clampLivePercent(current + delta, anchor);
        next[position.marketId] = {
          outcome: position.outcome,
          percent: Math.round(percent) === Math.round(current)
            ? clampLivePercent(current - delta, anchor)
            : percent,
        };
      }
      setSimulatedOdds(next);
    }, LIVE_PERCENT_TICK_MS);
    return () => window.clearInterval(timer);
  }, [hasOpenPositions]);

  const [activeCategory, setActiveCategory] =
    useState<FeedCategory["id"]>("trending");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchCategory, setSearchCategory] = useState<BrowseCategory | null>(null);
  const [selectedLeague, setSelectedLeague] = useState<SportLeague | null>(null);
  const [comboPicks, setComboPicks] = useState<ComboSheetPick[]>([]);
  const [comboOpen, setComboOpen] = useState(false);
  const [comboShakeKey, setComboShakeKey] = useState(0);
  const [openMarket, setOpenMarket] = useState<Market | null>(null);
  const [cashOutTarget, setCashOutTarget] = useState<{ position: PlacedPosition; market: Market | undefined } | null>(null);
  const cashOutQuote: CashOutQuote | null = cashOutTarget && {
    position: cashOutTarget.position,
    title: cashOutTarget.market?.question ?? cashOutTarget.position.marketId,
    currentPercent: currentPositionOdds(cashOutTarget.position, cashOutTarget.market, simulatedOdds[cashOutTarget.position.marketId]),
  };
  const [marketStoryDialog, setMarketStoryDialog] = useState<HTMLDialogElement | null>(null);
  /** Market ids whose outcome sticker is held until the success sheet closes. */
  const [heldStickers, setHeldStickers] = useState<Set<string>>(
    () => new Set(),
  );
  const comboPicksRef = useRef(comboPicks);
  comboPicksRef.current = comboPicks;
  const tradeFlowRef = useRef(tradeFlow);
  tradeFlowRef.current = tradeFlow;
  const feedRef = useRef<HTMLDivElement>(null);
  const searchCategoryTitleRef = useRef<HTMLHeadingElement>(null);
  const searchCategoryScrollRef = useRef<HTMLDivElement>(null);
  const searchCategoryScrollTop = useRef(0);
  const searchBrowseReturn = useRef<BrowseCategory | null>(null);
  const profileScrollRef = useRef<HTMLElement>(null);
  const tabScrollPositions = useRef<Record<FeedTab, number>>({ home: 0, search: 0, bookmarks: 0, profile: 0 });
  const [feedMotionKey, setFeedMotionKey] = useState(0);
  const prevCategoryRef = useRef<FeedCategory["id"] | null>(null);

  const tradeMarket = useMemo(
    () => (tradeFlow ? toTradeMarket(tradeFlow.market) : null),
    [tradeFlow],
  );

  const visibleMarkets = useMemo(() => {
    if (activeCategory !== "trending") return MARKETS.filter((market) => market.topic === activeCategory);

    const pinned: Market[] = [];
    const preferred: Market[] = [];
    const remaining: Market[] = [];
    for (const market of MARKETS) {
      if (market === BREAKING_MARKET) continue;
      if (market.pinnedInTrending) pinned.push(market);
      else (matchesInterests(market, interests) ? preferred : remaining).push(market);
    }
    if (BREAKING_MARKET) pinned.unshift(BREAKING_MARKET);
    return [...pinned, ...preferred, ...remaining];
  }, [activeCategory, interests]);
  const query = searchQuery.trim().toLowerCase();
  const searchResults = useMemo(() => {
    if (!query) return [];
    return MARKETS.filter((market) => {
      const browseCategory = marketBrowseCategory(market);
      return [
        market.question,
        market.category,
        market.match?.title,
        browseCategory && BROWSE_CATEGORIES[browseCategory],
        market.affirmativeLabel,
        ...(market.alternatives?.map(({ label }) => label) ?? []),
      ].some((label) => label?.toLowerCase().includes(query));
    });
  }, [query]);
  const categoryMarkets = useMemo(() => {
    if (!searchCategory) return [];
    return MARKETS.filter((market) => (
      marketBrowseCategory(market) === searchCategory &&
      matchesSportLeague(market, selectedLeague)
    ));
  }, [searchCategory, selectedLeague]);
  const showingSearch = activeTab === "search";
  const categoryOpen = showingSearch && searchCategory !== null;
  const showingBookmarks = activeTab === "bookmarks";
  const showingProfile = activeTab === "profile";
  const showingTrendingFeed = activeTab === "home" && activeCategory === "trending";
  const feedMarkets = showingSearch
    ? searchResults
    : showingBookmarks ? (isSignedIn ? bookmarkedMarkets : []) : visibleMarkets;

  useLayoutEffect(() => {
    const scroller = activeTab === "profile" ? profileScrollRef.current : feedRef.current;
    if (scroller) scroller.scrollTop = tabScrollPositions.current[activeTab];
  }, [activeTab]);

  useLayoutEffect(() => {
    const scroller = feedRef.current;
    if (!scroller) return;
    scroller.inert = categoryOpen;
    if (categoryOpen) {
      if (searchCategoryScrollRef.current) {
        searchCategoryScrollRef.current.scrollTop = searchCategoryScrollTop.current;
      }
      searchCategoryTitleRef.current?.focus({ preventScroll: true });
    } else if (showingSearch && searchBrowseReturn.current) {
      const category = searchBrowseReturn.current;
      searchBrowseReturn.current = null;
      scroller.querySelector<HTMLElement>(`#worm-browse-${category}`)?.focus({ preventScroll: true });
    }
  }, [categoryOpen, showingSearch]);

  const openSearchCategory = (category: BrowseCategory) => {
    searchBrowseReturn.current = category;
    searchCategoryScrollTop.current = 0;
    setSelectedLeague(null);
    hapticTap();
    setSearchCategory(category);
  };

  const closeSearchCategory = () => {
    hapticTap();
    setSearchCategory(null);
  };

  const switchFeedTab = (tab: FeedTab) => {
    const scroller = activeTab === "profile" ? profileScrollRef.current : feedRef.current;
    if (tab === activeTab) {
      const activeScroller = categoryOpen ? searchCategoryScrollRef.current : scroller;
      activeScroller?.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
      return;
    }
    if (categoryOpen) searchCategoryScrollTop.current = searchCategoryScrollRef.current?.scrollTop ?? 0;
    tabScrollPositions.current[activeTab] = scroller?.scrollTop ?? 0;
    setActiveTab(tab);
  };

  const selectFeedTab = (tab: FeedTab) => {
    if (tab === "profile" && !isSignedIn) {
      onOpenSignIn(() => switchFeedTab("profile"));
      return;
    }
    hapticTap();
    switchFeedTab(tab);
  };

  useEffect(() => {
    if (prevCategoryRef.current === null) {
      prevCategoryRef.current = activeCategory;
      return;
    }
    if (prevCategoryRef.current === activeCategory) return;
    prevCategoryRef.current = activeCategory;
    setFeedMotionKey((key) => key + 1);
    feedRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeCategory]);

  const changeCategory = useCallback((id: FeedCategory["id"]) => {
    setActiveCategory(id);
  }, []);

  const openTrade = useCallback(
    (market: Market, outcome: Outcome, amount: number, storyDialog?: HTMLDialogElement) => {
      if (market.resolvedOutcome) return;
      setTradeFlow({ market, outcome, amount, storyDialog });
    },
    [],
  );

  const openMarketPage = useCallback((market: Market, storyDialog?: HTMLDialogElement) => {
    setMarketStoryDialog(storyDialog ?? null);
    setOpenMarket(market);
  }, []);

  useEffect(() => {
    const sharedId = new URLSearchParams(window.location.search).get(SHARED_MARKET_PARAM);
    if (!sharedId) return;
    const market = POSITION_MARKETS.find(({ id }) => id === sharedId);
    if (market) openMarketPage(market);
  }, [openMarketPage]);

  function openPositionMarket(marketId: string) {
    const market = POSITION_MARKETS.find(({ id }) => id === marketId);
    if (!market) return false;
    openMarketPage(MARKETS.find(({ id }) => id === market.parentMarketId) ?? market);
    return true;
  }

  const closeMarketPage = useCallback(() => setOpenMarket(null), []);
  const closePositions = useCallback(() => setPositionsMode(null), []);
  const closeMarketActivity = useCallback(() => setActivityMarket(null), []);

  function addPrediction() {
    hapticTap();
    if (positionRows.length > 0 || closedPositions.length > 0) setPositionsMode("story");
    else switchFeedTab("search");
  }

  function readPositionShareAmounts(marketId: string, outcome: Outcome) {
    const position = positionsRef.current[marketId];
    if (!position || position.outcome !== outcome) return;
    const market = POSITION_MARKETS.find(({ id }) => id === marketId);
    const odds = currentPositionOdds(position, market, liveOddsRef.current[marketId]);
    return { stake: position.stake, currentValue: cashOutValue(position, odds) };
  }

  function selectPosition(marketId: string) {
    if (positionsMode !== "story") {
      if (openPositionMarket(marketId)) closePositions();
      return;
    }

    const row = positionRows.find(({ position }) => position.marketId === marketId);
    if (!row) return;
    const { position, title, currentPercent } = row;
    setStoryCard(activePositionShareCard(
      { title, marketId },
      position.outcomeLabel ?? position.outcome,
      position.stake,
      cashOutValue(position, currentPercent),
      () => readPositionShareAmounts(marketId, position.outcome),
    ));
    closePositions();
  }

  function sharePastPosition({ position, title, payout }: ClosedPositionRow) {
    const market = POSITION_MARKETS.find(({ id }) => id === position.marketId);
    const result = market?.resolvedOutcome;
    setStoryCard(cashOutShareCard({
      title,
      outcome: position.outcomeLabel ?? position.outcome,
      resolvedOutcome: result && (marketOutcomeLabel(market, result) ?? result),
      soldStake: position.stake,
      payout,
    }));
    closePositions();
  }

  const saveBookmark = (marketId: string) => {
    setBookmarkedIds((current) => {
      const ids = current ?? [];
      return ids.includes(marketId) ? ids : [marketId, ...ids];
    });
    if (!bookmarkedIds?.includes(marketId)) showFeedToast("Market added to Bookmarks");
  };

  const toggleBookmark = (marketId: string) => {
    if (!isSignedIn) {
      onOpenSignIn(() => saveBookmark(marketId));
      return;
    }
    hapticTap();
    if (bookmarkedIds?.includes(marketId)) {
      setBookmarkedIds((current) => current?.filter((id) => id !== marketId) ?? []);
    } else {
      saveBookmark(marketId);
    }
  };

  const closeTrade = useCallback(() => {
    const closingId = tradeFlowRef.current?.market.id;
    setTradeFlow(null);
    if (!closingId) return;
    setHeldStickers((prev) => {
      if (!prev.has(closingId)) return prev;
      const next = new Set(prev);
      next.delete(closingId);
      return next;
    });
  }, []);

  const openCashOut = useCallback(({ marketId }: PlacedPosition) => {
    const position = positionsRef.current[marketId];
    if (!position) return;
    const market = POSITION_MARKETS.find((item) => item.id === marketId);
    setCashOutTarget({ position, market });
  }, []);

  const closeCashOut = useCallback(() => setCashOutTarget(null), []);

  function confirmCashOut(percent: number) {
    if (!cashOutQuote) return false;
    const { position, title, currentPercent } = cashOutQuote;
    if (positionsRef.current[position.marketId] !== position) return false;
    const { soldStake, remainingStake, payout, valid } = cashOutAmounts(cashOutQuote, percent);
    if (!valid) return false;
    const partial = remainingStake > 0;
    cashOutSound.preload();

    const remaining = { ...positionsRef.current };
    const remainingPosition = { ...position, stake: remainingStake };
    if (partial) remaining[position.marketId] = remainingPosition;
    else delete remaining[position.marketId];
    positionsRef.current = remaining;

    const market = POSITION_MARKETS.find((item) => item.id === position.marketId);
    const outcomeLabel = marketOutcomeLabel(market, position.outcome) ?? position.outcomeLabel;
    const at = Date.now();
    setClosedPositions((previous) => [
      {
        id: (previous[0]?.id ?? 0) + 1,
        position: { ...position, outcomeLabel, stake: soldStake },
        title,
        image: market?.thumb,
        payout,
        at,
        partial,
      },
      ...previous,
    ]);
    hapticSuccess();
    balanceRef.current += payout;
    setBalance((prev) => prev + payout);
    setPositions(remaining);
    recordActivity({
      kind: "close",
      marketId: position.marketId,
      title,
      image: market?.thumb,
      outcome: outcomeLabel ?? position.outcome,
      amount: payout,
      partial,
    });
    const resolvedOutcome = market?.resolvedOutcome;
    pendingCashOut.current = {
      title,
      outcome: outcomeLabel ?? position.outcome,
      resolvedOutcome: resolvedOutcome && (marketOutcomeLabel(market, resolvedOutcome) ?? resolvedOutcome),
      payout,
      soldStake,
      partial,
      remainingValue: cashOutValue(remainingPosition, currentPercent),
    };
    closeCashOut();
    return true;
  }

  function showCashOutAfterClose() {
    const result = pendingCashOut.current;
    pendingCashOut.current = null;
    if (result) showCashOut(result);
  }

  const positionsRef = useRef(positions);
  positionsRef.current = positions;
  const balanceRef = useRef(balance);
  balanceRef.current = balance;
  function sendCash(cents: number, recipient: string) {
    const availableCents = Math.round(balanceRef.current * 100);
    if (!isSignedIn || !Number.isSafeInteger(cents) || cents <= 0 || cents > availableCents) return false;
    balanceRef.current = (availableCents - cents) / 100;
    setBalance((current) => (Math.round(current * 100) - cents) / 100);
    recordActivity({ kind: "send", amount: cents / 100, wallet: recipient });
    hapticSuccess();
    return true;
  }
  const placeCombo = useCallback((picks: ComboSheetPick[], stake: number, payout: number, depositAmount: number) => {
    if (stake <= 0 || stake > balanceRef.current + depositAmount) return false;
    const balanceChange = depositAmount - stake;
    balanceRef.current += balanceChange;
    const combo = { id: nextComboId.current++, picks: [...picks], stake, payout };
    setBalance((current) => current + balanceChange);
    setPlacedCombos((current) => [combo, ...current]);
    if (depositAmount > 0) recordActivity({ kind: "deposit", amount: depositAmount });
    recordActivity({ kind: "open", title: `${picks.length}-pick bundle`, amount: stake });
    return true;
  }, [recordActivity]);

  const adjustPosition = useCallback((marketId: string, delta: number) => {
    const existing = positionsRef.current[marketId];
    if (!existing) return 0;

    if (delta > 0) {
      if (balanceRef.current < POSITION_ADJUST_STEP) return 0;
      const applied = POSITION_ADJUST_STEP;
      const market = POSITION_MARKETS.find((item) => item.id === marketId);
      const currentPercent = market
        ? existing.outcome === "Yes"
          ? market.yesPercent
          : 100 - market.yesPercent
        : existing.entryPercent;
      const nextStake = existing.stake + applied;
      const nextEntry = Math.round(
        (existing.entryPercent * existing.stake + currentPercent * applied) /
          nextStake,
      );
      setBalance((prev) => Math.max(0, prev - applied));
      setPositions((prev) => ({
        ...prev,
        [marketId]: {
          ...existing,
          stake: nextStake,
          entryPercent: nextEntry,
        },
      }));
      return applied;
    }

    const remove = Math.min(
      POSITION_ADJUST_STEP,
      existing.stake - MIN_POSITION_STAKE,
    );
    if (remove <= 0) return 0;
    setBalance((prev) => prev + remove);
    setPositions((prev) => ({
      ...prev,
      [marketId]: {
        ...existing,
        stake: existing.stake - remove,
      },
    }));
    return -remove;
  }, []);

  function adjustMarketPosition(marketId: string, delta: number): number {
    if (delta <= 0 || (isSignedIn && balanceRef.current >= POSITION_ADJUST_STEP)) {
      return adjustPosition(marketId, delta);
    }

    const increase = () => {
      if (!positionsRef.current[marketId]) return;
      if (balanceRef.current >= POSITION_ADJUST_STEP) {
        adjustPosition(marketId, delta);
        return;
      }
      setDepositSource("market");
    };

    if (isSignedIn) increase();
    else onOpenSignIn(increase);
    return 0;
  }

  const comboByMarket = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const pick of comboPicks) {
      const set = map.get(pick.groupId) ?? new Set<string>();
      set.add(pick.id);
      map.set(pick.groupId, set);
    }
    return map;
  }, [comboPicks]);

  const addComboPicks = useCallback((picks: readonly ComboSheetPick[], { replace = false } = {}) => {
    const prev = replace ? [] : comboPicksRef.current;
    const groups = new Set(picks.map(({ groupId }) => groupId));
    const updated = [...prev.filter(({ groupId }) => !groups.has(groupId)), ...picks];
    if (updated.length > MAX_COMBO_PICKS) {
      playComboFull();
      hapticNudge();
      setComboShakeKey((key) => key + 1);
      return false;
    }
    comboPicksRef.current = updated;
    setComboPicks(updated);
    playComboAdd(updated.length);
    return true;
  }, []);

  const selectSearchBundle = (markets: readonly Market[]) => {
    if (addComboPicks(markets.map((market) => toComboPick(market, "Yes")), { replace: true })) {
      hapticSuccess();
    }
  };

  const toggleCombo = useCallback((market: Market, outcome: Outcome) => {
    const pick = toComboPick(market, outcome);
    const prev = comboPicksRef.current;
    const exists = prev.some((item) => item.id === pick.id);
    if (exists) {
      const updated = prev.filter((item) => item.id !== pick.id);
      comboPicksRef.current = updated;
      setComboPicks(updated);
      playComboRemove(updated.length);
      return false;
    }
    const alreadyInGroup = prev.some((item) => item.groupId === pick.groupId);
    // Only advance when a new market joins the combo (not Yes↔No swap).
    return addComboPicks([pick]) && !alreadyInGroup;
  }, [addComboPicks]);

  function getActivePositions(market: Market): ActivePosition[] {
    const results = MATCH_RESULT_MARKETS[market.id];
    const contracts = EVENT_OUTCOME_MARKETS[market.id] ?? (results ? [market, results.draw, results.away] : [market]);
    return contracts.flatMap((contract) => {
      const position = positions[contract.id];
      if (!position) return [];
      return [{
        position: { ...position, outcomeLabel: marketOutcomeLabel(contract, position.outcome) ?? position.outcomeLabel },
        currentPercent: currentPositionOdds(position, contract, simulatedOdds[contract.id]),
        stickerReady: !heldStickers.has(contract.id),
      }];
    });
  }

  const openMarketScreen = openMarket
    ? toMarketScreenData(openMarket)
    : null;
  const marketHistory = isSignedIn && openMarket ? closedPositions.filter(({ position }) => {
    const contract = POSITION_MARKETS.find(({ id }) => id === position.marketId);
    return (contract?.parentMarketId ?? position.marketId) === openMarket.id;
  }) : [];

  function openPredictorProfile(name: string) {
    const profile = PUBLIC_PROFILES.find((user) => user.name === name);
    if (profile) setPublicProfile(profile);
  }

  const marketSheet = openMarket && openMarketScreen ? (
    <MarketScreen
      key={openMarket.id}
      covered={Boolean(tradeFlow || comboOpen || publicProfile || cashOutQuote || depositSource === "market")}
      bookmarked={isSignedIn && bookmarkedIds?.includes(openMarket.id)}
      onToggleBookmark={() => toggleBookmark(openMarket.id)}
      market={openMarketScreen.market}
      pick={openMarketScreen.pick}
      shareEditor={{
        onAddToStories: addCashOutStory,
        onRequestSignIn: isSignedIn ? undefined : onOpenSignIn,
        readAmounts: readPositionShareAmounts,
      }}
      topPredictions={<RankedMarketPositions market={openMarket} onOpenProfile={openPredictorProfile} />}
      activePositions={getActivePositions(openMarket)}
      cashOutHistory={marketHistory}
      onBack={closeMarketPage}
      onTrade={(option: MarketScreenOption) => {
        const selection = resolveMarketOption(openMarket, option);
        openTrade(selection.market, selection.outcome, 0, marketStoryDialog ?? undefined);
      }}
      onToggle={(option: MarketScreenOption) => {
        const selection = resolveMarketOption(openMarket, option);
        toggleCombo(selection.market, selection.outcome);
      }}
      onCashOut={openCashOut}
      onAdjustPosition={adjustMarketPosition}
    />
  ) : null;

  const depositSheet = isSignedIn && depositSource ? (
    <div className="absolute inset-0 z-50">
      <DepositModal
        theme="light"
        {...WORM_DEPOSIT_OPTIONS}
        wallet=""
        balance={balance}
        sheetHeight={MARKET_SHEET_HEIGHT}
        backLabel={depositSource === "market" ? "Back to market" : "Back to profile"}
        onClose={() => setDepositSource(null)}
        onComplete={addDeposit}
      />
    </div>
  ) : null;

  const tradeOutcomeLabel = tradeFlow ? marketOutcomeLabel(tradeFlow.market, tradeFlow.outcome) : undefined;
  const tradeSheet = tradeFlow && tradeMarket ? (
    <div className="absolute inset-0 z-50">
      <TradeFlowModal
        key={`${tradeFlow.market.id}-${tradeFlow.outcome}-${tradeFlow.amount}`}
        market={tradeMarket}
        initialOutcome={tradeFlow.outcome}
        outcomeLabel={tradeOutcomeLabel}
        soccerMatch={soccerTradePresentation(tradeFlow.market, tradeFlow.outcome)}
        initialAmount={tradeFlow.amount}
        initialStickerStyle={positions[tradeFlow.market.id]?.stickerStyle ?? "Bubbly"}
        wallet="local"
        handle="you"
        referralCode="worm"
        maxAmount={balance}
        depositBalance={balance}
        depositAndPredict
        onRequestSignIn={isSignedIn ? undefined : onOpenSignIn}
        onDepositComplete={addDeposit}
        theme="light"
        sheetHeight={MARKET_SHEET_HEIGHT}
        onClose={closeTrade}
        onComplete={(trade, _position, stickerStyle) => {
          const outcome: Outcome =
            trade.outcome.toLowerCase() === "no" ? "No" : "Yes";
          const entryPercent = Math.round(
            Math.max(1, Math.min(99, trade.price * 100)),
          );
          const market = tradeFlow.market;
          if (positionsRef.current[market.id]?.outcome !== outcome) {
            recordActivity({
              kind: "open",
              marketId: market.id,
              title: market.question,
              image: market.thumb,
              outcome: tradeOutcomeLabel ?? outcome,
              amount: trade.amountUsd,
            });
          }
          setBalance((prev) => Math.max(0, prev - trade.amountUsd));
          setHeldStickers((prev) => {
            const next = new Set(prev);
            next.add(tradeFlow.market.id);
            return next;
          });
          setPositions((prev) => {
            const existing = prev[tradeFlow.market.id];
            const sameSide = existing?.outcome === outcome;
            return {
              ...prev,
              [tradeFlow.market.id]: {
                marketId: tradeFlow.market.id,
                outcome,
                outcomeLabel: tradeOutcomeLabel,
                stickerStyle,
                stake: sameSide
                  ? existing.stake + trade.amountUsd
                  : trade.amountUsd,
                entryPercent: sameSide
                  ? Math.round(
                      (existing.entryPercent * existing.stake +
                        entryPercent * trade.amountUsd) /
                        (existing.stake + trade.amountUsd),
                    )
                  : entryPercent,
              },
            };
          });
        }}
        shareEditor={{
          onAddToStories: isSignedIn ? addCashOutStory : undefined,
          readAmounts: () => readPositionShareAmounts(tradeFlow.market.id, tradeFlow.outcome),
        }}
      />
    </div>
  ) : null;

  const renderMarketCard = (market: Market, index: number) => (
    <motion.div
      key={`${activeTab}-${feedMotionKey}-${market.id}`}
      data-market-wrap
      layout="position"
      layoutDependency={positions}
      className="relative min-w-0 overflow-visible"
      initial={showingSearch || reducedMotion || tabScrollPositions.current[activeTab] > 0 ? false : { opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: 0.05 + index * 0.055,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <MarketCard
        market={market}
        breakingNews={showingTrendingFeed && market === BREAKING_MARKET ? market.breakingNews : undefined}
        comboOutcomes={comboByMarket.get(market.id) ?? new Set()}
        activePositions={getActivePositions(market)}
        onOpenMarket={openMarketPage}
        socialActions={{
          onOpenProfile: setPublicProfile,
          onOpenPositions: () => setActivityMarket(market),
        }}
        onCommitTrade={openTrade}
        onToggleCombo={toggleCombo}
        onCashOut={openCashOut}
      />
    </motion.div>
  );
  const spotlight = showingTrendingFeed && comboSpotlightCards.length > 0 ? (
    <ComboSpotlight
      key="featured-combos"
      cards={comboSpotlightCards}
      covered={Boolean(storiesOpen || openMarket || tradeFlow || comboOpen || publicProfile || activityMarket || positionsMode || storyCard || cashOutQuote)}
      isAdded={({ picks }) => picks.length === comboPicks.length && picks.every(({ groupId, id }) => comboByMarket.get(groupId)?.has(id))}
      onAdd={({ picks }) => {
        if (addComboPicks(picks, { replace: true })) hapticSuccess();
      }}
    />
  ) : null;
  const feedOffset = reducedMotion ? "0%"
    : publicProfile && !activityMarket && !openMarket && !profileFollowList ? "-24%"
    : categoryOpen ? "-16%" : "0%";

  return (
    <div
      className={`relative h-full w-full overflow-x-clip overflow-y-hidden text-black ${allo.className}`}
      style={{ backgroundColor: BG }}
    >
      <motion.div
        ref={feedRef}
        layoutScroll
        initial={false}
        animate={{ x: feedOffset }}
        transition={reducedMotion ? SHEET_INSTANT_TRANSITION : showingSearch ? CATEGORY_TRANSITION : PUBLIC_PROFILE_PUSH}
        aria-hidden={categoryOpen || undefined}
        className="h-full overflow-x-clip overflow-y-auto overscroll-y-contain [overscroll-behavior-x:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={showingProfile ? undefined : {
          paddingTop: "max(16px, env(safe-area-inset-top, 0px))",
          paddingBottom: "calc(168px + env(safe-area-inset-bottom, 0px))",
        }}
      >
        <div className={`flex w-full min-w-0 flex-col gap-4 px-4 ${showingProfile ? "h-full" : ""}`}>
          {isSignedIn && (
            <div hidden={!showingProfile} className="h-full">
              <ProfileTab
                active={showingProfile}
                appIcon={appIcon}
                avatarSrc={PROFILE_AVATAR_SRC}
                onChooseAppIcon={onChooseAppIcon}
                scrollRef={profileScrollRef}
                username={username}
                onUsernameChange={setUsername}
                balance={balance}
                activity={profileActivity}
                onOpenActivityMarket={openPositionMarket}
                followerCount={PROFILE_FOLLOWERS.length}
                followingCount={profileFollowing.length}
                results={profileResults.get(PROFILE_NAME)}
                onOpenFollowList={setProfileFollowList}
                onSignOut={() => {
                  switchFeedTab("home");
                  onSignOut();
                  setUsername("nass");
                }}
                onResetOnboarding={onResetOnboarding}
                onDeposit={() => setDepositSource("profile")}
                onSend={() => setSendWalletOpen(true)}
              />
            </div>
          )}
          {!showingProfile && (
            <>
              {showingBookmarks ? (
                <h1 className="px-1 py-1 text-[24px] font-semibold tracking-tight">Bookmarks</h1>
              ) : showingSearch ? (
                <>
                  <h1 className="sr-only">Search</h1>
                  <SearchBar value={searchQuery} onChange={setSearchQuery} />
                  {!query && <SearchBrowse onCategory={openSearchCategory} onBundle={selectSearchBundle} />}
                </>
              ) : (
                <div className="flex min-w-0 flex-col gap-3.5">
                  <PredictionStories
                    cashOutStories={isSignedIn ? cashOutStories : []}
                    username={username}
                    followedProfiles={followedProfiles ?? []}
                    onAddPrediction={isSignedIn ? addPrediction : undefined}
                    onRemoveStory={deleteStory}
                    onOpenMarket={openMarketPage}
                    onPredict={openTrade}
                    onStoryViewed={markStoryViewed}
                    onToggleFollow={toggleFollow}
                    onViewingChange={setStoriesOpen}
                    paused={Boolean(tradeFlow?.storyDialog || marketStoryDialog)}
                    positions={positions}
                    viewed={viewedStories}
                  />
                </div>
              )}
              {feedMarkets.length > 0 ? (
                feedMarkets.flatMap((market, index) => {
                  const card = renderMarketCard(market, index);
                  return spotlight && index === Math.min(1, feedMarkets.length - 1) ? [card, spotlight] : [card];
                })
              ) : showingSearch && query ? (
                <p className="px-2 py-16 text-center text-[15px] font-medium text-black/55">
                  No markets match your search.
                </p>
              ) : activeTab === "home" ? (
                <p className="px-2 py-16 text-center text-[15px] font-medium text-black/40">
                  {`No markets in ${FEED_CATEGORIES.find((c) => c.id === activeCategory)?.label} yet`}
                </p>
              ) : null}
            </>
          )}
        </div>
      </motion.div>

      {showingSearch && (
        <AnimatePresence initial={false}>
          {searchCategory && (
            <SearchCategoryPage
              key={searchCategory}
              category={searchCategory}
              titleRef={searchCategoryTitleRef}
              scrollRef={searchCategoryScrollRef}
              onBack={closeSearchCategory}
              league={selectedLeague}
              onLeagueChange={setSelectedLeague}
            >
              {categoryMarkets.length ? categoryMarkets.map(renderMarketCard) : (
                <p className="px-2 py-16 text-center text-[15px] font-medium text-black/55">
                  {selectedLeague
                    ? `No markets in ${selectedLeague.label} yet.`
                    : `No ${BROWSE_CATEGORIES[searchCategory].toLowerCase()} markets yet.`}
                </p>
              )}
            </SearchCategoryPage>
          )}
        </AnimatePresence>
      )}

      {showingBookmarks && feedMarkets.length === 0 && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center px-5 text-center">
          <div className="flex flex-col items-center">
            <CategoryEmptyArtwork />
            <h2 className="text-lg font-semibold">
              {isSignedIn ? "No bookmarks yet" : "Sign in to see your bookmarks"}
            </h2>
            {isSignedIn ? (
              <p className="mt-1.5 text-sm text-black/55">Bookmark a market to find it here later.</p>
            ) : (
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => onOpenSignIn()}
                className="pointer-events-auto mt-4 flex h-[52px] w-full max-w-[220px] items-center justify-center rounded-[18px] bg-black text-base font-semibold text-white transition-transform active:scale-[0.94]"
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      )}

      <BottomChrome
        activeTab={activeTab}
        picks={comboPicks}
        positionCount={Object.keys(positions).length + placedCombos.length}
        onOpenCombo={() => setComboOpen(true)}
        onSelectTab={selectFeedTab}
        onOpenPositions={() => {
          hapticTap();
          setPositionsMode("browse");
        }}
        shakeKey={comboShakeKey}
        elevated={Boolean(openMarket)}
        pushedBack={Boolean(publicProfile && !activityMarket && !openMarket && !profileFollowList) && !reducedMotion}
        cashOutToast={!marketStoryDialog && <CashOutToast notice={cashOutNotice} onExited={finishToast} className="absolute inset-x-0 bottom-full z-[2] pb-1" />}
      />

      <SendWalletSheet
        open={isSignedIn && sendWalletOpen}
        balanceCents={Math.round(balance * 100)}
        onClose={() => setSendWalletOpen(false)}
        onSend={sendCash}
      />
      <MarketActivitySheet
        market={activityMarket}
        onClose={closeMarketActivity}
        onOpenProfile={openPredictorProfile}
      />
      <dialog
        ref={publicProfileDialog}
        aria-label={publicProfile ? `${publicProfile.name}’s public profile` : "Public profile"}
        onCancel={(event) => {
          if (event.target !== event.currentTarget) return;
          event.preventDefault();
          setPublicProfile(null);
        }}
        className="worm-app-3-device fixed inset-0 m-auto max-h-none max-w-none overflow-hidden border-0 bg-transparent p-0 backdrop:bg-transparent"
      >
        <AnimatePresence onExitComplete={() => {
          if (!publicProfile) publicProfileDialog.current?.close();
        }}>
          {publicProfile && !reducedMotion && (
            <motion.div
              key="feed-shade"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-black"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.16 }}
              exit={{ opacity: 0 }}
              transition={PUBLIC_PROFILE_PUSH}
            />
          )}
          {publicProfile && (
            <motion.div
              key="public-profile"
              className="absolute inset-0 bg-[#E8E8E8] px-4 pt-[max(16px,env(safe-area-inset-top))] shadow-[-12px_0_30px_rgba(0,0,0,0.12)]"
              initial={reducedMotion ? false : { x: "100%" }}
              animate={{ x: "0%" }}
              exit={reducedMotion ? undefined : { x: "100%" }}
              transition={reducedMotion ? { duration: 0 } : PUBLIC_PROFILE_PUSH}
            >
              <PredictionProfile
                user={publicProfile}
                followedProfiles={followedProfiles ?? []}
                onToggleFollow={toggleFollow}
                onBack={() => setPublicProfile(null)}
                backLabel={profileFollowList ? `Back to ${profileFollowList}` : activityMarket ? "Back to top predictors" : openMarket ? "Back to market" : "Back to feed"}
                featuredMarketId={activityMarket?.id ?? openMarket?.id}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </dialog>

      <ProfileFollowSheet
        kind={profileFollowList}
        people={profileFollowList === "following" ? profileFollowing : PROFILE_FOLLOWERS}
        onClose={() => setProfileFollowList(null)}
        onOpenProfile={openPredictorProfile}
      />

      <ComboSheet
        open={comboOpen}
        picks={comboPicks}
        balance={balance}
        sheetHeight={MARKET_SHEET_HEIGHT}
        onRequestSignIn={isSignedIn ? undefined : onOpenSignIn}
        onPlace={placeCombo}
        onOpenChange={setComboOpen}
        onRemove={(id) => {
          const updated = comboPicksRef.current.filter(
            (pick) => pick.id !== id,
          );
          comboPicksRef.current = updated;
          setComboPicks(updated);
          playComboRemove(updated.length);
        }}
        onClear={(opts) => {
          comboPicksRef.current = [];
          setComboPicks([]);
          if (!opts?.silent) playComboRemove(0);
        }}
      />

      <PositionsSheet
        open={positionsMode !== null}
        selectForStory={positionsMode === "story"}
        isSignedIn={isSignedIn}
        balance={balance}
        onSignIn={() => {
          closePositions();
          onOpenSignIn();
        }}
        onDepositComplete={addDeposit}
        realizedProfit={realizedProfit}
        positions={positionRows}
        closedPositions={closedPositions}
        combos={positionsMode === "story" ? [] : placedCombos}
        onClose={closePositions}
        onOpenPosition={selectPosition}
        onOpenClosedPosition={positionsMode === "story" ? sharePastPosition : undefined}
      />

      <AnimatePresence>{!marketStoryDialog && marketSheet}</AnimatePresence>
      {marketStoryDialog && createPortal(
        <>
          <AnimatePresence onExitComplete={() => setMarketStoryDialog(null)}>
            {marketSheet}
          </AnimatePresence>
          <TopToast message={feedToast} />
          <CashOutToast notice={cashOutNotice} onExited={finishToast} className="absolute inset-x-0 bottom-[max(28px,env(safe-area-inset-bottom,0px))] z-[60]" />
        </>,
        marketStoryDialog,
      )}

      {tradeFlow?.storyDialog ? createPortal(tradeSheet, tradeFlow.storyDialog) : tradeSheet}
      {depositSource === "market" && marketStoryDialog ? createPortal(depositSheet, marketStoryDialog) : depositSheet}
      <CashOutSheet quote={cashOutQuote} onClose={closeCashOut} onClosed={showCashOutAfterClose} onConfirm={confirmCashOut} />
      {shareResult && <CashOutShareDialog result={shareResult} onAddToStories={addCashOutStory} onClose={dismissShare} />}
      {storyCard && <ShareCardEditor card={storyCard} onAddToStories={addCashOutStory} onClose={() => setStoryCard(undefined)} />}
      {!marketStoryDialog && <TopToast message={feedToast} />}
    </div>
  );
}
