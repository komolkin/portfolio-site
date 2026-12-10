"use client";

import {
  AnimatePresence,
  motion,
  useDragControls,
  useReducedMotion,
  type PanInfo,
} from "framer-motion";
import Image from "next/image";
import { GlimmScope, type GlimmScopeHandle } from "glimm/react";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { TextMorph } from "torph/react";
import { allo } from "@/lib/fonts";
import { hapticSuccess, hapticTap } from "@/lib/haptics";
import { DrawerDollarSign } from "./DrawerDollarSign";
import drawerDollarStyles from "./DrawerDollarSign.module.css";
import { playTradeConfirm, playTradeSuccess } from "./tradeSounds";
import { MARKET_COLORS } from "./marketColors";
import {
  SHEET_BACKDROP_CLASS,
  SHEET_BACKDROP_ENTER_SECONDS,
  SHEET_ENTER_SPRING,
  SHEET_EXIT_TRANSITION,
  SHEET_INSTANT_TRANSITION,
} from "./sheetMotion";
import PositionSuccess, { positionSuccessPalette, positionSuccessSweep } from "@/components/playground/projects/api/PositionSuccess";
import SheetButtonLoader, { CONFIRM_LOADER_MS, getSheetButtonLoaderOrigin } from "@/components/playground/projects/api/SheetButtonLoader";
import DepositModal, { WORM_DEPOSIT_METHODS } from "@/components/playground/projects/api/DepositModal";
import {
  AmountKeypad,
  AmountSheetHeader,
  SheetPager,
  applyAmountKey,
} from "@/components/playground/projects/api/ui";

export type ComboSheetPick = {
  id: string;
  label: string;
  logo?: string;
  mark?: string;
  groupId: string;
  subtitle?: string;
  percent?: number;
};

const MIN_PICKS = 2;
const MAX_SLOTS = 8;
const COMBO_EDGE = 0.35;
const STAKE_CAP = 100;
const QUICK_AMOUNTS = [5, 25, 100] as const;
const DISMISS_OFFSET_PX = 100;
const DISMISS_VELOCITY = 650;
/** Match MarketCard Yes/No — primary full-width CTA */
const PRIMARY_BTN =
  "flex h-[52px] w-full items-center justify-center rounded-[18px] text-[16px] font-semibold transition-transform duration-150 ease-out active:scale-[0.94]";
const SECONDARY_BTN =
  "flex h-[52px] w-full items-center justify-center rounded-[18px] text-[16px] font-semibold text-black/40 transition-transform duration-150 ease-out active:scale-[0.94]";

export function comboMultiplier(percents: number[]) {
  if (!percents.length) return 0;
  return percents.reduce((product, percent) => {
    const price = Math.max(0.01, Math.min(0.99, percent / 100));
    const decimal = 1 / price;
    return product * (1 + (decimal - 1) * COMBO_EDGE);
  }, 1);
}

