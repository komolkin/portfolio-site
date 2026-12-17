"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ProfileListSheet } from "./ProfileFollowSheet";
import { drawPassArtwork, passTitleFont } from "./passArtwork";
import ShareIcon from "./ShareIcon";
import ScratchCover from "./ScratchCover";
import styles from "./InviteSheet.module.css";

const totalPasses = 5;
const availablePasses = totalPasses;
const inviteLines = [
  "See who calls it first.",
  "Trade hot takes.",
  "Settle the debate.",
  "Earn bragging rights.",
];

function InviteHeadline() {
  const [index, setIndex] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % inviteLines.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  return (
    <h2 className="px-1 pt-5 text-center text-[clamp(23px,7cqw,30px)] font-semibold leading-[1.15] tracking-tight">
      Invite your friends.
      <span className="sr-only"> {inviteLines[0]}</span>
      <span aria-hidden="true" className="grid overflow-hidden">
        <AnimatePresence initial={false}>
          <motion.span
            key={index}
            className="col-start-1 row-start-1 flex justify-center gap-[0.21em]"
            initial="below"
            animate="visible"
            exit="above"
            variants={{
              visible: { transition: { delayChildren: 0.14, staggerChildren: 0.075 } },
              above: { transition: { staggerChildren: 0.05 } },
            }}
          >
            {inviteLines[index].split(" ").map((word, position) => (
              <motion.span
                key={position}
                variants={{
                  below: { y: "100%", opacity: 0 },
                  visible: { y: "0%", opacity: 1 },
                  above: { y: "-100%", opacity: 0, transition: { duration: 0.24, ease: "easeIn" } },
                }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              >
                {word}
              </motion.span>
            ))}
          </motion.span>
        </AnimatePresence>
      </span>
    </h2>
  );
}

export default function InviteSheet({ open, username, onClose }: { open: boolean; username: string; onClose: () => void }) {
  return (
    <ProfileListSheet open={open} title="Invite friends" onClose={onClose} swipeToDismiss fitContent hideTitle>
      <InviteHeadline />
      <WormPass username={username} />
    </ProfileListSheet>
  );
}

function CopyIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <rect x="7.5" y="7.5" width="9" height="9" rx="2" />
      <path d="M7.5 12.5h-2a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

const passCode = "K7X-M9R";
const passUrl = `https://app.worm.wtf/in/${passCode}`;
const passMessage = `Skip the waitlist with my Worm Pass. Your code is ${passCode}.`;
const encodedPass = encodeURIComponent(`${passMessage} ${passUrl}`);
const passChannels = [
  {
    label: "Messages",
    href: `sms:?body=${encodedPass}`,
    icon: <path d="M21.5 11.4c0 4.7-4.3 8.3-9.5 8.3a11 11 0 0 1-3.7-.6L3 21l1.5-4.4a7.6 7.6 0 0 1-2-5.2C2.5 6.8 6.8 3 12 3s9.5 3.8 9.5 8.4Z" />,
  },
  {
    label: "WhatsApp",
    href: `https://wa.me/?text=${encodedPass}`,
    icon: (
      <g color="#14ac63">
        <path d="M3.9 17a9.3 9.3 0 1 1 3.4 3.2L2 21.6Z" />
        <path fill="currentColor" stroke="none" d="M8.2 7.2c.3-.3.8-.3 1.2-.3.4 0 .6.2.8.6l.9 2c.2.4.1.7-.2 1l-.8.9c.7 1.4 1.8 2.4 3.3 3l.9-1.1c.2-.3.5-.4.9-.2l2.2 1c.4.2.4.5.3 1-.2 1.2-1.5 2.1-3 1.9-2.9-.5-6.2-3.1-7.3-6-.6-1.6-.2-2.9.8-3.8Z" />
      </g>
    ),
  },
  {
    label: "Telegram",
    href: `https://t.me/share/url?url=${encodeURIComponent(passUrl)}&text=${encodeURIComponent(passMessage)}`,
    icon: <path fill="#239fdf" stroke="none" d="M21.8 4.2 18.5 20c-.2 1-.8 1.3-1.7.8l-5.5-4.1c-.7-.5-.8-1-.1-1.7l6.4-6.2c.3-.3.1-.6-.3-.3l-8.8 5.6c-.7.4-1.3.5-2 .3l-4.3-1.3c-1-.3-1.1-1.1.1-1.6l18-8.1c1-.4 1.7-.2 1.5.8Z" />,
  },
  {
    label: "Email",
    href: `mailto:?subject=Worm%20Pass&body=${encodedPass}`,
    icon: (
      <>
        <rect x="2" y="4.5" width="20" height="15" rx="3" />
        <path d="m3 6 8 6a1.7 1.7 0 0 0 2 0l8-6" />
      </>
    ),
  },
];

const shareAction = "flex min-w-[64px] shrink-0 snap-start flex-col items-center gap-1.5 whitespace-nowrap rounded-xl font-medium motion-safe:transition-transform motion-safe:active:scale-95";
const shareCircle = "grid size-12 place-items-center rounded-full bg-black/[0.045]";

export function InviteButton({ active, onClick }: { active: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-haspopup="dialog" onClick={onClick} className={`${styles.inviteButton} flex h-[42px] items-center gap-1.5 rounded-[15px] pl-3.5 pr-4 text-[15px] font-semibold text-black transition-transform active:scale-95`}>
      {active && <ChromeSurface />}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-5">
        <path d="M13 3.5 3.6 6a2 2 0 0 0-1.4 2.45l2.85 10.6a2 2 0 0 0 2.45 1.4l2.75-.74" />
        <rect x="8.5" y="4.25" width="12" height="16" rx="2.25" transform="rotate(15 14.5 12.25)" />
      </svg>
      Invite
    </button>
  );
}

function ChromeSurface({ username }: { username?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const artwork = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const surface = canvas.current;
    const print = artwork.current;
    if (!surface) return;
    let active = true;
    let renderer: ReturnType<typeof import("./chromePass").renderChromePass>;
    if (print && username !== undefined) {
      drawPassArtwork(print, username);
      const logo = new window.Image();
      const redraw = () => {
        if (!active) return;
        drawPassArtwork(print, username, logo.naturalWidth ? logo : undefined);
        renderer?.refreshArtwork();
      };
      logo.onload = redraw;
      logo.src = "/worm/waitlist-wordmark.png";
      if (!document.fonts.check(passTitleFont)) {
        void document.fonts.load(passTitleFont).then(redraw).catch(() => {
          // Keep the fallback title if the local font fails to load.
        });
      }
    }
    import("./chromePass").then(({ renderChromePass }) => {
      if (active) renderer = renderChromePass(surface, print);
    }).catch((error) => {
      if (active) console.warn("Worm Pass is using the static card.", error);
    });
    return () => {
      active = false;
      renderer?.dispose();
    };
  }, [username]);

  if (username === undefined) return <canvas ref={canvas} aria-hidden="true" />;
  return (
    <div className={styles.cardStage} role="img" aria-label={`Worm Pass from @${username}`} data-sheet-no-drag>
      <canvas ref={canvas} className={styles.cardScene} />
      <canvas ref={artwork} className={styles.cardPrint} width={720} height={720} />
    </div>
  );
}

