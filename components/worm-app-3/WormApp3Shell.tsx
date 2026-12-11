"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { hapticTap, unlockHaptics } from "@/lib/haptics";
import { playPress } from "@/lib/sfx";
import { syncWormAppHeight } from "@/lib/wormAppHeight";
import GetStarted from "./GetStarted";
import HapticsProvider from "./HapticsProvider";
import MainFeed from "./MainFeed";
import OnboardingCodeSheet from "./OnboardingCodeSheet";
import OnboardingFlow from "./OnboardingFlow";
import SignInSheet from "./SignInSheet";
import { INTEREST_IDS, type Interest } from "./onboardingTopics";
import { applyWormAppIcon, isWormAppIcon, WORM_APP_ICON_KEY, type WormAppIcon } from "./appIcons";

const BG = "#E8E8E8";
const STAGE = "#121214";
const ONBOARDING_KEY = "worm-app-3:onboarding-interests";
const WELCOME_KEY = "worm-app-3:mystery-onboarding-complete";
const REWARD_KEY = "worm-app-3:mystery-reward";
type Reward = { amount: number; balance: number };

function readReward(): Reward | null {
  try {
    const saved: Partial<Reward> | null = JSON.parse(localStorage.getItem(REWARD_KEY) ?? "null");
    if (typeof saved?.amount === "number" && Number.isInteger(saved.amount)
      && saved.amount >= 5 && saved.amount <= 50
      && typeof saved.balance === "number" && Number.isFinite(saved.balance) && saved.balance >= 0) {
      return { amount: saved.amount, balance: saved.balance };
    }
  } catch {
    // An unreadable reward record is treated as unclaimed.
  }
  return null;
}

function storeReward(reward: Reward) {
  try {
    localStorage.setItem(REWARD_KEY, JSON.stringify(reward));
  } catch {
    // Keep the reward available for the current session.
  }
}

