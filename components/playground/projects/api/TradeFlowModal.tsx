"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import NumberFlow from "@number-flow/react";
import { motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { accentPair } from "glimm";
import { GlimmScope, type GlimmScopeHandle } from "glimm/react";
import { TextMorph } from "torph/react";
import type { PolymarketMarketData } from "@/lib/polymarketscan";
import { getMarketOddsSides } from "@/lib/polymarketscan";
import { allo, instrumentSans } from "@/lib/fonts";
import { hapticTap } from "@/lib/haptics";
import type { UserPlacedTrade } from "./userTrades";
import type { PolymarketWalletPosition } from "@/lib/polymarketscan";
import type { SharePositionPayload } from "./SharePositionModal";
import { GifThumb, TakeComposer } from "./richMessage";
import { AmountKeypad, AmountSheetBalance, SheetPager, applyAmountKey, ui } from "./ui";
import DepositModal, { WORM_DEPOSIT_OPTIONS } from "./DepositModal";
import SheetButtonLoader, { CONFIRM_LOADER_MS, getSheetButtonLoaderOrigin } from "./SheetButtonLoader";
import { DrawerDollarSign } from "@/components/worm-app-3/DrawerDollarSign";
import drawerDollarStyles from "@/components/worm-app-3/DrawerDollarSign.module.css";
import { MARKET_COLORS } from "@/components/worm-app-3/marketColors";
import PositionSuccess, { positionSuccessPalette, positionSuccessSweep } from "./PositionSuccess";
import {
  OutcomeSticker,
  type OutcomeStickerStyle,
  outcomeStickerStyleName,
  outcomeStickerStylesForLabel,
  outcomeStickerToneFromLabel,
} from "@/components/worm-app-3/OutcomeSticker";
import {
  SHEET_BACKDROP_CLASS,
  SHEET_BACKDROP_ENTER_SECONDS,
  SHEET_ENTER_SPRING,
  SHEET_EXIT_CSS_EASE,
  SHEET_EXIT_MS,
  SHEET_EXIT_TRANSITION,
  SHEET_INSTANT_TRANSITION,
} from "@/components/worm-app-3/sheetMotion";
import { playTradeConfirm, playTradeSuccess } from "@/components/worm-app-3/tradeSounds";
import type { AddShareCardToStories } from "@/components/worm-app-3/CashOutShareDialog";
import { activePositionShareCard, type EditableShareCard, type PositionShareAmounts } from "@/components/worm-app-3/marketShareCards";

const ShareCardEditor = dynamic(() => import("@/components/worm-app-3/CashOutShareDialog").then((module) => module.ShareCardEditor));

const SUCCESS_GLIMM_NO = accentPair(MARKET_COLORS.loss.accent, "#6B4EFF");
const CLOSE_THRESHOLD_PX = 72;
const QUICK_AMOUNTS = [5, 25, 100] as const;
const MAX_UNFUNDED_TRADE_DRAFT = 50_000;

const nfMaskStyle = {
  ["--number-flow-mask-height" as string]: "0em",
} as const;

const WIN_SPARKLES = [
  { top: "2%", left: "4%", size: 12, delay: "0ms", color: "#FFFFFF" },
  { top: "8%", right: "2%", size: 9, delay: "120ms", color: "#FFFFFFB3" },
  { top: "42%", left: "-2%", size: 7, delay: "220ms", color: "#FFFFFF" },
  { top: "48%", right: "-4%", size: 11, delay: "80ms", color: "#FFFFFF" },
  { bottom: "6%", left: "10%", size: 8, delay: "180ms", color: "#FFFFFFB3" },
  { bottom: "0%", right: "12%", size: 10, delay: "260ms", color: "#FFFFFF" },
  { top: "-6%", left: "42%", size: 8, delay: "40ms", color: "#FFFFFF" },
  { bottom: "-8%", left: "48%", size: 7, delay: "300ms", color: "#FFFFFFB3" },
] as const;

function formatUsd(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(1)}K`;
  return `${sign}$${abs.toFixed(0)}`;
}

function formatUsdPrecise(value: number): string {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

function formatUsdCents(value: number): string {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatOdds(price: number): string {
  return `${Math.round(price * 100)}¢`;
}

function shortenTitle(title: string): string {
  const trimmed = title.trim();
  if (trimmed.length <= 32) return trimmed;
  return `${trimmed.slice(0, 30).trim()}…`;
}

function outcomeTeam(market: PolymarketMarketData, outcome: string) {
  const label = outcome.trim().toLowerCase();
  if (!label) return null;
  const teams = [
    market.liveGame?.away,
    market.liveGame?.home,
    ...(market.teams ?? []),
  ].filter((team): team is NonNullable<typeof team> => Boolean(team?.name));
  return (
    teams.find((team) => {
      const name = team.name.toLowerCase();
      return name === label || name.includes(label) || label.includes(name);
    }) ?? null
  );
}

function isBinaryOutcome(outcome: string): boolean {
  const value = outcome.trim().toLowerCase();
  return value === "yes" || value === "no";
}

function SlideChevron({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path
        d="M6 3.5 10.5 8 6 12.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BackIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path
        d="M10 3.5L5.5 8L10 12.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function hexRgb(hex: string | null | undefined): [number, number, number] | null {
  const match = hex?.trim().match(/^#?([0-9a-f]{6})$/i);
  if (!match) return null;
  const value = parseInt(match[1]!, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** Team color pulled toward a mid-tone so very light or dark kits still glow. */
function glowRgb(hex: string | null | undefined, fallback: readonly [number, number, number]) {
  const rgb = hexRgb(hex) ?? fallback;
  const lum = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  const scale = lum > 0.6 ? 0.6 / lum : lum < 0.18 ? 1.6 : 1;
  return rgb.map((c) => Math.min(255, Math.round(c * scale))) as [
    number,
    number,
    number,
  ];
}

const SLIDE_KNOB_PX = 48;
const SLIDE_PAD_PX = 4;

function SlideToConfirm({
  label,
  onConfirm,
  tone = "dark",
}: {
  label: string;
  onConfirm: () => void;
  tone?: "dark" | "light";
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const startXRef = useRef(0);
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [done, setDone] = useState(false);
  const light = tone === "light";

  const maxX = () =>
    Math.max(
      0,
      (trackRef.current?.offsetWidth ?? 0) - SLIDE_KNOB_PX - SLIDE_PAD_PX * 2,
    );

  const confirm = () => {
    if (done) return;
    setX(maxX());
    setDone(true);
    window.setTimeout(onConfirm, 220);
  };

  const progress = maxX() > 0 ? x / maxX() : 0;

  return (
    <div
      ref={trackRef}
      className={`relative isolate h-14 w-full select-none overflow-hidden rounded-full ${
        light ? "bg-black/[0.06]" : "bg-[#141416]"
      }`}
    >
      {!light ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          <div className="live-preview-ember-glow-green absolute -inset-[35%]" />
          <div className="live-preview-ember-edge-green absolute inset-0 rounded-[inherit]" />
        </div>
      ) : null}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[#16A34A]"
        style={{
          opacity: progress,
          transition: dragging
            ? "none"
            : "opacity 0.3s cubic-bezier(0.32, 0.72, 0, 1)",
        }}
      />
      <span
        className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-center text-[15px] font-semibold ${
          light ? "text-black/45" : "text-white"
        }`}
        style={{ opacity: Math.max(0, 1 - progress * 1.4) }}
      >
        {label}
      </span>
      <button
        type="button"
        aria-label={label}
        onPointerDown={(e) => {
          if (done) return;
          setDragging(true);
          startXRef.current = e.clientX - x;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragging) return;
          setX(Math.min(maxX(), Math.max(0, e.clientX - startXRef.current)));
        }}
        onPointerUp={(e) => {
          if (!dragging) return;
          e.currentTarget.releasePointerCapture(e.pointerId);
          setDragging(false);
          if (x >= maxX() * 0.85) confirm();
          else setX(0);
        }}
        onPointerCancel={() => {
          setDragging(false);
          if (!done) setX(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            confirm();
          }
        }}
        className={`absolute z-20 flex touch-none items-center justify-center rounded-full bg-white text-[#16A34A] shadow-[0_2px_8px_rgba(0,0,0,0.18)] outline-none focus-visible:ring-2 ${
          light ? "focus-visible:ring-black/20" : "focus-visible:ring-white/60"
        }`}
        style={{
          top: SLIDE_PAD_PX,
          left: SLIDE_PAD_PX,
          width: SLIDE_KNOB_PX,
          height: SLIDE_KNOB_PX,
          transform: `translateX(${x}px)`,
          transition: dragging
            ? "none"
            : "transform 0.3s cubic-bezier(0.32, 0.72, 0, 1)",
        }}
      >
        <SlideChevron className="h-4 w-4" />
      </button>
    </div>
  );
}

