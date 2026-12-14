"use client";

import { useEffect, useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import Image from "next/image";
import CloseIcon from "./CloseIcon";
import {
  SHEET_BACKDROP_CLASS,
  SHEET_BACKDROP_ENTER_SECONDS,
  SHEET_ENTER_SPRING,
  SHEET_EXIT_TRANSITION,
  SHEET_INSTANT_TRANSITION,
} from "./sheetMotion";

export type FollowListKind = "followers" | "following";
export type FollowListPerson = { name: string; avatar: string; avatarSrc?: string | null };

export default function ProfileFollowSheet({
  kind,
  people,
  onClose,
  onOpenProfile,
  followingEmptyText = "You’re not following anyone yet.",
}: {
  kind: FollowListKind | null;
  people: readonly FollowListPerson[];
  onClose: () => void;
  onOpenProfile?: (name: string) => void;
  followingEmptyText?: string;
}) {
  const Row = onOpenProfile ? "button" : "div";

  return (
    <ProfileListSheet open={kind !== null} title={kind === "following" ? "Following" : "Followers"} onClose={onClose}>
      {people.length ? (
        <ul className="divide-y divide-black/[0.06]">
          {people.map(({ avatar, avatarSrc, name }) => (
            <li key={name}>
              <Row
                type={onOpenProfile ? "button" : undefined}
                aria-haspopup={onOpenProfile ? "dialog" : undefined}
                onClick={onOpenProfile ? () => onOpenProfile(name) : undefined}
                className="flex w-full items-center gap-3 py-3 text-left"
              >
                {avatarSrc === null ? (
                  <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-black/[0.06] text-sm font-semibold">{name[0]}</span>
                ) : (
                  <Image src={avatarSrc ?? `/worm-app-3/stories/${avatar}.webp`} alt="" width={44} height={44} className="size-11 rounded-full object-cover" />
                )}
                <span className="min-w-0 truncate text-sm font-semibold">{name.toLowerCase()}</span>
              </Row>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid h-full place-items-center text-center text-sm text-black/50">
          {kind === "following" ? followingEmptyText : "No followers yet."}
        </div>
      )}
    </ProfileListSheet>
  );
}

export function ProfileListSheet({ open, title, headerDetails, onClose, onClosed, children, fadeOnScroll = false, swipeToDismiss = false, fitContent = false, hideTitle = false, hideTitleAndClose = false }: {
  open: boolean;
  title: string;
  headerDetails?: ReactNode;
  onClose: () => void;
  onClosed?: () => void;
  children: ReactNode;
  fadeOnScroll?: boolean;
  swipeToDismiss?: boolean;
  fitContent?: boolean;
  hideTitle?: boolean;
  hideTitleAndClose?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();
  const exitTransition = reducedMotion ? SHEET_INSTANT_TRANSITION : SHEET_EXIT_TRANSITION;
  const titleId = useId();
  const scrollTop = useMotionValue(0);
  const dragOffset = useMotionValue(0);
  const fadeOpacity = useTransform(scrollTop, [0, 24], [0, 1]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (open) dragOffset.jump(0);
    if (open && dialog && !dialog.open) {
      scrollTop.set(0);
      dialog.showModal();
      closeButtonRef.current?.focus({ preventScroll: true });
    }
  }, [open, scrollTop, dragOffset]);

  useEffect(() => {
    const panel = panelRef.current;
    const scroller = scrollerRef.current;
    if (!open || !swipeToDismiss || !panel || !scroller) return;

    let start: { x: number; y: number; time: number } | null = null;
    let dragging = false;

    function resetDrag() {
      start = null;
      if (!dragging) return;
      dragging = false;
      if (reducedMotion) dragOffset.jump(0);
      else animate(dragOffset, 0, SHEET_ENTER_SPRING);
    }

    const onTouchStart = (event: TouchEvent) => {
      resetDrag();
      const target = event.target;
      if (event.touches.length !== 1 || !(target instanceof Node) || closeButtonRef.current?.contains(target)) return;
      if (target instanceof Element && target.closest('input[type="range"], [data-sheet-no-drag]')) return;
      if (scroller.contains(target) && scroller.scrollTop > 1) return;
      const touch = event.touches[0];
      start = { x: touch.clientX, y: touch.clientY, time: event.timeStamp };
    };

    function onTouchMove(event: TouchEvent) {
      if (!start) return;
      if (event.touches.length !== 1 || !event.cancelable) {
        resetDrag();
        return;
      }
      const touch = event.touches[0];
      const dx = Math.abs(touch.clientX - start.x);
      const dy = touch.clientY - start.y;
      if (!dragging) {
        if (dy < -4 || (dx > 4 && dx >= dy)) {
          start = null;
          return;
        }
        if (dy <= 4) return;
        dragging = true;
        dragOffset.stop();
      }
      // Take over the downward pull before the browser latches onto scrolling.
      event.preventDefault();
      dragOffset.set(Math.max(0, dy));
    }

    function onTouchEnd(event: TouchEvent) {
      if (dragging && start) {
        const distance = dragOffset.get();
        const elapsed = Math.max(1, event.timeStamp - start.time);
        if (distance > 52 || (distance > 14 && distance / elapsed > 0.36)) {
          onClose();
          return;
        }
      }
      resetDrag();
    }

    panel.addEventListener("touchstart", onTouchStart, { passive: true });
    panel.addEventListener("touchmove", onTouchMove, { passive: false });
    panel.addEventListener("touchend", onTouchEnd);
    panel.addEventListener("touchcancel", resetDrag);
    return () => {
      panel.removeEventListener("touchstart", onTouchStart);
      panel.removeEventListener("touchmove", onTouchMove);
      panel.removeEventListener("touchend", onTouchEnd);
      panel.removeEventListener("touchcancel", resetDrag);
    };
  }, [open, swipeToDismiss, dragOffset, reducedMotion, onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={hideTitle ? title : undefined}
      aria-labelledby={hideTitle ? undefined : titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="worm-app-3-device fixed inset-0 m-auto h-full max-h-none w-full max-w-none overflow-clip border-0 bg-transparent p-0 text-black backdrop:bg-transparent"
    >
      <AnimatePresence onExitComplete={() => {
        const dialog = dialogRef.current;
        if (open || !dialog?.open) return;
        dialog.close();
        onClosed?.();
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
            initial={reducedMotion ? false : { transform: "translate3d(0, 100%, 0)" }}
            animate={{ transform: "translate3d(0, 0%, 0)" }}
            exit={{ transform: "translate3d(0, 100%, 0)", transition: exitTransition }}
            transition={reducedMotion ? SHEET_INSTANT_TRANSITION : SHEET_ENTER_SPRING}
            className={`absolute inset-x-0 bottom-0 flex flex-col ${fitContent ? "mx-auto max-h-[92%] max-w-[430px]" : "h-[80%]"}`}
          >
            <motion.div ref={panelRef} style={{ y: dragOffset }} className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-t-[28px] bg-white shadow-[0_-12px_40px_rgba(0,0,0,0.12)]">
              <header className={`relative z-10 shrink-0 px-5 pb-5 pt-2 text-center ${swipeToDismiss ? "touch-none" : ""}`}>
                <div aria-hidden="true" className="mx-auto h-1 w-10 rounded-full bg-black/15" />
                {!hideTitle && <h2 id={titleId} className={hideTitleAndClose ? "sr-only" : "mt-4 text-[17px] font-semibold"}>{title}</h2>}
                {headerDetails}
                {!hideTitleAndClose && (
                  <button
                    ref={closeButtonRef}
                    type="button"
                    aria-label={`Close ${title.toLowerCase()}`}
                    onClick={onClose}
                    className="absolute right-5 top-5 grid size-10 place-items-center rounded-full bg-black/[0.06] transition-transform active:scale-95"
                  >
                    <CloseIcon />
                  </button>
                )}
                {fadeOnScroll && (
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-full h-6 bg-gradient-to-b from-white to-transparent"
                    style={{ opacity: fadeOpacity }}
                  />
                )}
              </header>
              <div
                ref={scrollerRef}
                onScroll={fadeOnScroll ? (event) => scrollTop.set(event.currentTarget.scrollTop) : undefined}
                className={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(20px,env(safe-area-inset-bottom))] ${fadeOnScroll ? "scroll-pt-6" : ""}`}
              >
                {children}
              </div>
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>
    </dialog>
  );
}