function WormPass({ username }: { username: string }) {
  const [feedback, setFeedback] = useState("");
  const [revealed, setRevealed] = useState(false);
  const code = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!feedback) return;
    const timeout = window.setTimeout(() => setFeedback(""), 3000);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  async function copyPass(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setFeedback(value === passCode ? "Code copied" : "Pass link copied");
    } catch {
      setRevealed(true);
      if (code.current) window.getSelection()?.selectAllChildren(code.current);
      setFeedback("Select and copy the code above.");
    }
  }

  async function sendPass() {
    if (!navigator.share) return copyPass(passUrl);
    try {
      await navigator.share({ title: "Worm Pass", text: passMessage, url: passUrl });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setFeedback("Choose a sharing option below.");
    }
  }

  return (
    <div className="pt-1 text-center">
      <ChromeSurface username={username} />
      <div className="relative h-[52px]">
        <button
          type="button"
          disabled={!revealed}
          aria-hidden={!revealed}
          onClick={() => void copyPass(passCode)}
          aria-label={`Copy pass code ${passCode}`}
          className="relative flex h-full w-full items-center justify-center rounded-[16px] bg-black/[0.045] transition-colors enabled:hover:bg-black/[0.07]"
        >
          <span ref={code} className="select-all text-[22px] font-semibold tracking-[0.12em]">{passCode}</span>
          <span className="absolute right-4"><CopyIcon /></span>
        </button>
        {!revealed && <ScratchCover onReveal={() => setRevealed(true)} />}
      </div>
      <p role="status" className="mt-2 text-sm leading-5 text-black/55">
        {feedback || `${availablePasses}/${totalPasses} passes available`}
      </p>
      <div
        role="group"
        aria-label="Share Worm Pass"
        data-sheet-no-drag
        className="-mx-5 mt-4 flex snap-x snap-proximity scroll-px-3 justify-between gap-1.5 overflow-x-auto overscroll-x-contain px-3 py-1 text-xs [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <button type="button" onClick={() => void sendPass()} className={shareAction}>
          <span className={shareCircle}>
            <ShareIcon className="size-6" />
          </span>
          Share
        </button>
        {passChannels.map(({ label, href, icon }) => (
          <a
            key={label}
            href={href}
            target={href.startsWith("https:") ? "_blank" : undefined}
            rel="noopener noreferrer"
            className={shareAction}
          >
            <span className={shareCircle}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                {icon}
              </svg>
            </span>
            {label}
          </a>
        ))}
      </div>
    </div>
  );
}
