"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import NumberFlow from "@number-flow/react";
import { SheetBackIcon } from "@/components/playground/projects/api/ui";
import SettingsScreen from "@/components/playground/projects/api/SettingsScreen";
import { DEMO_WALLET_ADDRESS } from "@/components/playground/projects/api/DepositModal";
import { SHEET_EXIT_EASE } from "./sheetMotion";
import type { FollowListKind } from "./ProfileFollowSheet";
import ProfileActivity, { type ProfileActivityEntry } from "./ProfileActivity";
import { WORM_APP_ICONS, type WormAppIcon } from "./appIcons";

type Page = "profile" | "settings" | "edit" | "report" | "icon";

const initialName = "Nass";
const profileAvatar = "/worm-app-3/stories/1.webp";
const countFormat = new Intl.NumberFormat("en-US");
const dollarFormat = { style: "currency", currency: "USD" } as const;
const primaryButton = "flex h-[52px] w-full shrink-0 items-center justify-center rounded-[18px] bg-black text-base font-semibold text-white transition-transform active:scale-[0.94] disabled:bg-black/[0.06] disabled:text-black/30 disabled:active:scale-100";

const pageDepth = { profile: 0, settings: 1, edit: 2, report: 2, icon: 2 } satisfies Record<Page, number>;
const PROFILE_HEADER_EXPANDED = 194;
const PROFILE_HEADER_COMPACT = 62;
function BalanceActions({ onDeposit, onSend }: { onDeposit: () => void; onSend: () => void }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const actionsId = useId();
  const reducedMotion = useReducedMotion();
  const actions = [
    { label: "Add money", onSelect: onDeposit, primary: true },
    { label: "Send", onSelect: onSend, primary: false },
  ];

  useEffect(() => {
    if (!open) return;
    function dismissOutside(event: Event) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("focusin", dismissOutside);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("focusin", dismissOutside);
    };
  }, [open]);

  function closeActions() {
    toggleRef.current?.focus({ preventScroll: true });
    setOpen(false);
  }

  return (
    <div
      ref={rootRef}
      className="grid w-full shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2"
      onKeyDown={(event) => {
        if (!open || event.key !== "Escape") return;
        event.stopPropagation();
        closeActions();
      }}
    >
      <button
        ref={toggleRef}
        type="button"
        aria-label={open ? "Close balance actions" : "Open balance actions"}
        aria-expanded={open}
        aria-controls={actionsId}
        onClick={() => setOpen(!open)}
        className={`relative z-[1] col-start-2 row-start-1 grid size-12 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black motion-safe:transition-[transform,background-color,color] motion-safe:active:scale-95 ${open ? "bg-black/[0.06] text-black" : "bg-black text-white"}`}
      >
        <motion.span className="grid place-items-center" initial={false} animate={{ rotate: open ? 45 : 0 }} transition={{ duration: reducedMotion ? 0 : 0.24, ease: SHEET_EXIT_EASE }}>
          <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </motion.span>
      </button>
      <motion.div
        id={actionsId}
        role="group"
        aria-label="Balance actions"
        aria-hidden={!open || undefined}
        initial={false}
        animate={{ opacity: open ? 1 : 0, x: open || reducedMotion ? 0 : 10 }}
        transition={{ duration: reducedMotion ? 0 : open ? 0.28 : 0.18, ease: SHEET_EXIT_EASE }}
        className="col-start-1 row-start-1 grid min-w-0 grid-cols-2 gap-2"
      >
        {actions.map(({ label, onSelect, primary }) => (
          <button
            key={label}
            type="button"
            aria-haspopup="dialog"
            disabled={!open}
            onClick={() => {
              closeActions();
              onSelect();
            }}
            className={`flex h-12 min-w-0 items-center justify-center whitespace-nowrap rounded-[16px] px-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:pointer-events-none motion-safe:transition-transform motion-safe:active:scale-95 ${primary ? "bg-black text-white" : "bg-black/[0.06] text-black"}`}
          >
            {label}
          </button>
        ))}
      </motion.div>
    </div>
  );
}