function formatUsd(value: number) {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export function ComboPickEmblem({
  logo,
  mark,
  label,
  size = 32,
  className = "",
}: {
  logo?: string;
  mark?: string;
  label: string;
  size?: number;
  className?: string;
}) {
  if (logo) {
    return (
      <Image
        src={logo}
        alt=""
        width={size}
        height={size}
        className={`shrink-0 rounded-[8px] object-cover ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-[8px] bg-black/[0.06] font-semibold text-black/70 ${className}`}
      style={{ width: size, height: size, fontSize: Math.max(8, size * 0.38) }}
      aria-hidden
    >
      {mark ?? label.slice(0, 2).toUpperCase()}
    </span>
  );
}

type Step = "build" | "amount" | "deposit" | "success";

type ComboReceipt = { picks: ComboSheetPick[]; stake: number; payout: number; multiplier: number };

export function ComboSheet({
  open,
  picks,
  balance,
  sheetHeight,
  onRequestSignIn,
  onPlace,
  onOpenChange,
  onRemove,
  onClear,
}: {
  open: boolean;
  picks: ComboSheetPick[];
  balance: number;
  sheetHeight: string;
  onRequestSignIn?: (resume: () => void) => void;
  onPlace: (picks: ComboSheetPick[], stake: number, payout: number, depositAmount: number) => boolean;
  onOpenChange: (open: boolean) => void;
  onRemove: (id: string) => void;
  onClear: (opts?: { silent?: boolean }) => void;
}) {
  const [step, setStep] = useState<Step>("build");
  const [amountDigits, setAmountDigits] = useState("");
  const [receipt, setReceipt] = useState<ComboReceipt | null>(null);
  const [depositDraft, setDepositDraft] = useState<ComboReceipt | null>(null);
  const [confirmation, setConfirmation] = useState<{
    origin: ReturnType<typeof getSheetButtonLoaderOrigin>;
    phase: "deposit" | "prediction";
  } | null>(null);
  const [placementError, setPlacementError] = useState("");
  const confirmTimer = useRef<number | null>(null);
  const successSweepRef = useRef<GlimmScopeHandle>(null);
  const activeSweepRef = useRef<ReturnType<GlimmScopeHandle["play"]> | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const confirmButtonRef = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);
  const [buildHeight, setBuildHeight] = useState<number>();
  const handleRef = useRef<HTMLDivElement>(null);
  const buildContentRef = useRef<HTMLDivElement>(null);
  const dragControls = useDragControls();
  const reducedMotion = useReducedMotion();
  const exitTransition = reducedMotion ? SHEET_INSTANT_TRANSITION : SHEET_EXIT_TRANSITION;
  const building = step === "build";

  useLayoutEffect(() => {
    const content = buildContentRef.current;
    const handle = handleRef.current;
    if (!open || !building || !content || !handle) return;

    const measure = () => setBuildHeight(content.offsetHeight + handle.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    observer.observe(handle);
    return () => observer.disconnect();
  }, [open, building]);

  const multiplier = useMemo(
    () => comboMultiplier(picks.map((pick) => pick.percent ?? 50)),
    [picks],
  );
  const stakeCap = Math.max(0, Math.min(STAKE_CAP, Math.floor(balance)));
  const depositing = step === "deposit";
  const success = step === "success";
  const stake = Number(amountDigits);
  const needsDeposit = stakeCap === 0 || stake > stakeCap;
  const payout = stake * multiplier;
  const canStake = picks.length >= MIN_PICKS;
  const canSubmit = canStake && stake >= 1 && stake <= STAKE_CAP;
  const stakeValid = canSubmit && !needsDeposit;
  const heading =
    picks.length >= 2 ? `${picks.length}-pick bundle` : "Build bundle";

  const pressKey = (key: string) => {
    setAmountDigits((prev) => applyAmountKey(prev, key, STAKE_CAP));
  };
  const pressKeyRef = useRef(pressKey);
  pressKeyRef.current = pressKey;
  const stepRef = useRef(step);
  stepRef.current = step;
  const closeCombo = () => {
    if (depositing || confirmTimer.current !== null) return;
    if (success) onClear({ silent: true });
    onOpenChange(false);
  };
  const closeComboRef = useRef(closeCombo);
  closeComboRef.current = closeCombo;

  const confirmCombo = (pending: ComboReceipt, depositAmount: number) => {
    if (confirmTimer.current !== null) return;
    const origin = depositAmount > 0 ? null : getSheetButtonLoaderOrigin(sheetRef.current, confirmButtonRef.current);
    playTradeConfirm();

    const complete = () => {
      confirmTimer.current = null;
      setConfirmation(null);
      setDepositDraft(null);
      if (!onPlace(pending.picks, pending.stake, pending.payout, depositAmount)) {
        setPlacementError("Couldn’t place the bundle. Check your balance and try again.");
        setStep("amount");
        return;
      }
      stepRef.current = "success";
      setReceipt(pending);
      setStep("success");
      hapticSuccess();
      playTradeSuccess();
    };

    if (!origin && depositAmount === 0) {
      complete();
      return;
    }
    setConfirmation((current) => ({ origin: current?.origin ?? origin, phase: "prediction" }));
    confirmTimer.current = window.setTimeout(() => {
      const stage = stageRef.current;
      if (reducedMotion || !successSweepRef.current || !stage) {
        complete();
        return;
      }
      activeSweepRef.current = successSweepRef.current.play({
        at: [stage.clientWidth / 2, stage.clientHeight - 20],
        change: complete,
      });
    }, CONFIRM_LOADER_MS);
  };

  const submitCombo = () => {
    if (stepRef.current !== "amount" || !canSubmit || confirmTimer.current !== null) return;
    const pending: ComboReceipt = { picks: [...picks], stake, payout, multiplier };
    const continuePrediction = () => {
      if (stepRef.current !== "amount" || confirmTimer.current !== null) return;
      setPlacementError("");
      if (needsDeposit) {
        setDepositDraft(pending);
        setStep("deposit");
      } else {
        confirmCombo(pending, 0);
      }
    };
    if (onRequestSignIn) onRequestSignIn(continuePrediction);
    else continuePrediction();
  };
  const submitComboRef = useRef(submitCombo);
  submitComboRef.current = submitCombo;

  useEffect(() => {
    if (!open) {
      setConfirmation(null);
      setDepositDraft(null);
      setPlacementError("");
      setReceipt(null);
      setStep("build");
      setAmountDigits("");
      setCopied(false);
    }
    return () => {
      activeSweepRef.current?.cancel();
      activeSweepRef.current = null;
      if (confirmTimer.current !== null) {
        window.clearTimeout(confirmTimer.current);
        confirmTimer.current = null;
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open || depositing) return;
    const onKey = (event: KeyboardEvent) => {
      if (confirmTimer.current !== null || document.activeElement?.closest("dialog[open]")) return;
      if (event.key === "Escape") {
        closeComboRef.current();
        return;
      }
      if (stepRef.current !== "amount") return;
      if (/^\d$/.test(event.key)) {
        event.preventDefault();
        pressKeyRef.current(event.key);
      } else if (event.key === "Backspace") {
        event.preventDefault();
        pressKeyRef.current("back");
      } else if (event.key === "Enter" && !(event.target instanceof Element && event.target.closest("button"))) {
        event.preventDefault();
        submitComboRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, depositing]);

  const share = async () => {
    if (!receipt) return;
    const title = `${receipt.picks.length}-pick bundle`;
    const text = [
      title,
      ...receipt.picks.map(
        (pick) =>
          `${pick.subtitle ? `${pick.subtitle} / ` : ""}${pick.label}`,
      ),
      `${formatUsd(receipt.stake)} to win ${formatUsd(receipt.payout)}`,
    ].join("\n");
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title, text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* ignore */
    }
  };

  const scrollRef = useRef<HTMLDivElement>(null);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (
      info.offset.y > DISMISS_OFFSET_PX ||
      info.velocity.y > DISMISS_VELOCITY
    ) {
      closeCombo();
    }
  };

  const startSheetDrag = (event: ReactPointerEvent) => {
    if (depositing || confirmTimer.current !== null) return;
    const target = event.target as HTMLElement;
    if (target.closest("button, input, textarea, a, [data-no-sheet-drag]")) {
      return;
    }
    const scroller = scrollRef.current;
    if (scroller && scroller.scrollTop > 0) return;
    dragControls.start(event);
  };

  return (
    <AnimatePresence>
      {open ? (
        <div
          ref={stageRef}
          className={`absolute inset-0 z-50 text-black ${allo.className}`}
        >
          <GlimmScope ref={successSweepRef} {...positionSuccessSweep} palette={positionSuccessPalette} brightness={1}>
          <div className="relative flex h-full w-full items-end justify-center">
          <motion.button
            type="button"
            aria-label="Close bundle"
            className={`absolute inset-0 ${SHEET_BACKDROP_CLASS}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: exitTransition }}
            transition={{ duration: reducedMotion ? 0 : SHEET_BACKDROP_ENTER_SECONDS, ease: "easeOut" }}
            onClick={closeCombo}
            disabled={depositing || confirmation !== null}
          />
          <motion.div
            ref={sheetRef}
            role="dialog"
            aria-modal
            aria-busy={confirmation !== null}
            aria-label={depositing && !confirmation ? "Deposit" : success ? "Bundle placed" : "Bundle"}
            initial={reducedMotion ? false : { y: "100%" }}
            animate={{ y: 0, height: building ? buildHeight ?? "auto" : sheetHeight }}
            exit={{ y: "100%", transition: exitTransition }}
            transition={{
              y: reducedMotion ? SHEET_INSTANT_TRANSITION : SHEET_ENTER_SPRING,
              height: reducedMotion ? { duration: 0 } : { duration: 0.36, ease: [0.22, 1, 0.36, 1] },
            }}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.42 }}
            dragMomentum={false}
            onDragEnd={onDragEnd}
            onPointerDown={startSheetDrag}
            style={{ maxHeight: sheetHeight }}
            className={`relative z-[1] flex w-full max-w-[430px] flex-col overflow-hidden rounded-t-[28px] text-black shadow-[0_-12px_40px_rgba(0,0,0,0.12)] transition-colors duration-[600ms] ${success ? "bg-[#F3F3F5]" : "bg-white"}`}
          >
            <div
              aria-hidden
              style={{ background: `radial-gradient(140% 66% at 50% 100%, rgba(${MARKET_COLORS.gain.rgb.join(", ")}, 0.28) 0%, rgba(${MARKET_COLORS.gain.rgb.join(", ")}, 0.12) 42%, transparent 80%)` }}
              className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out ${success ? "opacity-100" : "opacity-0"}`}
            />
            <div ref={handleRef} className="flex shrink-0 touch-none justify-center pb-2 pt-2.5" aria-hidden>
              <span className="h-1 w-10 rounded-full bg-black/15" />
            </div>

            <SheetPager step={depositing ? "deposit" : "combo"} direction={depositing ? 1 : -1} fill>
            {depositing && depositDraft ? (
              <div aria-hidden={Boolean(confirmation) || undefined} className={`h-full ${confirmation ? "invisible pointer-events-none" : ""}`}>
                <DepositModal
                  embedded
                  theme="light"
                  paymentMethods={WORM_DEPOSIT_METHODS}
                  wallet=""
                  balance={balance}
                  predictionAmount={depositDraft.stake}
                  onPaymentStart={(button) => {
                    setConfirmation({ origin: getSheetButtonLoaderOrigin(sheetRef.current, button), phase: "deposit" });
                  }}
                  backLabel="Back to bundle amount"
                  onClose={() => {
                    if (confirmTimer.current !== null) return;
                    setDepositDraft(null);
                    setStep("amount");
                  }}
                  onComplete={(amount) => {
                    if (amount === depositDraft.stake) confirmCombo(depositDraft, amount);
                  }}
                />
              </div>
            ) : (
            <div
              ref={success ? undefined : scrollRef}
              aria-hidden={Boolean(confirmation) || undefined}
              className={`h-full ${success ? "" : "overflow-y-auto overscroll-contain"} ${building || success ? "" : "px-5 pb-[max(20px,env(safe-area-inset-bottom))]"} ${confirmation ? "invisible pointer-events-none" : ""}`}
            >
              {success && receipt && (
                <PositionSuccess
                  title="You predicted"
                  cost={receipt.stake.toLocaleString("en-US", { style: "currency", currency: "USD" })}
                  detailLabel="Multiplier"
                  detail={`${receipt.multiplier.toFixed(2)}x`}
                  payout={receipt.payout.toLocaleString("en-US", { style: "currency", currency: "USD" })}
                  onClose={closeCombo}
                  onShare={() => void share()}
                  shareLabel={copied ? "Copied" : "Share"}
                  scrollRef={scrollRef}
                >
                  <div className="flex justify-center">
                    {receipt.picks.map((pick, index) => (
                      <ComboPickEmblem key={pick.id} logo={pick.logo} mark={pick.mark} label={pick.label} size={36} className={index === 0 ? "" : "-ml-2"} />
                    ))}
                  </div>
                  <p className="mt-2.5 text-[16px] font-semibold leading-[1.25]">{receipt.picks.length}-pick bundle</p>
                </PositionSuccess>
              )}

              {step === "amount" ? (
                <div className="flex min-h-full flex-col gap-3">
                  <AmountSheetHeader
                    title={heading}
                    back={{ label: "Back to picks", onClick: () => setStep("build") }}
                  />
                  <div className="flex justify-center">
                    <span className="flex max-w-full">
                      {picks.map((pick, index) => (
                        <ComboPickEmblem
                          key={pick.id}
                          logo={pick.logo}
                          mark={pick.mark}
                          label={pick.label}
                          size={32}
                          className={index === 0 ? "" : "-ml-2"}
                        />
                      ))}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col items-center justify-center py-2">
                    <p className="text-[15px] font-semibold text-black/55">Stake</p>
                    <p
                      className={`${drawerDollarStyles.amount} mt-1 inline-flex items-baseline justify-center font-semibold leading-none tracking-tight tabular-nums text-black`}
                      aria-live="polite"
                    >
                      <DrawerDollarSign />
                      <TextMorph
                        as="span"
                        numbers
                        duration={220}
                        ease={{ stiffness: 480, damping: 36 }}
                      >
                        {formatUsd(stake).slice(1)}
                      </TextMorph>
                    </p>
                    <div className="mt-2 grid place-items-center text-black/55">
                      {!stakeValid && (
                        <p className="col-start-1 row-start-1 text-[13px] font-medium tabular-nums">
                          Balance: {formatUsd(balance)}
                        </p>
                      )}
                      <p
                        className={`col-start-1 row-start-1 text-[20px] font-medium transition-opacity duration-200 ${
                          stakeValid ? "opacity-100" : "invisible opacity-0"
                        }`}
                        aria-hidden={!stakeValid}
                      >
                        to win{" "}
                        <TextMorph
                          as="span"
                          numbers
                          duration={240}
                          className="font-semibold tabular-nums"
                          style={{ color: MARKET_COLORS.gain.text }}
                        >
                          {formatUsd(payout)}
                        </TextMorph>
                      </p>
                    </div>
                  </div>
                  <div className="mt-auto flex flex-col gap-2" data-no-sheet-drag>
                    <div className="grid shrink-0 grid-cols-4 gap-2">
                      {QUICK_AMOUNTS.map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => {
                            hapticTap();
                            setAmountDigits(String(value));
                          }}
                          className="h-10 rounded-full bg-black/[0.05] text-[13px] font-semibold text-black transition-colors hover:bg-black/[0.08]"
                        >
                          ${value}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          hapticTap();
                          setAmountDigits(String(stakeCap));
                        }}
                        className="h-10 rounded-full bg-black/[0.05] text-[13px] font-semibold text-black transition-colors hover:enabled:bg-black/[0.08] disabled:text-black/30"
                      >
                        Max
                      </button>
                    </div>
                    <AmountKeypad
                      onKey={(key) => {
                        hapticTap();
                        pressKey(key);
                      }}
                      tone="light"
                    />
                    {placementError && <p role="alert" className="text-center text-sm text-black/65">{placementError}</p>}
                    <button
                      ref={confirmButtonRef}
                      type="button"
                      disabled={!canSubmit}
                      onClick={submitCombo}
                      data-custom-click-sound={needsDeposit ? undefined : true}
                      className={`${PRIMARY_BTN} disabled:active:scale-100 ${
                        canSubmit
                          ? "bg-black text-white"
                          : "bg-black/[0.06] text-black/30"
                      }`}
                    >
                      {canSubmit ? needsDeposit ? "Add money & predict" : "Confirm" : "Enter amount"}
                    </button>
                  </div>
                </div>
              ) : null}

              {building ? (
                <div ref={buildContentRef} className="px-5 pb-[max(20px,env(safe-area-inset-bottom))]">
                  <AmountSheetHeader title={heading} trailing={
                    <div className="flex shrink-0 items-center gap-1.5" aria-hidden>
                      {Array.from({ length: MAX_SLOTS }, (_, index) => (
                        <span
                          key={index}
                          className={`w-[3px] rounded-full transition-[height,background-color] duration-300 ease-out ${
                            index < picks.length
                              ? "h-[9px] bg-black"
                              : "h-1 bg-black/15"
                          }`}
                        />
                      ))}
                    </div>
                  } />

                  <div className="mb-2 mt-4">
                    {picks.length === 0 ? (
                      <p className="py-8 text-center text-sm font-semibold text-black/40">
                        Pick 2 or more markets
                      </p>
                    ) : (
                      picks.map((pick, index) => (
                        <div
                          key={pick.id}
                          className="relative flex items-center gap-2 rounded-lg py-1.5"
                        >
                          <div className="relative z-10 w-8 shrink-0 self-stretch">
                            {index > 0 ? (
                              <span
                                aria-hidden
                                className="absolute left-1/2 top-0 h-[calc(50%-16px)] w-px -translate-x-1/2 border-l border-dashed border-black/15"
                              />
                            ) : null}
                            {index < picks.length - 1 ? (
                              <span
                                aria-hidden
                                className="absolute bottom-0 left-1/2 top-[calc(50%+16px)] w-px -translate-x-1/2 border-l border-dashed border-black/15"
                              />
                            ) : null}
                            <div className="relative z-10 flex h-full items-center justify-center">
                              <ComboPickEmblem
                                logo={pick.logo}
                                mark={pick.mark}
                                label={pick.label}
                                size={32}
                              />
                            </div>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold leading-tight text-black">
                              {pick.subtitle ?? "Pick"}
                            </p>
                            <p className="truncate text-xs text-black/55">
                              {pick.label}
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label={`Remove ${pick.label}`}
                            data-custom-click-sound
                            onClick={() => {
                              hapticTap();
                              onRemove(pick.id);
                            }}
                            className="grid size-6 shrink-0 place-items-center rounded-full bg-black/[0.06] text-black/55"
                          >
                            <svg
                              viewBox="0 0 12 12"
                              className="size-3"
                              fill="none"
                              aria-hidden
                            >
                              <path
                                d="M3 3l6 6M9 3 3 9"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                              />
                            </svg>
                          </button>
                        </div>
                      ))
                    )}

                    {picks.length >= MIN_PICKS ? (
                      <div className="mt-1 border-t border-dashed border-black/10 py-3.5">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold text-black/40">
                            Multiplier
                          </p>
                          <p
                            className="text-[36px] font-semibold leading-none tabular-nums"
                            style={{ color: MARKET_COLORS.gain.display }}
                          >
                            {multiplier.toFixed(2)}x
                          </p>
                        </div>
                      </div>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!canStake) return;
                      hapticTap();
                      setStep("amount");
                    }}
                    className={`${PRIMARY_BTN} ${
                      canStake
                        ? "bg-black text-white"
                        : "bg-black/[0.06] text-black/40"
                    }`}
                  >
                    {picks.length === 1
                      ? "Pick 1 more market"
                      : "Choose amount"}
                  </button>
                  {picks.length > 0 ? (
                    <button
                      type="button"
                      data-custom-click-sound
                      onClick={() => {
                        hapticTap();
                        onClear();
                        onOpenChange(false);
                      }}
                      className={`mt-1 ${SECONDARY_BTN}`}
                    >
                      Reset
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
            )}
            </SheetPager>
            {confirmation && (
              <SheetButtonLoader
                origin={confirmation.origin}
                label={confirmation.phase === "deposit" ? "Depositing" : "Placing prediction"}
              />
            )}
          </motion.div>
          </div>
          </GlimmScope>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
