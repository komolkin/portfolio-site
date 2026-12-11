"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import CloseIcon from "./CloseIcon";
import {
  SHEET_BACKDROP_CLASS,
  SHEET_BACKDROP_ENTER_SECONDS,
  SHEET_ENTER_SPRING,
  SHEET_EXIT_TRANSITION,
  SHEET_INSTANT_TRANSITION,
} from "./sheetMotion";

const onboardingCode = "111111";
const codeSlots = Array.from({ length: onboardingCode.length }, (_, index) => index);

export default function OnboardingCodeSheet({ open, onClose, onAccept, onExited }: {
  open: boolean;
  onClose: () => void;
  onAccept: () => void;
  onExited: () => void;
}) {
  const titleId = useId();
  const errorId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState("");
  const [hasError, setHasError] = useState(false);
  const reducedMotion = useReducedMotion();
  const exitTransition = reducedMotion ? SHEET_INSTANT_TRANSITION : SHEET_EXIT_TRANSITION;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (open && dialog && !dialog.open) {
      dialog.showModal();
      if (reducedMotion) inputRef.current?.focus({ preventScroll: true });
    }
  }, [open, reducedMotion]);

  function submitCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!open || code.length !== onboardingCode.length) return;
    if (code === onboardingCode) {
      onAccept();
      return;
    }
    setHasError(true);
    inputRef.current?.focus();
    inputRef.current?.select();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (open) onClose();
      }}
      className="worm-app-3-device fixed inset-0 m-auto max-h-none max-w-none overflow-clip border-0 bg-transparent p-0 text-black backdrop:bg-transparent"
    >
      <AnimatePresence onExitComplete={() => {
        if (open) return;
        dialogRef.current?.close();
        setCode("");
        setHasError(false);
        onExited();
      }}>
        {open && (
          <motion.div
            key="backdrop"
            aria-hidden="true"
            className={`absolute inset-0 ${SHEET_BACKDROP_CLASS}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: exitTransition }}
            transition={{ duration: reducedMotion ? 0 : SHEET_BACKDROP_ENTER_SECONDS, ease: "easeOut" }}
            onClick={onClose}
          />
        )}
        {open && (
          <motion.form
            key="panel"
            onSubmit={submitCode}
            variants={{
              below: { y: "100%" },
              shown: { y: 0, transition: reducedMotion ? SHEET_INSTANT_TRANSITION : SHEET_ENTER_SPRING },
              dismissed: { y: "100%", transition: exitTransition },
            }}
            initial={reducedMotion ? false : "below"}
            animate="shown"
            exit="dismissed"
            onAnimationComplete={(phase) => {
              if (phase === "shown") inputRef.current?.focus({ preventScroll: true });
            }}
            className="absolute inset-x-0 bottom-0 max-h-full overflow-y-auto overscroll-contain rounded-t-[28px] bg-white px-5 pb-[max(28px,env(safe-area-inset-bottom))] pt-2.5"
          >
            <div className="mx-auto max-w-[430px]">
              <div aria-hidden="true" className="mx-auto h-1 w-9 rounded-full bg-black/15" />
              <button
                type="button"
                aria-label="Close code drawer"
                onClick={onClose}
                className="mt-1 grid size-10 place-items-center rounded-full bg-black/[0.06] text-black/70 transition-transform motion-safe:active:scale-95"
              >
                <CloseIcon />
              </button>
              <h2 id={titleId} className="mt-1 text-center text-[26px] font-semibold leading-tight tracking-tight">Enter your code</h2>
              <div className="group relative mt-5">
                <div aria-hidden="true" className="flex items-center gap-1.5 sm:gap-2">
                  {codeSlots.map((index) => (
                    <div key={index} className="contents">
                      {index === 3 && <span className="shrink-0 text-lg font-semibold text-black/15">-</span>}
                      <span className={`grid h-[clamp(44px,15vw,66px)] min-w-0 flex-1 place-items-center rounded-[16px] border-2 border-transparent bg-black/[0.05] text-[clamp(22px,6vw,32px)] font-semibold tabular-nums ${index === Math.min(code.length, codeSlots.length - 1) ? "group-focus-within:border-black group-focus-within:bg-white" : ""}`}>
                        {code[index]}
                      </span>
                    </div>
                  ))}
                </div>
                <input
                  ref={inputRef}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  aria-labelledby={titleId}
                  aria-invalid={hasError}
                  aria-describedby={hasError ? errorId : undefined}
                  value={code}
                  onChange={(event) => {
                    setCode(event.target.value.replace(/\D/g, "").slice(0, codeSlots.length));
                    setHasError(false);
                  }}
                  className="absolute inset-0 size-full text-base opacity-0"
                />
              </div>
              {hasError && <p id={errorId} role="alert" className="mt-2 text-sm text-red-700">That code is incorrect. Try again.</p>}
              <button
                type="submit"
                disabled={code.length !== onboardingCode.length}
                className="mt-6 flex h-[52px] w-full items-center justify-center rounded-[18px] bg-black text-base font-semibold text-white transition-transform motion-safe:active:scale-95 disabled:bg-black/[0.06] disabled:text-black/35 disabled:active:scale-100"
              >
                Continue
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </dialog>
  );
}
