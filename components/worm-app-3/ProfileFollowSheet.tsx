"use client";

import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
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

export function ProfileListSheet({ open, title, onClose, children, fadeOnScroll = false }: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  fadeOnScroll?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();
  const exitTransition = reducedMotion ? SHEET_INSTANT_TRANSITION : SHEET_EXIT_TRANSITION;
  const titleId = useId();
  const scrollTop = useMotionValue(0);
  const fadeOpacity = useTransform(scrollTop, [0, 24], [0, 1]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (open && dialog && !dialog.open) {
      scrollTop.set(0);
      dialog.showModal();
      closeButtonRef.current?.focus({ preventScroll: true });
    }
  }, [open, scrollTop]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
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
            className="absolute inset-x-0 bottom-0 flex h-[80%] flex-col overflow-hidden rounded-t-[28px] bg-white shadow-[0_-12px_40px_rgba(0,0,0,0.12)]"
          >
            <header className="relative z-10 shrink-0 px-5 pb-5 pt-2 text-center">
              <div aria-hidden="true" className="mx-auto h-1 w-10 rounded-full bg-black/15" />
              <h2 id={titleId} className="mt-4 text-[17px] font-semibold">{title}</h2>
              <button
                ref={closeButtonRef}
                type="button"
                aria-label={`Close ${title.toLowerCase()}`}
                onClick={onClose}
                className="absolute right-5 top-5 grid size-10 place-items-center rounded-full bg-black/[0.06] transition-transform active:scale-95"
              >
                <CloseIcon />
              </button>
              {fadeOnScroll && (
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-full h-6 bg-gradient-to-b from-white to-transparent"
                  style={{ opacity: fadeOpacity }}
                />
              )}
            </header>
            <div
              onScroll={fadeOnScroll ? (event) => scrollTop.set(event.currentTarget.scrollTop) : undefined}
              className={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(20px,env(safe-area-inset-bottom))] ${fadeOnScroll ? "scroll-pt-6" : ""}`}
            >
              {children}
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </dialog>
  );
}
