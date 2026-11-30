"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";
import { isWormAppStandalone } from "@/lib/wormAppHeight";
import CloseIcon from "./CloseIcon";
import ShareIcon from "./ShareIcon";
import {
  SHEET_BACKDROP_CLASS,
  SHEET_BACKDROP_ENTER_SECONDS,
  SHEET_ENTER_SPRING,
  SHEET_EXIT_TRANSITION,
  SHEET_INSTANT_TRANSITION,
} from "./sheetMotion";

const iconTile = "inline-grid size-8 shrink-0 place-items-center rounded-lg bg-black/[0.06] align-middle";
const stepNumber = "grid size-7 shrink-0 place-items-center rounded-full bg-black/[0.06] text-sm font-semibold text-black/60";

export default function AddToHomescreenSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [platform, setPlatform] = useState<"apple" | "android" | "installed">("apple");
  const reducedMotion = useReducedMotion();
  const exitTransition = reducedMotion ? SHEET_INSTANT_TRANSITION : SHEET_EXIT_TRANSITION;
  const android = platform === "android";
  const installed = platform === "installed";

  useLayoutEffect(() => {
    if (!open) return;
    setPlatform(isWormAppStandalone() ? "installed" : /Android/i.test(navigator.userAgent) ? "android" : "apple");
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="worm-homescreen-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="worm-app-3-device fixed inset-0 m-auto max-h-none max-w-none overflow-hidden border-0 bg-transparent p-0 text-black backdrop:bg-transparent"
    >
      <AnimatePresence onExitComplete={() => {
        if (!open) dialogRef.current?.close();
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
          <motion.section
            key="panel"
            initial={reducedMotion ? false : { y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%", transition: exitTransition }}
            transition={reducedMotion ? SHEET_INSTANT_TRANSITION : SHEET_ENTER_SPRING}
            className="absolute inset-x-0 bottom-0 max-h-full overflow-y-auto overscroll-contain rounded-t-[28px] bg-white px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-2 shadow-[0_-12px_40px_rgba(0,0,0,0.12)]"
          >
            <div aria-hidden="true" className="mx-auto h-1 w-10 rounded-full bg-black/15" />
            <header className="mt-3 flex items-center justify-between gap-3">
              <h2 id="worm-homescreen-title" className="text-[24px] font-semibold leading-tight tracking-tight">Add to Home Screen</h2>
              <button
                type="button"
                aria-label="Close Home Screen instructions"
                onClick={onClose}
                className="grid size-10 shrink-0 place-items-center rounded-full bg-black/[0.06] transition-transform motion-safe:active:scale-95"
              >
                <CloseIcon />
              </button>
            </header>
            <p className="text-sm text-black/55">
              {installed ? "Worm is already on your Home Screen." : android ? "Open this page in Chrome on Android." : "Open this page in Safari on your iPhone."}
            </p>
            {!installed && (
              <ol role="list" className="mt-5 space-y-3">
                <li className="flex items-start gap-3">
                  <span aria-hidden="true" className={stepNumber}>1</span>
                  <p className="min-w-0 text-base leading-snug">
                    Tap{" "}
                    <span aria-hidden="true" className={iconTile}>
                      {android ? (
                        <svg viewBox="0 0 20 20" fill="currentColor" className="size-5">
                          <circle cx="10" cy="4" r="1.5" /><circle cx="10" cy="10" r="1.5" /><circle cx="10" cy="16" r="1.5" />
                        </svg>
                      ) : <ShareIcon />}
                    </span>{" "}
                    <strong className="font-semibold">{android ? "More" : "Share"}</strong>
                    {android ? " next to the address bar." : " in the toolbar."}
                  </p>
                </li>
                <li className="flex items-start gap-3">
                  <span aria-hidden="true" className={stepNumber}>2</span>
                  <p className="min-w-0 text-base leading-snug">
                    Tap{" "}
                    <span aria-hidden="true" className={iconTile}>
                      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="size-5">
                        <rect x="3" y="3" width="14" height="14" rx="3" /><path d="M7 10h6m-3-3v6" />
                      </svg>
                    </span>{" "}
                    <strong className="font-semibold">{android ? "Install and create shortcut" : "Add to Home Screen"}</strong>.
                    {android && " Then follow the prompts."}
                  </p>
                </li>
              </ol>
            )}
            <button type="button" onClick={onClose} className="mt-5 flex h-[52px] w-full items-center justify-center rounded-[18px] bg-black/[0.06] text-base font-semibold text-black transition-transform motion-safe:active:scale-95">
              {installed ? "Done" : "Continue in browser"}
            </button>
          </motion.section>
        )}
      </AnimatePresence>
    </dialog>
  );
}
