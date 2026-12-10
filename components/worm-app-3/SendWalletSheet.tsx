"use client";

import { useCallback, useId, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SuccessReceipt } from "@/components/playground/projects/api/SuccessReceipt";
import { AmountSheetBalance } from "@/components/playground/projects/api/ui";
import { DrawerDollarAmount } from "./DrawerDollarSign";
import drawerDollarStyles from "./DrawerDollarSign.module.css";
import { MARKET_COLORS } from "./marketColors";
import { ProfileListSheet } from "./ProfileFollowSheet";
import { SHEET_EXIT_EASE } from "./sheetMotion";

type SendWallet = (cents: number, recipient: string) => boolean;

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const fieldClass = "w-full rounded-[16px] bg-black/[0.05] px-4 py-3 text-base placeholder:text-black/40";
const primaryClass = "flex h-[52px] w-full items-center justify-center rounded-[18px] bg-black px-4 text-base font-semibold text-white transition-transform motion-safe:active:scale-95 disabled:bg-black/[0.06] disabled:text-black/35 disabled:active:scale-100";

function centsFromInput(input: string) {
  if (!/^(?:\d+(?:[.,]\d{0,2})?|[.,]\d{1,2})$/.test(input)) return 0;
  return Math.round(Number(input.replace(",", ".")) * 100);
}

function SendWalletForm({ balanceCents, onClose, onSend }: {
  balanceCents: number;
  onClose: () => void;
  onSend: SendWallet;
}) {
  const [step, setStep] = useState<"entry" | "review" | "sent">("entry");
  const [wallet, setWallet] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const sent = useRef(false);
  const errorId = useId();
  const reducedMotion = useReducedMotion();
  const recipient = wallet.trim();
  const validWallet = /^0x[\da-f]{40}$/i.test(recipient) && !/^0x0{40}$/i.test(recipient);
  const cents = centsFromInput(amount.trim());
  const validAmount = Number.isSafeInteger(cents) && cents > 0 && cents <= balanceCents;
  const focusStep = useCallback((element: HTMLDivElement | null) => {
    if (step !== "entry") element?.focus({ preventScroll: true });
  }, [step]);

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validWallet) {
      setError("Enter a valid wallet address starting with 0x.");
      return;
    }
    if (!validAmount) {
      setError("Enter an amount within your available balance, with up to two decimal places.");
      return;
    }
    setError("");
    setStep("review");
  }

  function confirm() {
    if (sent.current || !validWallet) return;
    if (!onSend(cents, recipient)) {
      setError("Your available balance has changed. Check the amount and try again.");
      setStep("entry");
      return;
    }
    sent.current = true;
    setStep("sent");
  }

  return (
    <AnimatePresence initial={false} mode="wait">
      <motion.div
        key={step}
        ref={focusStep}
        tabIndex={step === "entry" ? undefined : -1}
        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, pointerEvents: "none" }}
        transition={{ duration: reducedMotion ? 0 : 0.18, ease: SHEET_EXIT_EASE }}
        className="mx-auto w-full max-w-sm pb-2 pt-2"
      >
        {step === "entry" ? (
          <form onSubmit={review} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-sm font-semibold">Recipient wallet</span>
              <input
                value={wallet}
                onChange={(event) => { setWallet(event.target.value); setError(""); }}
                placeholder="0x…"
                autoCapitalize="none"
                autoComplete="off"
                spellCheck={false}
                aria-describedby={error ? errorId : undefined}
                className={`${fieldClass} font-mono`}
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-sm font-semibold">Amount</span>
              <input
                value={amount}
                onChange={(event) => { setAmount(event.target.value); setError(""); }}
                inputMode="decimal"
                placeholder="0.00"
                aria-describedby={error ? errorId : undefined}
                className={`${fieldClass} tabular-nums`}
              />
            </label>
            <AmountSheetBalance amount={balanceCents / 100} />
            {error && <p id={errorId} role="alert" className="text-sm" style={{ color: MARKET_COLORS.loss.text }}>{error}</p>}
            <button type="submit" disabled={balanceCents <= 0 || !recipient || !amount.trim()} className={primaryClass}>Review transfer</button>
          </form>
        ) : step === "review" ? (
          <div className="space-y-4">
            <div className="rounded-[20px] bg-black/[0.05] p-4">
              <p className="text-sm font-medium text-black/55">Demo transfer</p>
              <p className={`${drawerDollarStyles.amount} mt-1 break-words font-semibold leading-none tracking-tight tabular-nums`}><DrawerDollarAmount value={dollars.format(cents / 100)} /></p>
              <p className="mt-4 text-sm font-medium text-black/55">Recipient wallet</p>
              <p className="mt-1 break-all font-mono text-sm leading-snug">{recipient}</p>
            </div>
            <button type="button" onClick={confirm} className={primaryClass}>Confirm send</button>
            <button type="button" onClick={() => { if (!sent.current) setStep("entry"); }} className="h-11 w-full rounded-[18px] text-sm font-semibold">Edit transfer</button>
          </div>
        ) : (
          <div className="text-center">
            <div className="pb-6 pt-2">
              <p className={`${drawerDollarStyles.amount} break-words font-semibold leading-none tracking-tight tabular-nums`}><DrawerDollarAmount value={dollars.format(cents / 100)} /></p>
              <p role="status" className="mt-1 text-sm text-black/55">Demo transfer complete</p>
            </div>
            <SuccessReceipt
              rows={[{ label: "Recipient wallet", value: <span className="font-mono">{recipient}</span> }]}
              onAction={onClose}
              action="Done"
            />
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

export default function SendWalletSheet({ open, balanceCents, onClose, onSend }: {
  open: boolean;
  balanceCents: number;
  onClose: () => void;
  onSend: SendWallet;
}) {
  return (
    <ProfileListSheet open={open} title="Send" onClose={onClose}>
      <SendWalletForm balanceCents={balanceCents} onClose={onClose} onSend={onSend} />
    </ProfileListSheet>
  );
}
