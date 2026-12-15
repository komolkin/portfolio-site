"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SheetBackIcon, SheetPager } from "@/components/playground/projects/api/ui";
import { ProfileListSheet } from "./ProfileFollowSheet";
import InviteContacts from "./InviteContacts";
import InviteReferrals, { invitedCount, predictionsPerInvite } from "./InviteReferrals";
import { drawPassArtwork, passTitleFont } from "./passArtwork";
import ShareIcon from "./ShareIcon";
import ScratchCover from "./ScratchCover";
import styles from "./InviteSheet.module.css";

const inviteBase = "app.worm.wtf/in";
const invitePath = `${inviteBase}/2G4-GH5`;
const inviteUrl = `https://${invitePath}`;
const inviteText = "Come make a prediction with me on Worm.";
const totalPasses = 5;
const availablePasses = totalPasses;
const copiedMessage = "Invite link copied.";
const viewTitles = { invite: "Invite friends", pass: "Worm Pass", contacts: "Invite Contacts", referrals: "Referrals" };
type InviteView = keyof typeof viewTitles;

export default function InviteSheet({ open, username, onClose }: { open: boolean; username: string; onClose: () => void }) {
  const [screen, setScreen] = useState<InviteView>("invite");
  const backButton = useRef<HTMLButtonElement>(null);
  const passButton = useRef<HTMLButtonElement>(null);
  const contactsButton = useRef<HTMLButtonElement>(null);
  const invitedButton = useRef<HTMLButtonElement>(null);
  const isList = screen === "contacts" || screen === "referrals";
  const view = useRef<HTMLDivElement>(null);
  const previousView = useRef<InviteView>("invite");

  useLayoutEffect(() => {
    if (open && previousView.current !== screen) {
      view.current?.scrollIntoView({ block: "start" });
      const triggers = { contacts: contactsButton, referrals: invitedButton, pass: passButton, invite: backButton };
      const target = screen === "invite" ? triggers[previousView.current] : backButton;
      target.current?.focus({ preventScroll: true });
      if (screen === "invite") target.current?.scrollIntoView({ block: "nearest" });
    }
    previousView.current = screen;
  }, [open, screen]);

  return (
    <ProfileListSheet
      open={open}
      title={viewTitles[screen]}
      onClose={onClose}
      onClosed={() => setScreen("invite")}
      swipeToDismiss
      fitContent
      hideTitle
      headerDetails={(
        <>
          <button
            ref={backButton}
            type="button"
            aria-label="Back to invites"
            disabled={screen === "invite"}
            aria-hidden={screen === "invite"}
            onClick={() => setScreen("invite")}
            className="absolute left-5 top-5 grid size-10 place-items-center rounded-full bg-black/[0.06] active:scale-95 disabled:pointer-events-none disabled:opacity-0 motion-safe:transition"
          >
            <SheetBackIcon className="size-4" />
          </button>
          {(["contacts", "referrals"] as const).map((list) => (
            <h2
              key={list}
              aria-hidden={screen !== list}
              className="pointer-events-none absolute inset-x-16 top-5 flex h-10 items-center justify-center text-[17px] font-semibold aria-[hidden=true]:opacity-0 motion-safe:transition-opacity"
            >
              {viewTitles[list]}
            </h2>
          ))}
        </>
      )}
    >
      <div ref={view} className="-mx-5">
        <SheetPager step={screen} direction={screen === "invite" ? -1 : 1} quick>
          <div className={isList ? "px-5 pt-[42px]" : "px-5"}>
            {screen === "invite" && (
              <InviteOverview passButton={passButton} contactsButton={contactsButton} invitedButton={invitedButton} onNavigate={setScreen} />
            )}
            {screen === "pass" && <WormPass username={username} />}
            {screen === "contacts" && <InviteContacts message={`${inviteText} ${inviteUrl}`} />}
            {screen === "referrals" && <InviteReferrals />}
          </div>
        </SheetPager>
      </div>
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

function InviteOverview({ passButton, contactsButton, invitedButton, onNavigate }: {
  passButton: React.RefObject<HTMLButtonElement>;
  contactsButton: React.RefObject<HTMLButtonElement>;
  invitedButton: React.RefObject<HTMLButtonElement>;
  onNavigate: (screen: InviteView) => void;
}) {
  const linkInput = useRef<HTMLInputElement>(null);
  const copyTimer = useRef<number>();
  const [status, setStatus] = useState("");
  const copied = status === copiedMessage;

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      window.clearTimeout(copyTimer.current);
      setStatus(copiedMessage);
      copyTimer.current = window.setTimeout(() => setStatus(""), 3000);
    } catch {
      window.clearTimeout(copyTimer.current);
      linkInput.current?.focus();
      linkInput.current?.select();
      setStatus("Link selected. Copy it to share.");
    }
  }

  return (
    <>
      <div className="px-1 pb-3 pt-5 text-center">
        <h2 className="text-balance text-[clamp(23px,7cqw,30px)] font-semibold leading-[1.15] tracking-tight">
          Invite a friend, you both get <span className="whitespace-nowrap">{predictionsPerInvite} predictions</span>
        </h2>
      </div>

      <div className="mt-4 space-y-3">
        <div role="group" aria-label="Invite stats" className="grid grid-cols-2 gap-3">
          <button
            ref={invitedButton}
            type="button"
            onClick={() => onNavigate("referrals")}
            className="rounded-[20px] bg-black/[0.04] px-4 py-3 text-left focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-black motion-safe:transition-transform motion-safe:active:scale-[0.98]"
          >
            <span className="block text-sm font-medium text-black/55">Invited</span>
            <span className="mt-1 block text-[28px] font-semibold leading-none tracking-tight tabular-nums">{invitedCount}</span>
          </button>
          <div className="rounded-[20px] bg-black/[0.04] px-4 py-3">
            <div className="text-sm font-medium text-black/55">Predictions</div>
            <div className="mt-1 text-[28px] font-semibold leading-none tracking-tight tabular-nums">{invitedCount * predictionsPerInvite}</div>
          </div>
        </div>

        <button
          ref={passButton}
          type="button"
          aria-labelledby="worm-invite-passes"
          aria-describedby="worm-pass-availability worm-pass-description"
          onClick={() => onNavigate("pass")}
          className={`block w-full rounded-[20px] p-4 text-left motion-safe:transition-transform motion-safe:active:scale-[0.98] ${styles.passes}`}
        >
          <ChromeSurface />
          <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <span id="worm-invite-passes" className="text-base font-semibold">Worm Passes</span>
            <span id="worm-pass-availability" className="flex items-center gap-1 text-sm font-medium text-[#23252b]">
              {availablePasses} available
              <SheetBackIcon className="size-3 rotate-180" />
            </span>
          </span>
          <span id="worm-pass-description" className="mt-1 block text-sm text-[#23252b]">A pass lets a friend skip the waitlist.</span>
        </button>

        <section aria-labelledby="worm-invite-share" className="rounded-[20px] border border-black/10 bg-white p-4">
          <h3 id="worm-invite-share" className="text-sm font-semibold">Share your invite link</h3>
          <div className="mt-3 flex items-center gap-2 rounded-[14px] bg-black/[0.05] p-1 pl-3">
            <div className="relative min-w-0 flex-1 text-sm text-black/70">
              <input
                aria-label="Invite link"
                ref={linkInput}
                readOnly
                value={invitePath}
                onFocus={(event) => {
                  if (copied) {
                    window.clearTimeout(copyTimer.current);
                    setStatus("");
                  }
                  event.currentTarget.select();
                }}
                className={`block w-full truncate bg-transparent ${copied ? "text-transparent" : ""}`}
              />
              <span role="status" className="pointer-events-none absolute inset-0 truncate">
                {copied ? status : ""}
              </span>
            </div>
            <button type="button" aria-label="Copy link" onClick={() => void copyLink()} className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-transparent text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">
              <CopyIcon />
            </button>
          </div>
          <p role="status" className={status && !copied ? "mt-2 text-xs text-black/65" : "sr-only"}>
            {copied ? "" : status}
          </p>
          <button
            ref={contactsButton}
            type="button"
            onClick={() => onNavigate("contacts")}
            className="mt-3 flex min-h-[52px] w-full items-center justify-center rounded-[18px] bg-black px-4 py-2 text-center text-base font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black motion-safe:transition-transform motion-safe:active:scale-95"
          >
            Invite contacts
          </button>
        </section>
      </div>

    </>
  );
}

const passCode = "K7X-M9R";
const passUrl = `https://${inviteBase}/${passCode}`;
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

const shareAction = "flex min-w-[72px] shrink-0 snap-start flex-col items-center gap-1.5 whitespace-nowrap rounded-xl font-medium motion-safe:transition-transform motion-safe:active:scale-95";
const shareCircle = "grid size-12 place-items-center rounded-full bg-black/[0.045]";

function ChromeSurface({ username }: { username?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const artwork = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    const print = artwork.current;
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
    <div className="pt-4 text-center">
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
        className="-mx-5 mt-4 flex snap-x snap-proximity scroll-px-3 justify-between gap-2 overflow-x-auto overscroll-x-contain px-3 py-1 text-xs [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
