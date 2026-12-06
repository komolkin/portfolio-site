"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import UserAvatar from "./UserAvatar";
import { CopyIcon } from "./ui";
import { MARKET_COLORS } from "@/components/worm-app-3/marketColors";

const appearance = {
  dark: {
    card: "bg-white/[0.08]",
    divider: "border-white/[0.06]",
    muted: "text-white/40",
    subtle: "text-white/35",
    chevron: "text-white/30",
    action: "text-white/80",
    placeholder: "placeholder:text-white/30",
    secondary: "bg-white/[0.1] text-white/80",
    input: "bg-white/[0.1] text-white",
    primary: "bg-white text-black",
    hover: "hover:bg-white/[0.04]",
    toggleOff: "bg-white/15",
    toggleOn: "#00D54B",
    danger: "#FF375F",
  },
  light: {
    card: "bg-white",
    divider: "border-black/[0.08]",
    muted: "text-black/55",
    subtle: "text-black/45",
    chevron: "text-black/45",
    action: "text-black",
    placeholder: "placeholder:text-black/40",
    secondary: "bg-black/[0.06] text-black",
    input: "bg-black/[0.05] text-black",
    primary: "bg-black text-white",
    hover: "hover:bg-black/[0.04]",
    toggleOff: "bg-black/15",
    toggleOn: MARKET_COLORS.gain.accent,
    danger: MARKET_COLORS.loss.text,
  },
};

type SettingsColors = (typeof appearance)[keyof typeof appearance];

