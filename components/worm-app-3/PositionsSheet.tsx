"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import NumberFlow from "@number-flow/react";
import { profitTextColor } from "./marketColors";
import DepositModal, { WORM_DEPOSIT_OPTIONS } from "@/components/playground/projects/api/DepositModal";
import { SheetPager } from "@/components/playground/projects/api/ui";
import { AnimatePresence, motion, useDragControls, useMotionValue, useReducedMotion, useTransform, type PanInfo } from "framer-motion";
import { ComboPickEmblem, type ComboSheetPick } from "./ComboSheet";
import { OutcomeSticker } from "./OutcomeSticker";
import CategoryEmptyArtwork from "./CategoryEmptyArtwork";
import CloseIcon from "./CloseIcon";
import drawerDollarStyles from "./DrawerDollarSign.module.css";
import { cashOutValue, PositionProgress, PositionValueSummary, type PlacedPosition } from "./PositionFooter";
import {
  SHEET_BACKDROP_CLASS,
  SHEET_BACKDROP_ENTER_SECONDS,
  SHEET_ENTER_SPRING,
  SHEET_EXIT_TRANSITION,
  SHEET_INSTANT_TRANSITION,
} from "./sheetMotion";

export type PlacedCombo = {
  id: number;
  picks: ComboSheetPick[];
  stake: number;
  payout: number;
};

export type PositionRow = {
  position: PlacedPosition;
  title: string;
  image: string;
  currentPercent: number;
};

export type ClosedPositionRow = {
  id: number;
  position: PlacedPosition;
  title: string;
  image?: string;
  payout: number;
  at: number;
  partial: boolean;
};

const positionTabs = ["Active", "Past"] as const;
const DISMISS_OFFSET_PX = 52;
const DISMISS_VELOCITY = 360;
const SHEET_DRAG_EXCLUDED = "button:not([data-position-row]), a, input, textarea, select";
const positionPanelClass = "flex min-h-0 w-full shrink-0 snap-start flex-col overflow-y-auto overscroll-y-contain scroll-pt-6 px-5 pb-[max(20px,env(safe-area-inset-bottom))]";
const dollarFormat = { style: "currency", currency: "USD" } as const;
const dollars = new Intl.NumberFormat("en-US", { ...dollarFormat, minimumFractionDigits: 0 });
const signedDollarFormat = {
  ...dollarFormat, signDisplay: "always",
} as const;