function SparkleIcon({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 12 12"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden
    >
      <path d="M6 0.4 7.15 4.85 11.6 6 7.15 7.15 6 11.6 4.85 7.15 0.4 6 4.85 4.85Z" />
    </svg>
  );
}

function ToWinHero({
  value,
  tone = "dark",
}: {
  value: number;
  tone?: "dark" | "light";
}) {
  const [shown, setShown] = useState(0);
  const light = tone === "light";
  const appFont = light ? allo.className : instrumentSans.className;

  useEffect(() => {
    setShown(0);
    const id = window.requestAnimationFrame(() => {
      setShown(Math.round(value));
    });
    return () => window.cancelAnimationFrame(id);
  }, [value]);

  return (
    <div className="relative mx-auto flex w-full max-w-[280px] flex-col items-center">
      <p
        className={`text-[15px] font-semibold ${
          light ? "text-black" : "text-white"
        }`}
      >
        To win
      </p>
      <div className="relative mt-1.5 inline-flex items-baseline px-7 py-3">
        {WIN_SPARKLES.map((sparkle, index) => {
          const color = light
            ? sparkle.color === "#FFFFFF"
              ? "#6B4EFF"
              : MARKET_COLORS.gain.accent
            : sparkle.color;
          return (
            <span
              key={index}
              aria-hidden
              className="pointer-events-none absolute animate-[trade-sparkle_1.15s_ease-out_both]"
              style={{
                top: "top" in sparkle ? sparkle.top : undefined,
                bottom: "bottom" in sparkle ? sparkle.bottom : undefined,
                left: "left" in sparkle ? sparkle.left : undefined,
                right: "right" in sparkle ? sparkle.right : undefined,
                color,
                animationDelay: sparkle.delay,
                filter:
                  color === "#FFFFFF"
                    ? undefined
                    : `drop-shadow(0 0 4px ${color})`,
              }}
            >
              <SparkleIcon size={sparkle.size} />
            </span>
          );
        })}
        <p
          className={`relative z-10 inline-flex items-baseline ${light ? drawerDollarStyles.amount : "text-[64px]"} font-semibold leading-none tracking-tight animate-[trade-win-pop_0.55s_cubic-bezier(0.32,0.72,0,1)_both] ${appFont}`}
          style={{ color: light ? MARKET_COLORS.gain.text : "#00D54B" }}
        >
          {light ? <DrawerDollarSign /> : "$"}
          <NumberFlow
            value={shown}
            trend={1}
            format={{ useGrouping: true }}
            style={nfMaskStyle}
          />
        </p>
      </div>
    </div>
  );
}