function shortWallet(wallet: string): string {
  if (wallet.length < 10) return wallet;
  return `${wallet.slice(0, 6)}…${wallet.slice(-4)}`;
}

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path
        d="M6 4l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Toggle({
  checked,
  onChange,
  label,
  colors,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  colors: SettingsColors;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      data-sfx="click"
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? "" : colors.toggleOff}`}
      style={checked ? { backgroundColor: colors.toggleOn } : undefined}
    >
      <span
        aria-hidden
        className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-transform ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

function SettingsRow({
  label,
  detail,
  action,
  onClick,
  colors,
}: {
  label: string;
  detail?: string;
  action?: ReactNode;
  onClick?: () => void;
  colors: SettingsColors;
}) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      data-sfx={onClick ? "click" : undefined}
      onClick={onClick}
      className={`flex w-full items-center gap-3 px-3.5 py-3 text-left ${
        onClick ? `transition-colors ${colors.hover}` : ""
      }`}
    >
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-medium">{label}</p>
        {detail ? (
          <p className={`mt-0.5 truncate text-[11px] ${colors.muted}`}>{detail}</p>
        ) : null}
      </div>
      {action ?? (onClick ? <ChevronIcon className={`h-4 w-4 ${colors.chevron}`} /> : null)}
    </Tag>
  );
}

export default function SettingsScreen({
  username,
  wallet,
  social,
  onUsernameChange,
  onResetOnboarding,
  onSignOut = onResetOnboarding,
  onEditProfile,
  appIcon,
  onReportIssue,
  avatarSrc,
  showWalletInHeader = true,
  showUsernamePrefix = true,
  showPulseActivity = true,
  theme = "dark",
}: {
  username: string | null;
  wallet: string | null;
  social?: {
    followingCount: number;
    copyTradeCount: number;
    onOpenCopytrades: () => void;
  };
  onUsernameChange: (username: string) => void;
  onResetOnboarding?: () => void;
  onSignOut?: () => void;
  onEditProfile?: () => void;
  appIcon?: { label: string; onChoose: () => void };
  onReportIssue?: () => void;
  avatarSrc?: string;
  showWalletInHeader?: boolean;
  showUsernamePrefix?: boolean;
  showPulseActivity?: boolean;
  theme?: keyof typeof appearance;
}) {
  const colors = appearance[theme];
  const usernameInputId = useId();
  const [editingUsername, setEditingUsername] = useState(false);
  const [draftUsername, setDraftUsername] = useState(username ?? "");
  const [pushEnabled, setPushEnabled] = useState(true);
  const [tradeAlerts, setTradeAlerts] = useState(true);
  const [feedActivity, setFeedActivity] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const copyTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  async function copyWalletAddress() {
    if (!wallet) return;
    window.clearTimeout(copyTimer.current);
    try {
      await navigator.clipboard.writeText(wallet);
      setCopyStatus("Copied");
    } catch {
      setCopyStatus("Copy failed");
    }
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopyStatus(""), 2000);
  }

  const trimmed = draftUsername.trim().replace(/^@/, "");
  const usernameValid = /^[a-zA-Z0-9_]{3,16}$/.test(trimmed);

  const saveUsername = () => {
    if (!usernameValid) return;
    onUsernameChange(trimmed);
    setEditingUsername(false);
  };

  return (
    <div className="flex flex-col gap-4 pb-2">
      <section
        aria-label="Account"
        className={`overflow-hidden rounded-[20px] ${colors.card}`}
      >
        <div className={`flex items-center gap-3 border-b px-3.5 py-3.5 ${colors.divider}`}>
          <UserAvatar
            seed={wallet ?? username ?? "profile"}
            label={username ?? wallet ?? "?"}
            className="h-11 w-11 text-[13px]"
            src={avatarSrc}
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold">
              {username ?? "Trader"}
            </p>
            {wallet && showWalletInHeader ? (
              <p className={`mt-0.5 text-[11px] tabular-nums ${colors.muted}`}>
                {shortWallet(wallet)}
              </p>
            ) : null}
          </div>
        </div>

        {editingUsername ? (
          <form className="space-y-2.5 px-3.5 py-3.5" onSubmit={(event) => {
            event.preventDefault();
            saveUsername();
          }}>
            <label htmlFor={usernameInputId} className={`block text-[11px] font-semibold uppercase tracking-[0.06em] ${colors.muted}`}>
              Username
            </label>
            <div className={`flex items-center gap-2 rounded-full px-3.5 py-2.5 ${colors.input}`}>
              {showUsernamePrefix && <span className={`text-[14px] ${colors.subtle}`}>@</span>}
              <input
                id={usernameInputId}
                type="text"
                value={draftUsername}
                onChange={(e) => setDraftUsername(e.target.value)}
                maxLength={16}
                autoCapitalize="none"
                autoComplete="off"
                spellCheck={false}
                className={`min-w-0 flex-1 bg-transparent text-[14px] outline-none ${colors.placeholder}`}
                placeholder="username"
              />
            </div>
            {!usernameValid && trimmed.length > 0 ? (
              <p className="text-[11px]" style={{ color: colors.danger }}>
                3–16 characters, letters, numbers, and underscores only.
              </p>
            ) : null}
            <div className="flex gap-2">
              <button
                type="button"
                data-sfx="click"
                onClick={() => {
                  setDraftUsername(username ?? "");
                  setEditingUsername(false);
                }}
                className={`flex-1 rounded-full py-2.5 text-[13px] font-semibold transition-opacity hover:opacity-90 ${colors.secondary}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!usernameValid}
                data-sfx="press"
                className={`flex-1 rounded-full py-2.5 text-[13px] font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 ${colors.primary}`}
              >
                Save
              </button>
            </div>
          </form>
        ) : (
          <SettingsRow
            colors={colors}
            label="Username"
            detail={username ? `${showUsernamePrefix ? "@" : ""}${username}` : "Not set"}
            onClick={() => {
              setDraftUsername(username ?? "");
              setEditingUsername(true);
            }}
          />
        )}

        {onEditProfile && (
          <div className={`border-t ${colors.divider}`}>
            <SettingsRow colors={colors} label="Edit profile" onClick={onEditProfile} />
          </div>
        )}
        <div className={`border-t ${colors.divider}`}>
          <SettingsRow
            colors={colors}
            label="Connected wallet"
            detail={wallet ? shortWallet(wallet) : "Not connected"}
            action={wallet && (
              <button
                type="button"
                aria-label="Copy wallet address"
                data-sfx="click"
                onClick={copyWalletAddress}
                className={`grid min-h-9 min-w-9 shrink-0 place-items-center rounded-full px-2 text-[11px] font-semibold ${colors.secondary}`}
              >
                <span role="status">{copyStatus || <CopyIcon className="size-4" />}</span>
              </button>
            )}
          />
        </div>
      </section>

      <section aria-label="Preferences">
        <h3 className="mb-2 text-[17px] font-semibold tracking-[-0.02em]">
          Preferences
        </h3>
        <div className={`overflow-hidden rounded-[20px] ${colors.card}`}>
          <div className="flex items-center gap-3 px-3.5 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-medium">Push notifications</p>
              <p className={`mt-0.5 text-[11px] ${colors.muted}`}>
                Alerts for follows and mentions
              </p>
            </div>
            <Toggle
              colors={colors}
              checked={pushEnabled}
              onChange={setPushEnabled}
              label="Push notifications"
            />
          </div>
          <div className={`border-t ${colors.divider}`}>
            <div className="flex items-center gap-3 px-3.5 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-medium">Trade alerts</p>
                <p className={`mt-0.5 text-[11px] ${colors.muted}`}>
                  When people you follow place trades
                </p>
              </div>
              <Toggle
                colors={colors}
                checked={tradeAlerts}
                onChange={setTradeAlerts}
                label="Trade alerts"
              />
            </div>
          </div>
          {showPulseActivity && (
            <div className={`border-t ${colors.divider}`}>
              <div className="flex items-center gap-3 px-3.5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-medium">Pulse activity</p>
                  <p className={`mt-0.5 text-[11px] ${colors.muted}`}>
                    Show your trades in the public feed
                  </p>
                </div>
                <Toggle
                  colors={colors}
                  checked={feedActivity}
                  onChange={setFeedActivity}
                  label="Pulse activity"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {social && (
        <section aria-label="Social">
          <h3 className="mb-2 text-[17px] font-semibold tracking-[-0.02em]">
            Social
          </h3>
          <div className={`overflow-hidden rounded-[20px] ${colors.card}`}>
            <SettingsRow
              colors={colors}
              label="Following"
              detail={`${social.followingCount} trader${social.followingCount === 1 ? "" : "s"}`}
            />
            <div className={`border-t ${colors.divider}`}>
              <SettingsRow
                colors={colors}
                label="Copytrades"
                detail={
                  social.copyTradeCount === 0
                    ? "None yet"
                    : `${social.copyTradeCount} trader${social.copyTradeCount === 1 ? "" : "s"}`
                }
                onClick={social.onOpenCopytrades}
              />
            </div>
          </div>
        </section>
      )}

      {appIcon && (
        <section aria-label="Appearance">
          <h3 className="mb-2 text-[17px] font-semibold tracking-[-0.02em]">Appearance</h3>
          <div className={`overflow-hidden rounded-[20px] ${colors.card}`}>
            <SettingsRow colors={colors} label="Choose App Icon" detail={appIcon.label} onClick={appIcon.onChoose} />
          </div>
        </section>
      )}

      <section aria-label="Support">
        <h3 className="mb-2 text-[17px] font-semibold tracking-[-0.02em]">
          Support
        </h3>
        <div className={`overflow-hidden rounded-[20px] ${colors.card}`}>
          <SettingsRow colors={colors} label="Help center" onClick={() => {}} />
          {onReportIssue && (
            <div className={`border-t ${colors.divider}`}>
              <SettingsRow colors={colors} label="Report issue" onClick={onReportIssue} />
            </div>
          )}
          <div className={`border-t ${colors.divider}`}>
            <SettingsRow colors={colors} label="Terms of service" onClick={() => {}} />
          </div>
          <div className={`border-t ${colors.divider}`}>
            <SettingsRow colors={colors} label="Privacy policy" onClick={() => {}} />
          </div>
        </div>
      </section>

      <section aria-label="Account actions">
        <div className={`overflow-hidden rounded-[20px] ${colors.card}`}>
          {onResetOnboarding && (
            <button
              type="button"
              onClick={onResetOnboarding}
              className={`flex w-full px-3.5 py-3.5 text-left text-[15px] font-medium transition-colors ${colors.action} ${colors.hover}`}
            >
              Reset onboarding
            </button>
          )}
          <div className={onResetOnboarding ? `border-t ${colors.divider}` : undefined}>
            <button
              type="button"
              data-sfx="press"
              onClick={onSignOut}
              className={`flex w-full px-3.5 py-3.5 text-left text-[15px] font-medium transition-colors ${colors.hover}`}
              style={{ color: colors.danger }}
            >
              Sign out
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
