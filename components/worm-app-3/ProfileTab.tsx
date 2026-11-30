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
import { getPositionTotals, OpenPositionList, type PlacedCombo, type PositionRow } from "./PositionsSheet";
import type { FollowListKind } from "./ProfileFollowSheet";

export type ClosedPosition = {
  id: number;
  marketId: string;
  title: string;
  image?: string;
  stake: number;
  payout: number;
  at: number;
};

type Profile = {
  name: string;
  username: string;
};

type Page = "profile" | "settings" | "edit";

const initialProfile: Profile = { name: "Nass", username: "nass" };
const profileAvatar = "/worm-app-3/stories/1.webp";
const countFormat = new Intl.NumberFormat("en-US");
const dollarFormat = { style: "currency", currency: "USD" } as const;
const signedDollarFormat = { ...dollarFormat, signDisplay: "always" } as const;
const dollars = new Intl.NumberFormat("en-US", dollarFormat);
const primaryButton = "flex h-[52px] w-full shrink-0 items-center justify-center rounded-[18px] bg-black text-base font-semibold text-white transition-transform active:scale-[0.94] disabled:bg-black/[0.06] disabled:text-black/30 disabled:active:scale-100";
const positionTabs = ["Open", "Closed"] as const;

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
  balance,
  realizedProfit,
  positions,
  combos,
  closedPositions,
  followerCount,
  followingCount,
  onOpenFollowList,
  onDeposit,
  onOpenPosition,
  onSignOut,
  onResetOnboarding,
}: {
  balance: number;
  realizedProfit: number;
  positions: PositionRow[];
  combos: PlacedCombo[];
  closedPositions: ClosedPosition[];
  followerCount: number;
  followingCount: number;
  onOpenFollowList: (kind: FollowListKind) => void;
  onDeposit: () => void;
  onOpenPosition: (marketId: string) => void;
  onSignOut: () => void;
  onResetOnboarding: () => void;
}) {
  const [{ current: page, previous }, setNavigation] = useState<{ current: Page; previous: Page | null }>({
    current: "profile",
    previous: null,
  });
  const [profile, setProfile] = useState(initialProfile);
  const [draftName, setDraftName] = useState(initialProfile.name);
  const [positionTab, setPositionTab] = useState<(typeof positionTabs)[number]>("Open");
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
    setDraftName(profile.name);
    navigate("edit");
  }

  function saveProfile() {
    const name = draftName.trim();
    if (!name) return;
    setProfile((current) => ({ ...current, name }));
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
              alt={profile.name}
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
          <h1 className="mt-4 break-all text-[34px] font-semibold leading-tight tracking-tight">{profile.username}</h1>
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

        <section aria-label="Positions" className="mt-5">
          <div className="isolate flex items-center gap-1 px-0.5" role="group" aria-label="Position status">
            {positionTabs.map((tab) => (
              <button
                key={tab}
                type="button"
                aria-pressed={positionTab === tab}
                onClick={() => setPositionTab(tab)}
                className={`relative rounded-[12px] px-3 py-2 text-base font-semibold transition-colors ${positionTab === tab ? "text-black" : "text-black/45"}`}
              >
                {positionTab === tab && (
                  <motion.span
                    aria-hidden="true"
                    layoutId="worm-app-3-profile-position-status"
                    className="pointer-events-none absolute inset-0 -z-10 rounded-[12px] bg-black/[0.08]"
                    transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 35 }}
                  />
                )}
                {tab}
              </button>
            ))}
          </div>

          <div className="mt-3">
            {positionTab === "Open" && (positions.length > 0 || combos.length > 0) ? (
              <OpenPositionList positions={positions} combos={combos} onOpenPosition={onOpenPosition} surface="white" />
            ) : positionTab === "Closed" && closedPositions.length > 0 ? (
              <ul className="space-y-2">
                {closedPositions.map((position) => {
                  const stake = dollars.format(position.stake);
                  const payout = dollars.format(position.payout);
                  const payoutColor = payout === stake ? undefined : profitTextColor(position.payout - position.stake);

                  return (
                    <li key={position.id}>
                      <button type="button" onClick={() => onOpenPosition(position.marketId)} className="flex w-full items-center gap-3 rounded-[18px] bg-white/75 p-3 text-left transition-transform motion-safe:active:scale-[0.97]">
                        {position.image && <Image src={position.image} alt="" width={56} height={56} className="size-14 shrink-0 rounded-lg object-cover" />}
                        <span className="min-w-0 flex-1">
                          <span className="line-clamp-2 text-sm font-semibold leading-tight">{position.title}</span>
                          <span className="mt-1.5 block text-xs font-semibold tabular-nums">
                            {stake} → <span style={{ color: payoutColor }}>{payout}</span>
                          </span>
                        </span>
                        <span className="shrink-0 text-center text-xs leading-tight text-black/55">
                          Cashed<br />out
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="py-12 text-center text-[16px] font-medium text-black/50">
                {positionTab === "Open" ? "No open positions yet" : "No closed positions yet"}
              </p>
            )}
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
            username={profile.username}
            showUsernamePrefix={false}
            avatarSrc={profileAvatar}
            wallet={DEMO_WALLET_ADDRESS}
            showWalletInHeader={false}
            onUsernameChange={(username) => setProfile((current) => ({ ...current, username }))}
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
