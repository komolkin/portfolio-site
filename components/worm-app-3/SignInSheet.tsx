"use client";

import { AnimatePresence, motion, useDragControls, useReducedMotion } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  SHEET_BACKDROP_CLASS,
  SHEET_BACKDROP_ENTER_SECONDS,
  SHEET_ENTER_SPRING,
  SHEET_EXIT_TRANSITION,
  SHEET_INSTANT_TRANSITION,
} from "./sheetMotion";

const SWIPE_EXCLUDED = "button:not([data-sign-in-handle]), input, textarea, a";

function canStartSwipe(target: EventTarget | null, panel: HTMLElement) {
  return target instanceof Element && !target.closest(SWIPE_EXCLUDED) &&
    (panel.scrollTop <= 1 || Boolean(target.closest("[data-sign-in-handle]")));
}

export default function SignInSheet({
  open,
  onClose,
  onAppleSignIn,
}: {
  open: boolean;
  onClose: () => void;
  onAppleSignIn: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const didDrag = useRef(false);
  const dragControls = useDragControls();
  const reducedMotion = useReducedMotion();
  const exitTransition = reducedMotion ? SHEET_INSTANT_TRANSITION : SHEET_EXIT_TRANSITION;
  const [identifier, setIdentifier] = useState("");
  const [signInStatus, setSignInStatus] = useState("");
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (open && dialog && !dialog.open) dialog.showModal();
  }, [open]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel) return;
    let start: { x: number; y: number } | null = null;
    let draggingDown = false;

    const onTouchStart = (event: TouchEvent) => {
      start = null;
      draggingDown = false;
      if (event.touches.length !== 1 || !canStartSwipe(event.target, panel)) return;
      const { clientX, clientY } = event.touches[0];
      start = { x: clientX, y: clientY };
    };

    function onTouchMove(event: TouchEvent) {
      if (!start || event.touches.length !== 1 || !event.cancelable) return;
      const { clientX, clientY } = event.touches[0];
      const dx = Math.abs(clientX - start.x);
      const dy = clientY - start.y;
      if (!draggingDown) {
        if (dy < -4 || (dx > 4 && dx >= dy)) {
          start = null;
          return;
        }
        draggingDown = dy > 4;
      }
      if (draggingDown) event.preventDefault();
    }

    panel.addEventListener("touchstart", onTouchStart, { passive: true });
    panel.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => {
      panel.removeEventListener("touchstart", onTouchStart);
      panel.removeEventListener("touchmove", onTouchMove);
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={() => setSignInStatus("")}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      aria-labelledby="worm-sign-in-title"
      className="worm-app-3-device fixed inset-0 m-auto max-h-none max-w-none overflow-hidden border-0 bg-transparent p-0 text-[#121214] backdrop:bg-transparent"
    >
      <AnimatePresence onExitComplete={() => {
        if (!open) dialogRef.current?.close();
      }}>
        {open && (
          <motion.button
            key="backdrop"
            type="button"
            aria-label="Close sign-in sheet"
            tabIndex={-1}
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
            ref={panelRef}
            initial={reducedMotion ? false : { y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%", transition: exitTransition }}
            transition={reducedMotion ? SHEET_INSTANT_TRANSITION : SHEET_ENTER_SPRING}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragDirectionLock
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.7 }}
            dragMomentum={false}
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0) return;
              didDrag.current = false;
              if (canStartSwipe(event.target, event.currentTarget)) dragControls.start(event);
            }}
            onDragStart={() => { didDrag.current = true; }}
            onDragEnd={(event, { offset, velocity }) => {
              if (event.type === "pointercancel" || event.type === "touchcancel") return;
              if (offset.y > Math.abs(offset.x) && (offset.y > 72 || (offset.y > 14 && velocity.y > 550))) onClose();
            }}
            onClickCapture={(event) => {
              if (!didDrag.current || event.detail === 0) return;
              event.preventDefault();
              event.stopPropagation();
            }}
            className="absolute inset-x-0 bottom-0 max-h-full overflow-y-auto overscroll-y-contain rounded-t-[38px] bg-white px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2.5"
          >
            <button
              type="button"
              data-sign-in-handle
              aria-label="Dismiss sign-in sheet"
              className="mx-auto mb-3 grid h-6 w-14 touch-none place-items-center rounded-full"
              onClick={onClose}
            >
              <span aria-hidden className="h-[5px] w-9 rounded-full bg-black/[0.13]" />
            </button>
            <h2 id="worm-sign-in-title" className="mb-6 text-center text-[28px] font-semibold leading-tight tracking-tight">
              Welcome back
            </h2>
            <div className="grid gap-2.5">
              <button
                type="button"
                className="flex h-14 items-center justify-center gap-3 rounded-[18px] bg-[#121214] text-[18px] font-semibold text-white transition-transform active:scale-[0.97]"
                onClick={onAppleSignIn}
              >
                <svg aria-hidden viewBox="0 0 24 24" className="size-[18px]" fill="currentColor">
                  <path d="M17.1 12.3c0-2 1.7-3 1.8-3.1-1-1.5-2.6-1.7-3.2-1.7-1.4-.2-2.6.8-3.3.8-.6 0-1.7-.8-2.8-.8-1.5 0-2.9.9-3.7 2.2-1.6 2.7-.4 6.7 1.1 8.9.7 1 1.6 2.2 2.7 2.1 1.1 0 1.5-.7 2.9-.7 1.3 0 1.7.7 2.9.7 1.2 0 1.9-1.1 2.6-2.1.8-1.2 1.2-2.3 1.2-2.4-.1 0-2.2-.8-2.2-3.9ZM14.8 6.1c.6-.8 1.1-1.8 1-2.9-.9.1-2 .6-2.6 1.4-.6.6-1.1 1.7-1 2.7 1 .1 2-.5 2.6-1.2Z" />
                </svg>
                Continue with Apple
              </button>
              <button
                type="button"
                className="flex h-14 items-center justify-center gap-3 rounded-[18px] bg-[#f0f0f1] text-[18px] font-semibold transition-transform active:scale-[0.97]"
                onClick={() => setSignInStatus("Google sign-in is unavailable in this preview.")}
              >
                <svg aria-hidden viewBox="0 0 24 24" className="size-[18px]">
                  <path fill="#4285F4" d="M22 12.2c0-.7-.1-1.4-.2-2.1H12v4h5.6a4.8 4.8 0 0 1-2.1 3.1v2.6h3.4c2-1.8 3.1-4.4 3.1-7.6Z" />
                  <path fill="#34A853" d="M12 22c2.8 0 5.2-.9 6.9-2.2l-3.4-2.6a6 6 0 0 1-9-3.1H3v2.7a10 10 0 0 0 9 5.2Z" />
                  <path fill="#FBBC05" d="M6.5 14.1a6 6 0 0 1 0-4.2V7.2H3a10 10 0 0 0 0 9.6l3.5-2.7Z" />
                  <path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3 7.2l3.5 2.7A6 6 0 0 1 12 6Z" />
                </svg>
                Continue with Google
              </button>
            </div>
            <div className="my-4 flex items-center gap-3 text-[18px] text-[#9b9ba1] before:h-px before:flex-1 before:bg-black/10 after:h-px after:flex-1 after:bg-black/10">
              or
            </div>
            <form onSubmit={(event) => {
              event.preventDefault();
              setSignInStatus("Phone and email sign-in are unavailable in this preview.");
            }}>
              <input
                type="text"
                aria-label="Phone number or email"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="Phone number or email"
                required
                value={identifier}
                onChange={(event) => {
                  setIdentifier(event.target.value);
                  setSignInStatus("");
                }}
                className="h-14 w-full rounded-[18px] bg-[#f0f0f1] px-5 text-[18px] placeholder:text-[#9b9ba1]"
              />
              {identifier.trim() && (
                <button type="submit" className="mt-2.5 h-12 w-full rounded-[18px] bg-[#121214] font-semibold text-white">
                  Continue
                </button>
              )}
            </form>
            {signInStatus && <p role="status" className="mt-3 text-center text-sm text-black/65">{signInStatus}</p>}
            <p className="mt-4 text-center text-[11px] leading-[1.45] text-black/40">
              By continuing, you agree to our
              <br />
              <span className="font-semibold text-black">Terms of Service</span>{" "}
              and{" "}
              <span className="font-semibold text-black">Privacy Policy</span>
            </p>
          </motion.section>
        )}
      </AnimatePresence>
    </dialog>
  );
}