function ComboPositionCard({ combo, surface }: { combo: PlacedCombo; surface: "white" | "muted" }) {
  const [expanded, setExpanded] = useState(false);
  const picksListId = useId();
  const preview = combo.picks.slice(0, 3);
  const remaining = combo.picks.length - preview.length;
  const combinedChance = combo.picks.reduce((chance, pick) => chance * ((pick.percent ?? 50) / 100), 100);

  return (
    <div className={`rounded-[18px] transition-transform duration-150 ease-out motion-safe:[&:has(>button:active)]:scale-[0.97] ${surface === "white" ? "bg-white" : "bg-black/[0.04]"}`}>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={picksListId}
        onClick={() => setExpanded((current) => !current)}
        className="grid w-full grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-x-3 rounded-[18px] p-3 text-left transition-colors hover:bg-black/[0.03] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2"
      >
        <span className="row-span-2 grid size-14 grid-cols-2 grid-rows-2 gap-1 rounded-lg bg-black/[0.06] p-1" aria-hidden="true">
          {preview.map((pick) => (
            <span key={pick.id} className="overflow-hidden rounded-md [&>*]:rounded-none">
              <ComboPickEmblem {...pick} size={22} />
            </span>
          ))}
          {remaining > 0 && (
            <span className="grid place-items-center rounded-md bg-black/[0.08] text-[8px] font-semibold leading-none text-black/70">
              +{remaining}
            </span>
          )}
        </span>
        <span className="min-w-0 text-sm font-semibold leading-tight">{combo.picks.length}-pick bundle</span>
        <span className="grid size-7 place-items-center self-start rounded-full bg-black/[0.06] text-black/65">
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className={`size-4 transition-transform duration-300 motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`}
          >
            <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="col-span-2 col-start-2 min-w-0">
          <PositionProgress stake={combo.stake} value={combo.payout} currentPercent={combinedChance} compact />
        </span>
      </button>
      <div
        id={picksListId}
        aria-hidden={!expanded}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
      >
        <div className="min-h-0 overflow-hidden">
          <ul className="mx-3 space-y-2.5 border-t border-black/[0.08] py-3">
            {combo.picks.map((pick) => (
              <li key={pick.id} className="flex items-start gap-2.5">
                <ComboPickEmblem {...pick} size={32} />
                <div className="min-w-0 flex-1">
                  {pick.subtitle && <p className="text-sm font-medium leading-tight">{pick.subtitle}</p>}
                  <p className="mt-0.5 text-xs font-semibold tabular-nums text-black/60">{pick.label}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function OpenPositionList({
  positions,
  combos,
  onOpenPosition,
  surface = "muted",
}: {
  positions: PositionRow[];
  combos: PlacedCombo[];
  onOpenPosition: (marketId: string) => void;
  surface?: "white" | "muted";
}) {
  return (
    <ul className="shrink-0 space-y-2">
      {positions.map(({ position, title, image, currentPercent }) => (
        <li key={position.marketId}>
          <button data-position-row type="button" onClick={() => onOpenPosition(position.marketId)} className={`grid w-full grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-x-3 rounded-[18px] p-3 text-left transition-[transform,background-color] duration-150 ease-out motion-safe:active:scale-[0.97] ${surface === "white" ? "bg-white hover:bg-neutral-50" : "bg-black/[0.04] hover:bg-black/[0.07]"}`}>
            <Image src={image} alt="" width={56} height={56} className="row-span-2 size-14 rounded-lg object-cover" />
            <span className="line-clamp-2 text-sm font-semibold leading-tight">{title}</span>
            <span className="self-start pl-1 pr-1 pt-0.5">
              <OutcomeSticker label={position.outcomeLabel ?? position.outcome} stickerStyle={position.stickerStyle} size="md" />
            </span>
            <span className="col-span-2 col-start-2 min-w-0">
              <PositionValueSummary position={position} currentPercent={currentPercent} compact />
            </span>
          </button>
        </li>
      ))}
      {combos.map((combo) => (
        <li key={combo.id}>
          <ComboPositionCard combo={combo} surface={surface} />
        </li>
      ))}
    </ul>
  );
}

export function getPositionTotals(positions: PositionRow[], combos: PlacedCombo[], realizedProfit: number) {
  let openPositionsValue = 0;
  let unrealizedProfit = 0;
  for (const { position, currentPercent } of positions) {
    const currentValue = cashOutValue(position, currentPercent);
    openPositionsValue += currentValue;
    unrealizedProfit += currentValue - position.stake;
  }
  // Combos have a potential payout but no live cash-out quote.
  openPositionsValue += combos.reduce((total, combo) => total + combo.stake, 0);
  const profit = Math.round((realizedProfit + unrealizedProfit) * 100) / 100;
  return { openPositionsValue, profit };
}

export default function PositionsSheet({
  open, selectForStory = false, isSignedIn, balance, realizedProfit, positions, closedPositions, combos,
  onClose, onOpenPosition, onOpenClosedPosition, onSignIn, onDepositComplete,
}: {
  open: boolean;
  selectForStory?: boolean;
  isSignedIn: boolean;
  balance: number;
  realizedProfit: number;
  positions: PositionRow[];
  closedPositions: ClosedPositionRow[];
  combos: PlacedCombo[];
  onClose: () => void;
  onOpenPosition: (marketId: string) => void;
  onOpenClosedPosition?: (row: ClosedPositionRow) => void;
  onSignIn: () => void;
  onDepositComplete: (amount: number) => void;
}) {
  const showPositionTabs = isSignedIn;
  const [showDeposit, setShowDeposit] = useState(false);
  const [selectedTab, setSelectedTab] = useState(0);
  const tabsId = useId();
  const sheetRef = useRef<HTMLElement>(null);
  const pagerRef = useRef<HTMLDivElement>(null);
  const activePanelRef = useRef<HTMLDivElement>(null);
  const closedPanelRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const dragControls = useDragControls();
  const didDrag = useRef(false);
  const exitTransition = reducedMotion ? SHEET_INSTANT_TRANSITION : SHEET_EXIT_TRANSITION;
  const listScrollTop = useMotionValue(0);
  const topFadeOpacity = useTransform(listScrollTop, [0, 24], [0, 1]);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) {
      listScrollTop.set(0);
      setShowDeposit(false);
      setSelectedTab(0);
      return;
    }
    if (showDeposit) return;
    closeButtonRef.current?.focus({ preventScroll: true });
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open, onClose, listScrollTop, showDeposit]);

  useLayoutEffect(() => {
    if (activePanelRef.current) activePanelRef.current.inert = showPositionTabs && selectedTab !== 0;
    if (closedPanelRef.current) closedPanelRef.current.inert = selectedTab !== 1;
  }, [open, showPositionTabs, selectedTab, showDeposit]);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet || !open || showDeposit) return;
    let start: { x: number; y: number } | null = null;
    let draggingDown = false;

    // At the top of a list, reserve downward pulls for the sheet.
    // Leave horizontal paging and upward scrolling with the browser.
    function onTouchStart(event: TouchEvent) {
      start = null;
      draggingDown = false;
      const target = event.target;
      if (event.touches.length !== 1 || !(target instanceof Element) || target.closest(SHEET_DRAG_EXCLUDED)) return;
      const panel = target.closest("[data-predictions-panel]");
      if (panel && panel.scrollTop > 1) return;
      const touch = event.touches[0];
      start = { x: touch.clientX, y: touch.clientY };
    }

    function onTouchMove(event: TouchEvent) {
      if (!start || event.touches.length !== 1 || !event.cancelable) return;
      const touch = event.touches[0];
      const dx = Math.abs(touch.clientX - start.x);
      const dy = touch.clientY - start.y;
      if (!draggingDown) {
        if ((dx > 4 && dx >= Math.abs(dy)) || dy < -4) {
          start = null;
          return;
        }
        draggingDown = dy > 4 && dy > dx;
      }
      if (draggingDown) event.preventDefault();
    }

    sheet.addEventListener("touchstart", onTouchStart, { passive: true });
    sheet.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => {
      sheet.removeEventListener("touchstart", onTouchStart);
      sheet.removeEventListener("touchmove", onTouchMove);
    };
  }, [open, showDeposit]);

  function startSheetDrag(event: ReactPointerEvent<HTMLElement>) {
    didDrag.current = false;
    const target = event.target;
    if (showDeposit || !event.isPrimary || event.button !== 0 || !(target instanceof Element) || target.closest(SHEET_DRAG_EXCLUDED)) return;
    const panel = target.closest("[data-predictions-panel]");
    if (panel && panel.scrollTop > 1) return;
    dragControls.start(event);
  }

  function finishSheetDrag(event: MouseEvent | TouchEvent | PointerEvent, { offset, velocity }: PanInfo) {
    if (event.type === "pointercancel" || event.type === "touchcancel") return;
    const down = offset.y > Math.abs(offset.x);
    if (down && (offset.y > DISMISS_OFFSET_PX || (offset.y > 14 && velocity.y > DISMISS_VELOCITY))) onClose();
  }

  function scrollToTab(index: number) {
    const pager = pagerRef.current;
    if (!pager) return;
    pager.scrollTo({ left: index * pager.clientWidth, behavior: reducedMotion ? "auto" : "smooth" });
  }

  const { openPositionsValue, profit } = getPositionTotals(positions, combos, realizedProfit);
  const hasPositions = positions.length > 0 || combos.length > 0;
  const needsFunds = isSignedIn && balance <= 0;
  const emptyState = !isSignedIn
    ? { title: "Sign in to see your positions", action: "Sign in", onAction: onSignIn }
    : needsFunds
      ? { title: "Add funds to get started", action: "Deposit", onAction: () => setShowDeposit(true) }
      : { title: "No open positions yet", text: "Your positions will appear here after you place a prediction." };

  return (
    <AnimatePresence>
      {open && (
        <div className="pointer-events-none absolute inset-0 z-50">
          <motion.button
            type="button"
            aria-label={selectForStory ? "Dismiss Add prediction" : "Dismiss predictions"}
            className={`pointer-events-auto absolute inset-0 ${SHEET_BACKDROP_CLASS}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: exitTransition }}
            transition={{ duration: reducedMotion ? 0 : SHEET_BACKDROP_ENTER_SECONDS, ease: "easeOut" }}
            onClick={onClose}
            disabled={showDeposit}
          />
          <motion.section
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-label={showDeposit ? "Deposit" : undefined}
            aria-labelledby={showDeposit ? undefined : "worm-positions-title"}
            className="pointer-events-auto absolute inset-x-0 bottom-0 flex h-[92%] flex-col overflow-hidden rounded-t-[28px] bg-white text-black shadow-[0_-12px_40px_rgba(0,0,0,0.12)]"
            initial={reducedMotion ? false : { y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%", transition: exitTransition }}
            transition={reducedMotion ? SHEET_INSTANT_TRANSITION : SHEET_ENTER_SPRING}
            drag={showDeposit ? false : "y"}
            dragControls={dragControls}
            dragListener={false}
            dragDirectionLock
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.7 }}
            dragMomentum={false}
            onPointerDown={startSheetDrag}
            onDragStart={() => { didDrag.current = true; }}
            onDragEnd={finishSheetDrag}
            onClickCapture={(event) => {
              if (!didDrag.current || event.detail === 0) return;
              event.preventDefault();
              event.stopPropagation();
            }}
          >
            <SheetPager step={showDeposit ? "deposit" : "positions"} direction={showDeposit ? 1 : -1} fill>
              {showDeposit ? (
                <>
                  <div aria-hidden className="mx-auto mb-3 mt-2 h-1 w-10 shrink-0 rounded-full bg-black/15" />
                  <DepositModal
                    embedded
                    theme="light"
                    {...WORM_DEPOSIT_OPTIONS}
                    wallet=""
                    balance={balance}
                    backLabel="Back to predictions"
                    onClose={() => setShowDeposit(false)}
                    onComplete={onDepositComplete}
                  />
                </>
              ) : (
                <>
                  <header className="relative z-10 shrink-0 touch-none px-5 pb-5 pt-2 text-center">
                    <div aria-hidden className="mx-auto h-1 w-10 rounded-full bg-black/15" />
                    <button ref={closeButtonRef} type="button" aria-label={selectForStory ? "Close Add prediction" : "Close predictions"} onClick={onClose} className="absolute right-5 top-5 grid size-10 place-items-center rounded-full bg-black/[0.06] transition-transform active:scale-95">
                      <CloseIcon />
                    </button>
                    <h2 id="worm-positions-title" className="mt-4 text-[17px] font-semibold">{selectForStory ? "Add prediction" : "Predictions"}</h2>
                    {!selectForStory && (
                      <div className="mt-3 flex h-[116px] shrink-0 flex-col items-center justify-center gap-2 text-center [--number-flow-mask-height:0em]">
                        <p className={`${drawerDollarStyles.amount} whitespace-nowrap font-semibold leading-none tracking-tight tabular-nums`}>
                          <span className="sr-only">Open positions value: </span>
                          <NumberFlow value={openPositionsValue} locales="en-US" format={dollarFormat} trend={0} className={drawerDollarStyles.numberFlow} />
                        </p>
                        <p className="whitespace-nowrap text-[15px] font-semibold tabular-nums text-black/55">
                          <NumberFlow
                            value={profit === 0 ? 0 : profit}
                            locales="en-US"
                            format={signedDollarFormat}
                            trend={0}
                            className="transition-colors motion-reduce:transition-none"
                            style={{ color: profitTextColor(profit) }}
                          /> 24h
                        </p>
                      </div>
                    )}
                    {showPositionTabs && (
                      <div role="tablist" aria-label="Position status" className="isolate my-2 flex items-center justify-center gap-1">
                        {positionTabs.map((label, index) => (
                          <button
                            key={label}
                            id={`${tabsId}-tab-${index}`}
                            type="button"
                            role="tab"
                            aria-selected={selectedTab === index}
                            aria-controls={`${tabsId}-panel-${index}`}
                            tabIndex={selectedTab === index ? 0 : -1}
                            onClick={() => scrollToTab(index)}
                            onKeyDown={(event) => {
                              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                              event.preventDefault();
                              const nextTab = 1 - index;
                              document.getElementById(`${tabsId}-tab-${nextTab}`)?.focus({ preventScroll: true });
                              scrollToTab(nextTab);
                            }}
                            className={`relative rounded-[12px] px-3 py-2 text-base font-semibold transition-colors motion-reduce:transition-none ${selectedTab === index ? "text-black" : "text-black/55"}`}
                          >
                            {selectedTab === index && (
                              <motion.span
                                aria-hidden
                                layoutId={`${tabsId}-indicator`}
                                className="pointer-events-none absolute inset-0 -z-10 rounded-[12px] bg-black/[0.08]"
                                transition={reducedMotion ? SHEET_INSTANT_TRANSITION : { type: "spring", stiffness: 420, damping: 35 }}
                              />
                            )}
                            {label}
                          </button>
                        ))}
                      </div>
                    )}
                    <motion.div
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 top-full h-6 bg-gradient-to-b from-white to-transparent"
                      style={{ opacity: topFadeOpacity }}
                    />
                  </header>
                  <div
                    ref={pagerRef}
                    onScroll={(event) => {
                      const pager = event.currentTarget;
                      if (!showPositionTabs || !pager.clientWidth) return;
                      const nextTab = pager.scrollLeft >= pager.clientWidth / 2 ? 1 : 0;
                      const panel = nextTab === 0 ? activePanelRef.current : closedPanelRef.current;
                      listScrollTop.set(panel?.scrollTop ?? 0);
                      setSelectedTab(nextTab);
                    }}
                    className={`flex min-h-0 flex-1 ${showPositionTabs ? "snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : "overflow-hidden"}`}
                  >
                    <div
                      ref={activePanelRef}
                      data-predictions-panel
                      id={`${tabsId}-panel-0`}
                      role={showPositionTabs ? "tabpanel" : undefined}
                      aria-labelledby={showPositionTabs ? `${tabsId}-tab-0` : undefined}
                      tabIndex={showPositionTabs && selectedTab === 0 ? 0 : undefined}
                      onScroll={(event) => {
                        if (selectedTab === 0) listScrollTop.set(event.currentTarget.scrollTop);
                      }}
                      className={`${positionPanelClass} ${hasPositions ? "" : "touch-pan-x"}`}
                    >
                      {hasPositions ? (
                        <OpenPositionList positions={positions} combos={combos} onOpenPosition={onOpenPosition} />
                      ) : (
                        <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
                          {needsFunds && (
                            <Image src="/worm-app-3/categories/cash.png" alt="" width={124} height={100} className="mb-4 h-auto w-[124px] shrink-0" draggable={false} />
                          )}
                          {!needsFunds && <CategoryEmptyArtwork />}
                          <h3 className="text-[18px] font-semibold tracking-tight">{emptyState.title}</h3>
                          {emptyState.action && (
                            <button
                              type="button"
                              aria-haspopup={isSignedIn ? undefined : "dialog"}
                              onClick={emptyState.onAction}
                              className="mt-4 flex h-[52px] w-full max-w-[220px] items-center justify-center rounded-[18px] bg-black text-base font-semibold text-white transition-transform active:scale-[0.94]"
                            >
                              {emptyState.action}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                    {showPositionTabs && (
                      <div
                        ref={closedPanelRef}
                        data-predictions-panel
                        id={`${tabsId}-panel-1`}
                        role="tabpanel"
                        aria-labelledby={`${tabsId}-tab-1`}
                        tabIndex={selectedTab === 1 ? 0 : undefined}
                        onScroll={(event) => {
                          if (selectedTab === 1) listScrollTop.set(event.currentTarget.scrollTop);
                        }}
                        className={`${positionPanelClass} ${closedPositions.length > 0 ? "" : "touch-pan-x"}`}
                      >
                        {closedPositions.length > 0 ? (
                          <ul className="space-y-2">
                            {closedPositions.map((row) => {
                              const { id, position, title, image, payout } = row;
                              return (
                                <li key={id}>
                                  <button
                                    data-position-row
                                    type="button"
                                    onClick={() => {
                                      if (onOpenClosedPosition) onOpenClosedPosition(row);
                                      else onOpenPosition(position.marketId);
                                    }}
                                    className="flex w-full items-center gap-3 rounded-[18px] bg-black/[0.04] p-3 text-left transition-[transform,background-color] duration-150 ease-out hover:bg-black/[0.07] motion-safe:active:scale-[0.97]"
                                  >
                                    {image ? (
                                      <Image src={image} alt="" width={56} height={56} className="size-14 shrink-0 rounded-lg object-cover" />
                                    ) : (
                                      <span aria-hidden className="size-14 shrink-0 rounded-lg bg-black/[0.06]" />
                                    )}
                                    <span className="min-w-0 flex-1">
                                      <span className="line-clamp-2 text-sm font-semibold leading-tight">{title}</span>
                                      <span className="mt-1 block text-xs font-medium tabular-nums text-black/55">
                                        {dollars.format(position.stake)} → {dollars.format(payout)}
                                        <span className="ml-2">Cashed out</span>
                                      </span>
                                    </span>
                                    <OutcomeSticker label={position.outcomeLabel ?? position.outcome} stickerStyle={position.stickerStyle} size="md" />
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        ) : (
                          <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
                            <h3 className="text-[18px] font-semibold tracking-tight">No past predictions yet</h3>
                            <p className="mt-1.5 max-w-[240px] text-sm text-black/55">Predictions show up here once a market ends or you sell.</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </SheetPager>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
}