export default function TradeFlowModal({
  market,
  initialOutcome,
  outcomeLabel,
  soccerMatch,
  initialAmount,
  initialStickerStyle,
  wallet,
  handle,
  referralCode,
  maxAmount,
  nested = false,
  theme = "dark",
  sheetHeight,
  onDepositComplete,
  depositBalance,
  depositButtonLabel = "Deposit",
  depositAndPredict = false,
  onRequestSignIn,
  onClose,
  onComplete,
  onShare,
  shareEditor,
}: {
  market: PolymarketMarketData;
  initialOutcome: string | null;
  outcomeLabel?: string;
  soccerMatch?: { title: string; selectedTeam?: { name: string; logo: string } };
  /** Prefills the amount keypad (whole dollars). */
  initialAmount?: number | null;
  initialStickerStyle?: OutcomeStickerStyle;
  wallet: string;
  handle: string;
  referralCode: string;
  maxAmount: number;
  nested?: boolean;
  theme?: "dark" | "light";
  sheetHeight?: CSSProperties["height"];
  onDepositComplete?: (amount: number) => void;
  depositBalance?: number;
  depositButtonLabel?: string;
  depositAndPredict?: boolean;
  onRequestSignIn?: (resume: () => void) => void;
  onClose: () => void;
  onComplete: (
    trade: UserPlacedTrade,
    position: PolymarketWalletPosition,
    stickerStyle: OutcomeStickerStyle,
  ) => void;
  onShare?: (payload: SharePositionPayload) => void;
  shareEditor?: { onAddToStories?: AddShareCardToStories; readAmounts?: () => PositionShareAmounts | undefined };
}) {
  const light = theme === "light";
  const useMarketSheetMotion = light && sheetHeight !== undefined;
  const canDraftBeforeDeposit = useMarketSheetMotion && Boolean(onDepositComplete);
  const amountCap = Math.max(0, Math.floor(maxAmount));
  const inputCap = canDraftBeforeDeposit ? Math.max(amountCap, MAX_UNFUNDED_TRADE_DRAFT) : amountCap;
  const appFont = light ? allo.className : instrumentSans.className;
  const oddsSides = useMemo(() => getMarketOddsSides(market), [market]);
  const [step, setStep] = useState<"amount" | "confirm" | "success" | "deposit" | "share">("amount");
  const [shareCard, setShareCard] = useState<EditableShareCard>();
  const sharingRef = useRef(false);
  const [stickerStyle, setStickerStyle] = useState(initialStickerStyle ?? "Bubbly");
  const [stepDir, setStepDir] = useState<1 | -1>(1);
  const [confirmation, setConfirmation] = useState<{
    origin: ReturnType<typeof getSheetButtonLoaderOrigin>;
    phase: "deposit" | "prediction";
  } | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const confirmButtonRef = useRef<HTMLButtonElement>(null);
  const confirmTimerRef = useRef<number | null>(null);
  const confirmingRef = useRef(false);
  const [outcome] = useState(initialOutcome ?? oddsSides[0]?.label ?? "Yes");
  const [amountDigits, setAmountDigits] = useState(() => {
    const fallback = Math.min(1, Math.floor(maxAmount));
    if (initialAmount == null || !Number.isFinite(initialAmount)) {
      return fallback > 0 ? String(fallback) : "";
    }
    const capped = Math.max(
      0,
      Math.min(inputCap, Math.floor(initialAmount)),
    );
    return capped > 0 ? String(capped) : fallback > 0 ? String(fallback) : "";
  });
  const amountFeedback = useAnimationControls();
  const reducedMotion = useReducedMotion();
  const skipSheetMotion = useMarketSheetMotion && reducedMotion;
  const [takeOpen, setTakeOpen] = useState(false);
  const [takeMessage, setTakeMessage] = useState("");
  const [takeGif, setTakeGif] = useState<string | null>(null);
  const [completed, setCompleted] = useState<{
    trade: UserPlacedTrade;
    position: PolymarketWalletPosition;
  } | null>(null);
  const [drawerOffset, setDrawerOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [open, setOpen] = useState(false);
  const dragStartY = useRef(0);
  const dragStartOffset = useRef(0);
  const closeTimerRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const glimmScopeRef = useRef<GlimmScopeHandle>(null);
  const glimmRootRef = useRef<HTMLDivElement>(null);

  const selectedSide =
    oddsSides.find(
      (side) => side.label.toLowerCase() === outcome.toLowerCase(),
    ) ?? oddsSides[0];
  const entryPrice = selectedSide?.price ?? market.yesPrice;
  const fullHeaderTitle =
    (market.groupItemTitle ?? "").trim() || market.title.trim();
  const team = outcomeTeam(market, outcome);
  const binary = isBinaryOutcome(outcome);
  // Full title — CSS line-clamp handles 2-line truncation on amount/success.
  const outcomeTitle = soccerMatch?.title ?? team?.name ?? (binary ? fullHeaderTitle : outcome);
  const outcomeImage = team?.logo ?? market.image;
  const selectedTeamCrest = soccerMatch?.selectedTeam && (
    <Image
      src={soccerMatch.selectedTeam.logo}
      alt={`${soccerMatch.selectedTeam.name} to win`}
      width={56}
      height={56}
      className="size-14 object-contain"
    />
  );
  const outcomeIsNo =
    outcome.toLowerCase() === "no" || selectedSide?.side === "no";
  const displayedOutcome = outcomeLabel ?? outcome;
  const stickerStyles = outcomeStickerStylesForLabel(displayedOutcome);
  const nextStickerStyle = stickerStyles[(stickerStyles.indexOf(stickerStyle) + 1) % stickerStyles.length];
  const outcomeStickerTone = outcomeIsNo
    ? "no"
    : outcomeStickerToneFromLabel(displayedOutcome);
  const outcomeStickerTilt = outcomeIsNo ? -5 : 5;

  const glow = glowRgb(
    (team as { color?: string | null } | null)?.color,
    light
      ? (selectedSide?.side === "no" ? MARKET_COLORS.loss.rgb : MARKET_COLORS.gain.rgb)
      : (selectedSide?.side === "no" ? [255, 55, 95] : [0, 213, 75]),
  );
  const glowCss = glow.join(", ");
  const shareLink = `https://polymarket.app/r/${referralCode}`;

  const amount = Math.min(inputCap, Number(amountDigits));
  const needsDeposit = Boolean(onDepositComplete) && (amountCap === 0 || amount > amountCap);
  const amountValid = amount >= 1 && amount <= amountCap;
  const canContinue = amountValid || (needsDeposit && (!depositAndPredict || amount >= 1));
  const shares = entryPrice > 0 ? amount / entryPrice : 0;
  const toWin = shares;

  const success = step === "success";

  const goTo = useCallback((next: typeof step, dir: 1 | -1 = 1) => {
    setStepDir(dir);
    setStep(next);
  }, []);

  const closeShare = useCallback(() => {
    sharingRef.current = false;
    goTo("success", -1);
  }, [goTo]);

  const closeSheet = () => {
    if (confirmingRef.current) return;
    setOpen(false);
    setDrawerOffset(0);
    setIsDragging(false);
    if (closeTimerRef.current !== null) return;
    if (skipSheetMotion) {
      onCloseRef.current();
      return;
    }
    closeTimerRef.current = window.setTimeout(() => onCloseRef.current(), SHEET_EXIT_MS);
  };

  const shakeAmount = () => {
    if (!onDepositComplete || reducedMotion) return;
    void amountFeedback.start({
      x: [0, -7, 7, -5, 5, -2, 0],
      transition: { duration: 0.32, ease: "easeInOut" },
    });
  };

  const pressKey = (key: string) => {
    if (inputCap === 0) return;
    const digits = amount ? String(amount) : "";
    if (key !== "back" && Number(digits + key) > inputCap) {
      shakeAmount();
      return;
    }
    setAmountDigits(applyAmountKey(digits, key, inputCap));
  };

  const closeSheetRef = useRef(closeSheet);
  closeSheetRef.current = closeSheet;
  const pressKeyRef = useRef(pressKey);
  pressKeyRef.current = pressKey;
  const submitTrade = (depositAmount = 0) => {
    const paidForPrediction = step === "deposit" &&
      depositAndPredict && depositAmount >= 1 && depositAmount === amount;
    if (confirmingRef.current || closeTimerRef.current !== null) return;
    if (!paidForPrediction && (step === "deposit" || !amountValid)) return;
    if (useMarketSheetMotion) playTradeConfirm();
    const finalAmount = amount;
    const finalShares = entryPrice > 0 ? finalAmount / entryPrice : 0;
    const caption = takeMessage.trim() || null;
    const trade: UserPlacedTrade = {
      side: "BUY",
      outcome,
      price: entryPrice,
      amountUsd: finalAmount,
      marketTitle: market.title,
      marketSlug: market.slug || market.marketId,
      marketCategory: market.category,
      wallet,
      timestamp: new Date().toISOString(),
      txHash: `local-${Date.now()}`,
      totalPnl: null,
      winRate: null,
      tradeCount: null,
      userCaption: caption,
      userGifUrl: takeGif,
    };
    const position: PolymarketWalletPosition = {
      marketTitle: market.title,
      marketSlug: market.slug || market.marketId,
      outcome,
      shares: finalShares,
      avgPrice: entryPrice,
      markPrice: entryPrice,
      valueUsd: finalShares * entryPrice,
      pnlUsd: 0,
      image: market.image,
    };

    const revealSuccess = () => {
      if (useMarketSheetMotion) playTradeSuccess();
      confirmingRef.current = false;
      setConfirmation(null);
      setCompleted({ trade, position });
      onComplete(trade, position, stickerStyle);
      goTo("success");
    };

    const root = glimmRootRef.current;
    const box = root?.getBoundingClientRect();
    const at: [number, number] | undefined = box
      ? [box.width / 2, box.height - 20]
      : undefined;

    const transitionToSuccess = () => {
      if (glimmScopeRef.current) {
        glimmScopeRef.current.play({ at, change: revealSuccess });
      } else {
        revealSuccess();
      }
    };

    if (!light) {
      transitionToSuccess();
      return;
    }

    const origin = paidForPrediction ? null : getSheetButtonLoaderOrigin(sheetRef.current, confirmButtonRef.current);
    if (!origin && !paidForPrediction) {
      transitionToSuccess();
      return;
    }

    confirmingRef.current = true;
    setConfirmation((current) => ({ origin: current?.origin ?? origin, phase: "prediction" }));
    confirmTimerRef.current = window.setTimeout(() => {
      confirmTimerRef.current = null;
      transitionToSuccess();
    }, CONFIRM_LOADER_MS);
  };

  const continuePrediction = () => {
    if (needsDeposit) goTo("deposit");
    else if (light) submitTrade();
    else goTo("confirm");
  };
  const advanceFromAmount = () => {
    if (!canContinue || confirmingRef.current || closeTimerRef.current !== null) return;
    if (onRequestSignIn) onRequestSignIn(continuePrediction);
    else continuePrediction();
  };
  const advanceFromAmountRef = useRef(advanceFromAmount);
  advanceFromAmountRef.current = advanceFromAmount;

  useEffect(() => {
    // Give a newly mounted sheet a frame at its offscreen position before sliding it in.
    let id = window.requestAnimationFrame(() => {
      id = window.requestAnimationFrame(() => {
        if (closeTimerRef.current === null) setOpen(true);
      });
    });
    return () => {
      window.cancelAnimationFrame(id);
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
      if (confirmTimerRef.current !== null) {
        window.clearTimeout(confirmTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (step === "deposit") return;
    const onKey = (e: KeyboardEvent) => {
      if (confirmingRef.current) return;
      const target = e.target as HTMLElement | null;
      const targetDialog = target?.closest("dialog[open]");
      if (targetDialog && !targetDialog.contains(sheetRef.current)) return;
      const typing = Boolean(target?.closest("input, textarea, [contenteditable]"));
      if (e.key === "Escape") {
        if (step === "share") closeShare();
        else if (step === "confirm" && !light) goTo("amount", -1);
        else closeSheetRef.current();
        return;
      }
      if (step !== "amount" || typing) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^\d$/.test(e.key)) pressKeyRef.current(e.key);
      else if (e.key === "Backspace") pressKeyRef.current("back");
      else if (e.key === "Enter" && !target?.closest("button")) advanceFromAmountRef.current();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [step, light, goTo, closeShare]);

  const openShare = () => {
    if (!completed) return;
    onShare?.({
      title: market.title,
      subtitle: outcomeLabel ?? completed.trade.outcome,
      image: market.image,
      handle,
      wallet,
      timestamp: completed.trade.timestamp,
      invested: completed.trade.amountUsd,
      entryPrice: completed.trade.price,
      markPrice: completed.position.markPrice,
      currentValue: completed.position.valueUsd,
      pnlUsd: completed.position.pnlUsd,
      pnlPct:
        completed.trade.amountUsd > 0
          ? (completed.position.pnlUsd / completed.trade.amountUsd) * 100
          : 0,
      exitLabel: "Now",
      closed: false,
      referralCode,
    });
  };

  const shareText = `I predicted ${displayedOutcome} in ${market.title}. To win ${formatUsdCents(
    toWin,
  )}.`;

  const nativeShare = async () => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ text: shareText, url: shareLink });
        return;
      } catch {
        return;
      }
    }
    openShare();
  };

  function sharePrediction() {
    if (!shareEditor) {
      void nativeShare();
      return;
    }
    if (!completed || closeTimerRef.current !== null || !open) return;

    sharingRef.current = true;
    setShareCard(activePositionShareCard(
      { title: market.title, marketId: market.marketId },
      outcomeLabel ?? completed.trade.outcome,
      completed.trade.amountUsd,
      completed.position.valueUsd,
      shareEditor.readAmounts,
    ));
    goTo("share");
  }

  const sheetScrollRef = useRef<HTMLDivElement>(null);
  const pendingSheetDragRef = useRef(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (step === "deposit" || confirmingRef.current) return;
    const target = e.target as HTMLElement;
    if (target.closest("button, input, textarea, a, [data-no-sheet-drag]")) {
      pendingSheetDragRef.current = false;
      return;
    }
    const scroller =
      target.closest("[data-sheet-scroll]") ?? sheetScrollRef.current;
    if (scroller instanceof HTMLElement && scroller.scrollTop > 0) {
      pendingSheetDragRef.current = false;
      return;
    }
    pendingSheetDragRef.current = true;
    dragStartY.current = e.clientY;
    dragStartOffset.current = drawerOffset;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) {
      if (!pendingSheetDragRef.current) return;
      const delta = e.clientY - dragStartY.current;
      if (delta < -6) {
        pendingSheetDragRef.current = false;
        return;
      }
      if (delta <= 6) return;
      setIsDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const next = Math.max(
      0,
      dragStartOffset.current + (e.clientY - dragStartY.current),
    );
    setDrawerOffset(next);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pendingSheetDragRef.current = false;
    if (!isDragging) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    setIsDragging(false);
    if (drawerOffset > CLOSE_THRESHOLD_PX) {
      closeSheet();
      return;
    }
    setDrawerOffset(0);
  };

  const surface = light ? "bg-black/[0.04]" : "bg-white/[0.08]";
  const border = light ? "border-black/[0.06]" : "border-white/[0.06]";
  const muted = light ? "text-black/45" : "text-white/45";
  const mutedSoft = light ? "text-black/40" : "text-white/40";
  const ink = light ? "text-black" : "text-white";

  const tradeSummary = () => (
    <div className={`overflow-hidden rounded-[20px] text-left ${surface}`}>
      <div className={`flex items-center gap-3 border-b px-3.5 py-3 ${border}`}>
        {team?.logo || market.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={team?.logo ?? market.image ?? ""}
            alt=""
            className={
              team?.logo
                ? `h-11 w-11 shrink-0 rounded-xl object-contain p-1.5 ${
                    light ? "bg-black/[0.04]" : "bg-white/[0.06]"
                  }`
                : "h-11 w-11 shrink-0 rounded-xl object-cover"
            }
          />
        ) : (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[12px] font-semibold ${
              light
                ? "bg-black/[0.06] text-black/40"
                : "bg-white/10 text-white/40"
            }`}
          >
            {market.title.slice(0, 1).toUpperCase()}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className={`truncate text-[14px] font-semibold ${ink}`}>
            {shortenTitle(market.title)}
          </p>
          <p className={`mt-0.5 text-[12px] ${mutedSoft}`}>
            {displayedOutcome}: {formatOdds(entryPrice)}
          </p>
        </div>
      </div>
      <dl className="flex flex-col gap-1.5 px-3.5 py-3 text-[13px]">
        <div className="flex items-center justify-between">
          <dt className={muted}>Shares</dt>
          <dd className={`font-semibold tabular-nums ${ink}`}>
            {Math.round(shares).toLocaleString()}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className={muted}>Avg. entry</dt>
          <dd className={`font-semibold tabular-nums ${ink}`}>
            {formatOdds(entryPrice)}
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className={muted}>To win</dt>
          <dd className="font-semibold tabular-nums" style={{ color: light ? MARKET_COLORS.gain.text : "#00D54B" }}>
            {formatUsd(toWin)}
          </dd>
        </div>
      </dl>
    </div>
  );

  return (
    <div ref={glimmRootRef} className="absolute inset-0 z-40">
      <GlimmScope
        ref={glimmScopeRef}
        {...positionSuccessSweep}
        // Keep the share preview's canvases out of Glimm's HTML canvas surface.
        pageEffect={!shareCard}
        palette={outcomeIsNo ? SUCCESS_GLIMM_NO : positionSuccessPalette}
        brightness={light ? 1 : 0.88}
      >
        <div className="relative h-full w-full">
      <div
        className={`absolute inset-0 ${
          nested
            ? "bg-transparent"
            : light
              ? SHEET_BACKDROP_CLASS
              : ui.backdrop
        } ${open ? "opacity-100" : "opacity-0"}`}
        style={{
          transition: skipSheetMotion ? "none" : useMarketSheetMotion && open
            ? `opacity ${SHEET_BACKDROP_ENTER_SECONDS}s ease-out`
            : `opacity ${SHEET_EXIT_MS}ms ${SHEET_EXIT_CSS_EASE}`,
        }}
        onClick={step === "deposit" ? undefined : closeSheet}
        aria-hidden
      />
      <motion.div
        ref={sheetRef}
        initial={useMarketSheetMotion ? { y: "100%" } : false}
        animate={useMarketSheetMotion ? { y: open ? drawerOffset : "100%" } : undefined}
        transition={{
          y: isDragging || skipSheetMotion
            ? SHEET_INSTANT_TRANSITION
            : open
              ? SHEET_ENTER_SPRING
              : SHEET_EXIT_TRANSITION,
        }}
        role="dialog"
        aria-modal="true"
        aria-busy={confirmation !== null}
        aria-label={
          step === "amount"
            ? "Trade amount"
            : step === "confirm"
              ? "Confirm trade"
              : step === "deposit" ? "Deposit" : step === "share" ? "Share prediction" : "Trade placed"
        }
        className={`absolute inset-x-0 bottom-0 flex flex-col overflow-hidden ${appFont} ${
          light
            ? "bg-white text-black shadow-[0_-12px_40px_rgba(0,0,0,0.12)]"
            : `${ui.sheet} shadow-[0_-12px_40px_rgba(0,0,0,0.45)]`
        }`}
        style={{
          height: sheetHeight ?? (light
            ? "80vh"
            : success
              ? "100%"
              : step === "amount"
                ? "auto"
                : "88%"),
          maxHeight: sheetHeight ?? (light ? "80vh" : success ? undefined : "92%"),
          borderTopLeftRadius: light || !success ? "1.75rem" : 0,
          borderTopRightRadius: light || !success ? "1.75rem" : 0,
          backgroundColor: success
            ? light
              ? "#F3F3F5"
              : "#0a0a0b"
            : undefined,
          transform: useMarketSheetMotion
            ? undefined
            : open ? `translateY(${drawerOffset}px)` : "translateY(100%)",
          transition: isDragging
            ? "none"
            : `${useMarketSheetMotion ? "" : `transform ${SHEET_EXIT_MS}ms ${SHEET_EXIT_CSS_EASE}, `}height 0.55s ${SHEET_EXIT_CSS_EASE}, max-height 0.55s ${SHEET_EXIT_CSS_EASE}, border-radius 0.55s ${SHEET_EXIT_CSS_EASE}, background-color 0.6s ease`,
          touchAction: "pan-y",
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out"
          style={{
            opacity: success ? 1 : 0,
            background: light
              ? `radial-gradient(140% 66% at 50% 100%, rgba(${glowCss}, 0.28) 0%, rgba(${glowCss}, 0.12) 42%, rgba(${glowCss}, 0) 80%)`
              : `radial-gradient(140% 66% at 50% 100%, rgba(${glowCss}, 0.72) 0%, rgba(${glowCss}, 0.3) 42%, rgba(${glowCss}, 0) 80%)`,
          }}
        />
        <div
          className={`relative shrink-0 touch-none flex-col px-5 pb-1 pt-2 transition-opacity duration-200 ${
            step === "share" ? "hidden" : "flex"
          } ${
            success && !light ? "pointer-events-none opacity-0" : ""
          }`}
        >
          <span
            aria-hidden
            className={`mx-auto mb-2 h-1 w-10 rounded-full ${
              light ? "bg-black/15" : "bg-white/30"
            }`}
          />
        </div>

        <div
          aria-hidden={confirmation ? true : undefined}
          className={`relative flex min-h-0 flex-col ${
            light || step !== "amount" ? "flex-1" : ""
          } ${confirmation ? "invisible pointer-events-none" : ""}`}
        >
          <SheetPager
            step={step}
            direction={stepDir}
            fill={light || step !== "amount"}
          >
            {step === "deposit" && onDepositComplete && (
              <DepositModal
                embedded
                theme={theme}
                {...(useMarketSheetMotion ? WORM_DEPOSIT_OPTIONS : undefined)}
                balance={depositBalance ?? 0}
                wallet=""
                predictionAmount={depositAndPredict ? amount : undefined}
                onPaymentStart={light && depositAndPredict ? (button) => {
                  setConfirmation({ origin: getSheetButtonLoaderOrigin(sheetRef.current, button), phase: "deposit" });
                } : undefined}
                onClose={() => goTo("amount", -1)}
                onComplete={(depositedAmount) => {
                  onDepositComplete(depositedAmount);
                  if (depositAndPredict) submitTrade(depositedAmount);
                }}
              />
            )}
            {step === "amount" && (
              <div
                className={`flex flex-col px-5 pb-[max(20px,env(safe-area-inset-bottom,0px))] ${
                  light ? "h-full min-h-0" : ""
                }`}
              >
                <div className="flex shrink-0 flex-col items-center pt-1 text-center">
                  {!soccerMatch && (outcomeImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={outcomeImage}
                      alt=""
                      className={`h-14 w-14 ${
                        team?.logo
                          ? "object-contain"
                          : light
                            ? "rounded-[14px] object-cover"
                            : "rounded-full object-cover"
                      }`}
                    />
                  ) : (
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-full text-[20px] font-semibold ${
                        light
                          ? "bg-black/[0.06] text-black/40"
                          : "bg-white/10 text-white/50"
                      }`}
                    >
                      {outcomeTitle.slice(0, 1).toUpperCase()}
                    </div>
                  ))}
                  <h2
                    className={`mt-2.5 max-w-[280px] text-[16px] font-semibold leading-[1.25] line-clamp-2 ${ink}`}
                  >
                    {outcomeTitle}
                  </h2>
                  <div className="mt-3 flex justify-center overflow-visible pb-1">
                    {selectedTeamCrest ?? (initialStickerStyle ? (
                      <button
                        type="button"
                        aria-label={`${displayedOutcome} sticker: ${outcomeStickerStyleName(displayedOutcome, stickerStyle)}. Switch to ${outcomeStickerStyleName(displayedOutcome, nextStickerStyle)}.`}
                        title="Change sticker style"
                        onClick={() => {
                          hapticTap();
                          setStickerStyle(nextStickerStyle);
                        }}
                        className="grid min-h-11 min-w-24 touch-manipulation place-items-center rounded-xl px-3 transition-transform duration-150 ease-out active:scale-95"
                      >
                        <OutcomeSticker label={displayedOutcome} tone={outcomeStickerTone} tilt={outcomeStickerTilt} stickerStyle={stickerStyle} />
                      </button>
                    ) : (
                      <OutcomeSticker label={displayedOutcome} tone={outcomeStickerTone} tilt={outcomeStickerTilt} renderIn3D={false} />
                    ))}
                  </div>
                </div>

                <div className="min-h-0 flex-1" aria-hidden />
                <motion.div animate={amountFeedback} className="flex shrink-0 flex-col items-center py-1">
                  <p
                    className={`inline-flex items-baseline justify-center ${light ? drawerDollarStyles.amount : "text-[56px]"} font-semibold leading-none tracking-tight ${needsDeposit && amount === 0 ? muted : ink} ${appFont}`}
                    aria-live="polite"
                  >
                    {light ? <DrawerDollarSign /> : "$"}
                    <TextMorph
                      as="span"
                      numbers
                      duration={220}
                      ease={{ stiffness: 480, damping: 36 }}
                    >
                      {amount.toLocaleString("en-US", {
                        maximumFractionDigits: 0,
                      })}
                    </TextMorph>
                  </p>
                  <div className="mt-2 grid place-items-center">
                    {!amountValid && depositBalance !== undefined && (
                      <AmountSheetBalance amount={depositBalance} tone={theme} className="col-start-1 row-start-1" />
                    )}
                    <p
                      className={`col-start-1 row-start-1 text-[20px] font-medium transition-opacity duration-200 ${muted} ${
                        amountValid ? "opacity-100" : "opacity-0"
                      } ${!amountValid && depositBalance !== undefined ? "invisible" : ""}`}
                      aria-hidden={!amountValid}
                    >
                      to win{" "}
                      <TextMorph
                        as="span"
                        numbers
                        duration={240}
                        className={`font-semibold ${appFont}`}
                        style={{ color: light ? MARKET_COLORS.gain.text : "#00D54B" }}
                      >
                        {formatUsdCents(toWin)}
                      </TextMorph>
                    </p>
                  </div>
                </motion.div>
                <div className="min-h-0 flex-1" aria-hidden />

                <div className="flex shrink-0 flex-col gap-2">
                  <fieldset disabled={inputCap === 0} className="flex min-w-0 flex-col gap-2 disabled:opacity-40">
                    <div className="grid shrink-0 grid-cols-4 gap-2">
                      {QUICK_AMOUNTS.map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => {
                            hapticTap();
                            setAmountDigits(String(Math.min(value, inputCap)));
                            if (value > inputCap) shakeAmount();
                          }}
                          className={`h-10 rounded-full text-[13px] font-semibold transition-colors ${
                            light
                              ? "bg-black/[0.05] text-black hover:bg-black/[0.08]"
                              : "bg-white/[0.08] text-white hover:bg-white/[0.12]"
                          }`}
                        >
                          ${value}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          hapticTap();
                          setAmountDigits(String(amountCap));
                        }}
                        className={`h-10 rounded-full text-[13px] font-semibold transition-colors ${
                          light
                            ? "bg-black/[0.05] text-black hover:bg-black/[0.08]"
                            : "bg-white/[0.08] text-white hover:bg-white/[0.12]"
                        }`}
                      >
                        MAX
                      </button>
                    </div>

                    <AmountKeypad
                      onKey={pressKey}
                      tone={light ? "light" : "dark"}
                    />
                  </fieldset>

                  <button
                    ref={confirmButtonRef}
                    data-custom-click-sound={useMarketSheetMotion && amountValid ? "" : undefined}
                    type="button"
                    disabled={!canContinue}
                    onClick={advanceFromAmount}
                    className={`flex h-[52px] w-full shrink-0 items-center justify-center rounded-[18px] text-[16px] font-semibold transition-[transform,colors] duration-150 ease-out active:scale-[0.94] disabled:active:scale-100 ${
                      light
                        ? "bg-black text-white hover:bg-black/90 disabled:bg-black/[0.06] disabled:text-black/30"
                        : "bg-white text-black hover:bg-white/90 disabled:bg-white/[0.08] disabled:text-white/40"
                    }`}
                  >
                    {needsDeposit ? (depositAndPredict ? "Add money & predict" : depositButtonLabel) : amountValid
                      ? light
                        ? "Confirm"
                        : "Continue"
                      : "Enter amount"}
                  </button>
                </div>
              </div>
            )}

            {step === "confirm" && (
              <div className="flex h-full min-h-0 flex-col">
                <div
                  data-sheet-scroll
                  className="relative min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden overscroll-contain px-5 pb-4"
                >
                  <button
                    type="button"
                    aria-label="Back"
                    onClick={() => goTo("amount", -1)}
                    className={`absolute left-3 top-0 z-10 flex h-9 w-9 items-center justify-center rounded-full ${
                      light
                        ? "text-black/55 hover:bg-black/[0.05] hover:text-black"
                        : "text-white/70 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <BackIcon className="h-4 w-4" />
                  </button>
                  <div className="flex min-h-full flex-col justify-end gap-5 pt-10">
                    <div className="flex flex-1 flex-col items-center justify-center text-center">
                      <ToWinHero value={toWin} tone={light ? "light" : "dark"} />
                      <p className={`mt-1 text-[14px] ${muted}`}>
                        Invested {formatUsdPrecise(amount)}
                      </p>
                    </div>

                    <div className="flex flex-col gap-3">
                      {tradeSummary()}

                      {!light ? (
                        <TakeComposer
                          open={takeOpen}
                          text={takeMessage}
                          gifUrl={takeGif}
                          onOpen={() => setTakeOpen(true)}
                          onClose={() => setTakeOpen(false)}
                          onTextChange={setTakeMessage}
                          onGifChange={setTakeGif}
                          onExited={() => {
                            setTakeMessage("");
                            setTakeGif(null);
                          }}
                        />
                      ) : null}
                    </div>
                  </div>
                </div>
                <div
                  className={`shrink-0 border-t px-5 pb-5 pt-3 ${border}`}
                >
                  <SlideToConfirm
                    label="Slide to Confirm"
                    onConfirm={() => submitTrade()}
                    tone={light ? "light" : "dark"}
                  />
                </div>
              </div>
            )}

            {step === "success" && completed && (
              <PositionSuccess
                light={light}
                title={depositAndPredict ? "You predicted" : "You predicted!"}
                cost={formatUsdCents(completed.trade.amountUsd)}
                detailLabel="Chance"
                detail={`${Math.round(completed.trade.price * 100)}%`}
                payout={formatUsdCents(completed.position.shares)}
                onClose={() => {
                  if (!sharingRef.current) closeSheet();
                }}
                onShare={sharePrediction}
                shareNote={useMarketSheetMotion ? undefined : "Share and earn 30% of trading fees"}
                scrollRef={sheetScrollRef}
              >
                  {!soccerMatch && outcomeImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={outcomeImage}
                      alt=""
                      className={`h-14 w-14 ${
                        team?.logo
                          ? "object-contain"
                          : light
                            ? "rounded-[14px] object-cover"
                            : "rounded-full object-cover"
                      }`}
                    />
                  )}
                  <p
                    className={`mt-2.5 max-w-[280px] text-[16px] font-semibold leading-[1.25] line-clamp-2 ${ink}`}
                  >
                    {outcomeTitle}
                  </p>
                  <div className="mt-3 flex justify-center overflow-visible pb-1">
                    {selectedTeamCrest ?? <OutcomeSticker
                      label={displayedOutcome}
                      tone={outcomeStickerTone}
                      tilt={outcomeStickerTilt}
                      stickerStyle={stickerStyle}
                      renderIn3D={Boolean(initialStickerStyle)}
                      size="lg"
                    />}
                  </div>

                  {completed.trade.userCaption?.trim() ||
                  completed.trade.userGifUrl ? (
                    <div className="mt-4 w-full text-left">
                      {completed.trade.userCaption?.trim() ? (
                        <p
                          className={`text-[15px] leading-snug ${ink}`}
                        >
                          {completed.trade.userCaption.trim()}
                        </p>
                      ) : null}
                      {completed.trade.userGifUrl ? (
                        <div
                          className={
                            completed.trade.userCaption?.trim()
                              ? "mt-2"
                              : undefined
                          }
                        >
                          <GifThumb
                            url={completed.trade.userGifUrl}
                            className="max-h-[140px]"
                          />
                        </div>
                      ) : null}
                    </div>
                  ) : null}
              </PositionSuccess>
            )}
            {step === "share" && shareCard && (
              <ShareCardEditor
                card={shareCard}
                embedded
                backLabel="Back to prediction"
                onAddToStories={shareEditor?.onAddToStories}
                onClose={closeShare}
              />
            )}
          </SheetPager>
        </div>
        {confirmation && (
          <SheetButtonLoader
            origin={confirmation.origin}
            label={confirmation.phase === "deposit" ? "Depositing" : "Confirming prediction"}
          />
        )}
      </motion.div>
      <style>{`
        @keyframes trade-win-pop {
          0% { opacity: 0; transform: scale(0.82); }
          70% { opacity: 1; transform: scale(1.04); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes trade-sparkle {
          0% { opacity: 0; transform: scale(0.2) rotate(-20deg); }
          35% { opacity: 1; transform: scale(1.15) rotate(8deg); }
          100% { opacity: 0.35; transform: scale(0.85) rotate(0deg); }
        }
      `}</style>
        </div>
      </GlimmScope>
    </div>
  );
}