function ProfilePage({
  page,
  current,
  previous,
  reducedMotion,
  onSettled,
  scrollRef,
  children,
}: {
  page: Page;
  current: Page;
  previous: Page | null;
  reducedMotion: boolean;
  onSettled: (page: Page) => void;
  scrollRef: MutableRefObject<HTMLElement | null>;
  children: ReactNode;
}) {
  const active = page === current;
  const behind = pageDepth[page] < pageDepth[current];
  const panelRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    panel.inert = !active;
    if (!active) return;
    scrollRef.current = panel;
    return () => {
      if (scrollRef.current === panel) scrollRef.current = null;
    };
  }, [active, scrollRef]);

  return (
    <motion.section
      ref={panelRef}
      aria-hidden={!active || undefined}
      initial={false}
      animate={{ x: active ? "0%" : behind ? "-24%" : "100%", opacity: behind ? 0.72 : 1 }}
      transition={reducedMotion ? { duration: 0 } : { duration: 0.36, ease: SHEET_EXIT_EASE }}
      onAnimationComplete={() => {
        if (active && previous) onSettled(page);
      }}
      className={`col-start-1 row-start-1 min-h-0 min-w-0 overflow-y-auto overscroll-y-contain bg-inherit px-4 pb-[calc(168px+env(safe-area-inset-bottom,0px))] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${page === "profile" ? "" : "pt-[max(16px,env(safe-area-inset-top,0px))]"}`}
      style={{
        zIndex: pageDepth[page],
        visibility: active || page === previous ? undefined : "hidden",
      }}
    >
      {children}
    </motion.section>
  );
}

function SettingsHeader({ title, backLabel = "Back to settings", onBack }: { title: string; backLabel?: string; onBack: () => void }) {
  return (
    <header className="flex items-center gap-2 px-1 py-1">
      <button
        type="button"
        aria-label={backLabel}
        className="grid size-9 shrink-0 place-items-center rounded-full bg-black/[0.06] transition-transform active:scale-95"
        onClick={onBack}
      >
        <SheetBackIcon className="size-4" />
      </button>
      <h1 className="text-[24px] font-semibold tracking-tight">{title}</h1>
    </header>
  );
}

