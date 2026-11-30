"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import NumberFlow from "@number-flow/react";
import { profitTextColor } from "./marketColors";
import { SheetBackIcon } from "@/components/playground/projects/api/ui";
import SettingsScreen from "@/components/playground/projects/api/SettingsScreen";
import { DEMO_WALLET_ADDRESS } from "@/components/playground/projects/api/DepositModal";
import { SHEET_EXIT_EASE } from "./sheetMotion";
import { getPositionTotals, type PlacedCombo, type PositionRow } from "./PositionsSheet";
import type { FollowListKind } from "./ProfileFollowSheet";

type Page = "profile" | "settings" | "edit";

const initialName = "Nass";
const profileAvatar = "/worm-app-3/stories/1.webp";
const countFormat = new Intl.NumberFormat("en-US");
const dollarFormat = { style: "currency", currency: "USD" } as const;
const signedDollarFormat = { ...dollarFormat, signDisplay: "always" } as const;
const primaryButton = "flex h-[52px] w-full shrink-0 items-center justify-center rounded-[18px] bg-black text-base font-semibold text-white transition-transform active:scale-[0.94] disabled:bg-black/[0.06] disabled:text-black/30 disabled:active:scale-100";

const pageDepth = { profile: 0, settings: 1, edit: 2 } satisfies Record<Page, number>;

function ProfilePage({
  page,
  current,
  previous,
  reducedMotion,
  onSettled,
  children,
}: {
  page: Page;
  current: Page;
  previous: Page | null;
  reducedMotion: boolean;
  onSettled: (page: Page) => void;
  children: ReactNode;
}) {
  const active = page === current;
  const behind = pageDepth[page] < pageDepth[current];
  const panelRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (panelRef.current) panelRef.current.inert = !active;
  }, [active]);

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
      className="col-start-1 row-start-1 min-w-0 bg-inherit px-4"
      style={{
        zIndex: pageDepth[page],
        display: active || page === previous ? undefined : "none",
      }}
    >
      {children}
    </motion.section>
  );
}

export default function ProfileTab({
  username,
  onUsernameChange,
  balance,
  realizedProfit,
  positions,
  combos,
  followerCount,
  followingCount,
  onOpenFollowList,
  onDeposit,
  onSignOut,
  onResetOnboarding,
}: {
  username: string;
  onUsernameChange: (username: string) => void;
  balance: number;
  realizedProfit: number;
  positions: PositionRow[];
  combos: PlacedCombo[];
  followerCount: number;
  followingCount: number;
  onOpenFollowList: (kind: FollowListKind) => void;
  onDeposit: () => void;
  onSignOut: () => void;
  onResetOnboarding: () => void;
}) {
  const [{ current: page, previous }, setNavigation] = useState<{ current: Page; previous: Page | null }>({
    current: "profile",
    previous: null,
  });
  const [profileName, setProfileName] = useState(initialName);
  const [draftName, setDraftName] = useState(initialName);
  const reducedMotion = useReducedMotion();
  const [inviteStatus, setInviteStatus] = useState("");
  const { profit } = getPositionTotals(positions, combos, realizedProfit);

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

  const pageProps = { current: page, previous, reducedMotion: Boolean(reducedMotion), onSettled: finishNavigation };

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
    <div className="relative isolate -mx-4 grid overflow-clip bg-[#E8E8E8]">
      <ProfilePage page="profile" {...pageProps}>
        <header className="-mx-4 border-b border-black/[0.08] px-[18px] pb-5 pt-1">
          <div className="flex items-start justify-between gap-3">
            <Image
              src={profileAvatar}
              alt={profileName}
              width={76}
              height={76}
              className="size-[76px] rounded-full object-cover"
            />
            <div className="flex items-center gap-2">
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
          </div>
          {inviteStatus && <p role="status" className="mt-2 text-right text-xs text-black/55">{inviteStatus}</p>}
          <h1 className="mt-4 break-all text-[34px] font-semibold leading-tight tracking-tight">{username}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[18px] tabular-nums text-black/50">
            <button type="button" aria-haspopup="dialog" onClick={() => onOpenFollowList("followers")} className="transition-transform active:scale-95">
              <span className="font-semibold text-black">{countFormat.format(followerCount)}</span> Followers
            </button>
            <button type="button" aria-haspopup="dialog" onClick={() => onOpenFollowList("following")} className="transition-transform active:scale-95">
              <span className="font-semibold text-black">{countFormat.format(followingCount)}</span> Following
            </button>
          </div>
        </header>

        <section aria-label="Available balance" className="mt-5 flex items-center justify-between gap-3 px-0.5 [--number-flow-mask-height:0em]">
          <div className="min-w-0">
            <p className="text-[44px] font-semibold leading-none tracking-tight tabular-nums">
              <NumberFlow value={balance} locales="en-US" format={dollarFormat} trend={0} />
            </p>
            <p className="mt-1 text-[18px] font-medium tabular-nums text-black/50">
              <NumberFlow
                value={profit === 0 ? 0 : profit}
                locales="en-US"
                format={signedDollarFormat}
                trend={0}
                style={{ color: profitTextColor(profit) }}
              /> 24h
            </p>
          </div>
          <div className="grid shrink-0 grid-cols-2 gap-3">
            <button type="button" onClick={onDeposit} className="flex flex-col items-center gap-1.5 whitespace-nowrap text-xs font-semibold transition-transform motion-safe:active:scale-95">
              <span className="grid size-[42px] place-items-center rounded-full bg-black text-white">
                <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
              Add cash
            </button>
            <button type="button" disabled className="flex flex-col items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-black/45">
              <span className="grid size-[42px] place-items-center rounded-full bg-black/[0.06]">
                <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5 21 3Z" />
                </svg>
              </span>
              Send
            </button>
          </div>
        </section>
      </ProfilePage>

      <ProfilePage page="settings" {...pageProps}>
        <header className="flex items-center gap-2 px-1 py-1">
          <button
            type="button"
            aria-label="Back to profile"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-black/[0.06] transition-transform active:scale-95"
            onClick={() => navigate("profile")}
          >
            <SheetBackIcon className="size-4" />
          </button>
          <h1 className="text-[24px] font-semibold tracking-tight">Settings</h1>
        </header>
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
            onSignOut={onSignOut}
            onResetOnboarding={onResetOnboarding}
          />
        </div>
      </ProfilePage>

      <ProfilePage page="edit" {...pageProps}>
        <header className="flex items-center gap-2 px-1 py-1">
          <button
            type="button"
            aria-label="Back to settings"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-black/[0.06] transition-transform active:scale-95"
            onClick={() => navigate("settings")}
          >
            <SheetBackIcon className="size-4" />
          </button>
          <h1 className="text-[24px] font-semibold tracking-tight">Edit profile</h1>
        </header>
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
    </div>
  );
}