export default function WormApp3Shell() {
  const [page, setPage] = useState<"welcome" | "onboarding" | "feed" | null>(null);
  const [codeSheet, setCodeSheet] = useState<"closed" | "open" | "accepted">("closed");
  const [interests, setInterests] = useState<Interest[]>([]);
  const [rewardAmount, setRewardAmount] = useState<number | null>(null);
  const rewardRef = useRef<Reward | null>(null);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const [appIcon, setAppIcon] = useState<WormAppIcon>("classic");
  const onSignInSuccess = useRef<(() => void) | undefined>(undefined);

  useEffect(() => {
    try {
      const savedIcon = localStorage.getItem(WORM_APP_ICON_KEY);
      if (isWormAppIcon(savedIcon)) setAppIcon(savedIcon);
    } catch {
      // The default icon is available without storage.
    }
  }, []);

  useEffect(() => applyWormAppIcon(appIcon), [appIcon]);

  function chooseAppIcon(icon: WormAppIcon) {
    setAppIcon(icon);
    try {
      localStorage.setItem(WORM_APP_ICON_KEY, icon);
    } catch {
      // Keep the new icon for the current session.
    }
  }

  const openSignIn = (onSuccess?: () => void) => {
    hapticTap();
    onSignInSuccess.current = onSuccess;
    setSignInOpen(true);
  };

  const closeSignIn = () => {
    onSignInSuccess.current = undefined;
    setSignInOpen(false);
  };

  const signInForPreview = () => {
    const onSuccess = onSignInSuccess.current;
    hapticTap();
    setIsSignedIn(true);
    enterFeed();
    closeSignIn();
    onSuccess?.();
  };

  function enterFeed() {
    setPage("feed");
    if (page === "feed") return;
    try {
      localStorage.setItem(WELCOME_KEY, "true");
    } catch {
      // The welcome screen is still dismissed for the current session.
    }
  }

  function claimReward() {
    let reward = rewardRef.current ?? readReward();
    if (!reward) {
      const amount = 5 + Math.floor(Math.random() * 46);
      reward = { amount, balance: amount };
      storeReward(reward);
    }
    rewardRef.current = reward;
    setRewardAmount(reward.amount);
  }

  const persistRewardBalance = useCallback((balance: number) => {
    const reward = rewardRef.current;
    if (!reward || reward.balance === balance) return;
    rewardRef.current = { ...reward, balance };
    storeReward(rewardRef.current);
  }, []);

  function finishOnboarding(selected: Interest[]) {
    setInterests(selected);
    try {
      localStorage.setItem(ONBOARDING_KEY, JSON.stringify(selected));
    } catch {
      // The selected interests still apply in this session.
    }
    enterFeed();
  }

  function resetOnboarding() {
    setIsSignedIn(false);
    setInterests([]);
    setRewardAmount(null);
    setPage("welcome");
    try {
      localStorage.removeItem(WELCOME_KEY);
      localStorage.removeItem(ONBOARDING_KEY);
    } catch {
      // Preferences are still cleared for the current session.
    }
  }

  useEffect(() => {
    let welcomeSeen = false;
    try {
      welcomeSeen = localStorage.getItem(WELCOME_KEY) === "true";
      const stored: unknown = JSON.parse(localStorage.getItem(ONBOARDING_KEY) ?? "null");
      if (Array.isArray(stored)) {
        setInterests(INTEREST_IDS.filter((interest) => stored.includes(interest)));
      }
    } catch {
      // Use default interests when preferences are unavailable.
    }
    rewardRef.current = readReward();
    setPage(welcomeSeen ? "feed" : "welcome");
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlBg = html.style.backgroundColor;
    const prevBodyBg = body.style.backgroundColor;
    html.style.backgroundColor = STAGE;
    body.style.backgroundColor = STAGE;
    html.classList.add("worm-app-active");
    syncWormAppHeight();

    const onResize = () => syncWormAppHeight();
    window.addEventListener("resize", onResize);
    window.visualViewport?.addEventListener("resize", onResize);
    window.visualViewport?.addEventListener("scroll", onResize);
    window.addEventListener("orientationchange", onResize);

    return () => {
      html.style.backgroundColor = prevHtmlBg;
      body.style.backgroundColor = prevBodyBg;
      html.classList.remove("worm-app-active");
      html.style.removeProperty("--worm-app-height");
      window.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("scroll", onResize);
      window.removeEventListener("orientationchange", onResize);
    };
  }, []);

  return (
    <HapticsProvider>
      <div
        className="relative h-full min-h-[var(--worm-app-height,100%)] w-full overflow-x-clip overflow-y-hidden overscroll-none text-black"
        style={{ backgroundColor: page === "feed" ? BG : "#fff" }}
        onPointerDown={unlockHaptics}
        onClickCapture={(event) => {
          if (!(event.target instanceof Element)) return;
          const control = event.target.closest("button, a[href], [role='button']");
          if (!control || control.matches(":disabled, [aria-disabled='true'], [data-custom-click-sound]")) return;
          playPress();
        }}
      >
        {page === "feed" ? (
          <MainFeed
            isSignedIn={isSignedIn}
            interests={interests}
            startingBalance={rewardRef.current?.balance ?? 0}
            onBalanceChange={rewardRef.current ? persistRewardBalance : undefined}
            appIcon={appIcon}
            onChooseAppIcon={chooseAppIcon}
            onOpenSignIn={openSignIn}
            onSignOut={() => setIsSignedIn(false)}
            onResetOnboarding={resetOnboarding}
          />
        ) : page === "welcome" ? (
          <GetStarted
            onStart={() => setCodeSheet("open")}
            onSignIn={() => openSignIn()}
          />
        ) : page === "onboarding" ? (
          <OnboardingFlow
            reward={rewardAmount}
            initialInterests={interests}
            onOpen={claimReward}
            onBack={() => setPage("welcome")}
            onComplete={finishOnboarding}
          />
        ) : null}
        <OnboardingCodeSheet
          open={codeSheet === "open"}
          onClose={() => {
            if (codeSheet === "open") setCodeSheet("closed");
          }}
          onAccept={() => setCodeSheet("accepted")}
          onExited={() => {
            if (codeSheet !== "accepted") return;
            setCodeSheet("closed");
            setPage("onboarding");
          }}
        />
        <SignInSheet
          open={signInOpen}
          onClose={closeSignIn}
          onAppleSignIn={signInForPreview}
        />
      </div>
    </HapticsProvider>
  );
}