export default function ProfileTab({
  scrollRef,
  appIcon,
  onChooseAppIcon,
  username,
  onUsernameChange,
  balance,
  activity,
  onOpenActivityMarket,
  followerCount,
  followingCount,
  onOpenFollowList,
  onDeposit,
  onSend,
  onSignOut,
  onResetOnboarding,
}: {
  scrollRef: MutableRefObject<HTMLElement | null>;
  appIcon: WormAppIcon;
  onChooseAppIcon: (icon: WormAppIcon) => void;
  username: string;
  onUsernameChange: (username: string) => void;
  balance: number;
  activity: readonly ProfileActivityEntry[];
  onOpenActivityMarket: (marketId: string) => void;
  followerCount: number;
  followingCount: number;
  onOpenFollowList: (kind: FollowListKind) => void;
  onDeposit: () => void;
  onSend: () => void;
  onSignOut: () => void;
  onResetOnboarding?: () => void;
}) {
  const [{ current: page, previous }, setNavigation] = useState<{ current: Page; previous: Page | null }>({
    current: "profile",
    previous: null,
  });
  const [profileName, setProfileName] = useState(initialName);
  const [draftName, setDraftName] = useState(initialName);
  const [issueDescription, setIssueDescription] = useState("");
  const reducedMotion = useReducedMotion();
  const [inviteStatus, setInviteStatus] = useState("");
  const profileDetailsRef = useRef<HTMLDivElement>(null);
  const [showCompactIdentity, setShowCompactIdentity] = useState(false);

  useEffect(() => {
    const details = profileDetailsRef.current;
    const viewport = details?.closest("section");
    if (!details || !viewport) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.rootBounds?.height) return;
      setShowCompactIdentity(!entry.isIntersecting && entry.boundingClientRect.bottom <= entry.rootBounds.top);
    }, { root: viewport });
    observer.observe(details);
    return () => observer.disconnect();
  }, []);

  function navigate(next: Page) {
    setNavigation((navigation) => navigation.current === next
      ? navigation
      : { current: next, previous: reducedMotion ? null : navigation.current });
  }

  function finishNavigation(pane: Page) {
    setNavigation((navigation) => navigation.current === pane && navigation.previous
      ? { current: pane, previous: null }
      : navigation);
  }

  const pageProps = { current: page, previous, reducedMotion: Boolean(reducedMotion), onSettled: finishNavigation, scrollRef };

  function openEditor() {
    setDraftName(profileName);
    navigate("edit");
  }

  function saveProfile() {
    const name = draftName.trim();
    if (!name) return;
    setProfileName(name);
    navigate("settings");
  }

  async function invite() {
    const url = new URL("/worm-app-3", window.location.origin).href;
    setInviteStatus("");
    try {
      if (navigator.share) {
        await navigator.share({ title: "Worm", url });
      } else {
        await navigator.clipboard.writeText(url);
        setInviteStatus("Invite link copied");
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setInviteStatus("Couldn’t share the invite link.");
      }
    }
  }

  return (
    <div className="relative isolate -mx-4 grid h-full grid-rows-1 overflow-clip bg-[#E8E8E8]">
      <ProfilePage page="profile" {...pageProps}>
        <div
          className="[--profile-top-inset:max(16px,env(safe-area-inset-top,0px))]"
          style={{ minHeight: `calc(100% + var(--profile-top-inset) + ${PROFILE_HEADER_EXPANDED + 1}px)` }}
        >
          <header className="pointer-events-none sticky top-0 z-10 -mx-4 pt-[var(--profile-top-inset)]">
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={{ opacity: showCompactIdentity ? 1 : 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.2, ease: "easeOut" }}
              className="absolute inset-0 flex items-start bg-[#E8E8E8] pl-[18px] pr-[160px] pt-[calc(var(--profile-top-inset)+4px)]"
            >
              <div className="flex h-[42px] min-w-0 items-center gap-2.5">
                <Image src={profileAvatar} alt="" width={36} height={36} className="size-9 shrink-0 rounded-full object-cover" />
                <span className="truncate text-lg font-semibold leading-tight tracking-tight">{username}</span>
              </div>
            </motion.div>
            <div className="relative flex items-start justify-end px-[18px] pt-1" style={{ height: PROFILE_HEADER_COMPACT }}>
              <div className="pointer-events-auto flex items-center gap-2">
                <button type="button" onClick={() => void invite()} className="h-[42px] rounded-[15px] bg-black/[0.06] px-5 text-[15px] font-semibold transition-transform active:scale-95">
                  Invite
                </button>
                <button type="button" onClick={() => navigate("settings")} aria-label="Profile settings" className="grid size-[42px] place-items-center rounded-full bg-black/[0.06] transition-transform active:scale-95">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-5">
                    <path d="m10 2-.6 2.5-1.7 1-2.5-.8-2 3.5 1.8 1.8v2l-1.8 1.9 2 3.5 2.5-.7 1.7 1 .6 2.3h4l.6-2.4 1.7-1 2.5.8 2-3.5-1.8-1.9v-2l1.8-1.8-2-3.5-2.5.7-1.7-1L14 2Z" transform="translate(0 1)" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
              </div>
              {inviteStatus && <p role="status" className="absolute right-[18px] top-full z-10 mt-2 rounded-full bg-black px-3 py-1.5 text-xs text-white">{inviteStatus}</p>}
            </div>
          </header>
          <div
            ref={profileDetailsRef}
            className="px-0.5 pb-5 pt-1"
            style={{ marginTop: -PROFILE_HEADER_COMPACT, minHeight: PROFILE_HEADER_EXPANDED }}
          >
            <Image src={profileAvatar} alt={profileName} width={76} height={76} className="size-[76px] rounded-full object-cover" />
            <h1 className="mt-4 truncate text-[34px] font-semibold leading-tight tracking-tight">{username}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[18px] tabular-nums text-black/50">
                <button type="button" aria-haspopup="dialog" onClick={() => onOpenFollowList("followers")} className="transition-transform active:scale-95">
                  <span className="font-semibold text-black">{countFormat.format(followerCount)}</span> Followers
                </button>
                <button type="button" aria-haspopup="dialog" onClick={() => onOpenFollowList("following")} className="transition-transform active:scale-95">
                  <span className="font-semibold text-black">{countFormat.format(followingCount)}</span> Following
                </button>
            </div>
          </div>

          <section aria-labelledby="profile-balance-title" className="mt-2 flex aspect-[1.586] min-h-[240px] w-full flex-col justify-between gap-3 rounded-[22px] border border-black/[0.05] bg-gradient-to-br from-white via-white to-[#F3F3F3] p-[clamp(16px,5vw,20px)] shadow-sm [--number-flow-mask-height:0em]">
            <div className="min-w-0">
              <h2 id="profile-balance-title" className="text-sm font-medium text-black/55">Balance</h2>
              <p className="mt-2 text-[44px] font-semibold leading-none tracking-tight tabular-nums">
                <NumberFlow value={balance} locales="en-US" format={dollarFormat} trend={0} className="[&::part(fraction)]:text-black/45" />
              </p>
            </div>
            <BalanceActions onDeposit={onDeposit} onSend={onSend} />
          </section>
          <ProfileActivity entries={activity} onOpenMarket={onOpenActivityMarket} />
        </div>
      </ProfilePage>

      <ProfilePage page="settings" {...pageProps}>
        <SettingsHeader title="Settings" backLabel="Back to profile" onBack={() => navigate("profile")} />
        <div className="mt-4">
          <SettingsScreen
            theme="light"
            showPulseActivity={false}
            username={username}
            showUsernamePrefix={false}
            avatarSrc={profileAvatar}
            wallet={DEMO_WALLET_ADDRESS}
            showWalletInHeader={false}
            onUsernameChange={onUsernameChange}
            onEditProfile={openEditor}
            appIcon={{ label: WORM_APP_ICONS[appIcon].label, onChoose: () => navigate("icon") }}
            onReportIssue={() => navigate("report")}
            onSignOut={onSignOut}
            onResetOnboarding={onResetOnboarding}
          />
        </div>
      </ProfilePage>

      <ProfilePage page="edit" {...pageProps}>
        <SettingsHeader title="Edit profile" onBack={() => navigate("settings")} />
        <form className="mt-6 space-y-4" onSubmit={(event) => {
          event.preventDefault();
          saveProfile();
        }}>
          <label className="block text-sm font-semibold">
            Display name
            <input
              value={draftName}
              onChange={(event) => setDraftName(event.currentTarget.value)}
              maxLength={40}
              required
              className="mt-1.5 h-12 w-full rounded-[14px] bg-white px-4 text-base font-medium"
            />
          </label>
          <button type="submit" disabled={!draftName.trim()} className={primaryButton}>
            Save changes
          </button>
        </form>
      </ProfilePage>

      <ProfilePage page="report" {...pageProps}>
        <SettingsHeader title="Report issue" onBack={() => navigate("settings")} />
        <form className="mt-6 space-y-4" onSubmit={(event) => {
          event.preventDefault();
          const description = issueDescription.trim();
          if (!description) return;
          window.location.href = `mailto:support@worm.app?subject=Worm%20issue%20report&body=${encodeURIComponent(description)}`;
        }}>
          <label className="block text-sm font-semibold">
            What happened?
            <textarea
              value={issueDescription}
              onChange={(event) => setIssueDescription(event.currentTarget.value)}
              placeholder="Describe the issue"
              maxLength={1500}
              required
              rows={5}
              className="mt-1.5 block w-full resize-y rounded-[20px] bg-white p-4 text-base font-normal"
            />
          </label>
          <button type="submit" disabled={!issueDescription.trim()} className={primaryButton}>
            Open email draft
          </button>
        </form>
      </ProfilePage>

      <ProfilePage page="icon" {...pageProps}>
        <SettingsHeader title="Choose App Icon" onBack={() => navigate("settings")} />
        <fieldset className="mt-6 grid grid-cols-2 gap-3">
          <legend className="sr-only">App icon</legend>
          {(Object.keys(WORM_APP_ICONS) as WormAppIcon[]).map((icon) => (
            <label key={icon} className="relative min-w-0 cursor-pointer">
              <input
                type="radio"
                name="worm-app-icon"
                value={icon}
                checked={icon === appIcon}
                onChange={() => onChooseAppIcon(icon)}
                className="peer sr-only"
              />
              <span className="flex flex-col items-center gap-3 rounded-[20px] bg-white p-4 text-sm font-semibold ring-2 ring-transparent peer-checked:ring-black peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4">
                <Image src={WORM_APP_ICONS[icon].image} alt="" width={80} height={80} className="size-20 max-w-full rounded-[18px] object-contain" />
                {WORM_APP_ICONS[icon].label}
              </span>
            </label>
          ))}
        </fieldset>
        <p className="mt-4 px-1 text-sm text-black/60">Already on your Home Screen? Remove the shortcut and add Worm again to use the new icon.</p>
      </ProfilePage>
    </div>
  );
}
