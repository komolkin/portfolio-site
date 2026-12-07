"use client";

import { useEffect, useRef, useState } from "react";
import { hapticTap, unlockHaptics } from "@/lib/haptics";
import { playPress } from "@/lib/sfx";
import { syncWormAppHeight } from "@/lib/wormAppHeight";
import GetStarted from "./GetStarted";
import HapticsProvider from "./HapticsProvider";
import MainFeed from "./MainFeed";
import OnboardingFlow from "./OnboardingFlow";
import SignInSheet from "./SignInSheet";
import { INTEREST_IDS, type Interest } from "./onboardingTopics";
import { applyWormAppIcon, isWormAppIcon, WORM_APP_ICON_KEY, type WormAppIcon } from "./appIcons";

const BG = "#E8E8E8";
const STAGE = "#121214";
const ONBOARDING_KEY = "worm-app-3:onboarding-interests";
const SHOW_ONBOARDING = false;

export default function WormApp3Shell() {
  const [page, setPage] = useState<"welcome" | "onboarding" | "feed" | null>(SHOW_ONBOARDING ? null : "feed");
  const [interests, setInterests] = useState<Interest[]>([]);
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
    setPage("feed");
    closeSignIn();
    onSuccess?.();
  };

  function completeOnboarding(selected: Interest[]) {
    setInterests(selected);
    setPage("feed");
    try {
      localStorage.setItem(ONBOARDING_KEY, JSON.stringify(selected));
    } catch {
      // Preferences still apply for the current session.
    }
  }

  function resetOnboarding() {
    setIsSignedIn(false);
    setInterests([]);
    setPage(SHOW_ONBOARDING ? "welcome" : "feed");
    try {
      localStorage.removeItem(ONBOARDING_KEY);
    } catch {
      // Preferences are still cleared for the current session.
    }
  }

  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(ONBOARDING_KEY) ?? "null");
      if (Array.isArray(stored)) {
        setInterests(INTEREST_IDS.filter((interest) => stored.includes(interest)));
        setPage("feed");
        return;
      }
    } catch {
      // Use default interests when preferences are unavailable.
    }
    if (SHOW_ONBOARDING) setPage("welcome");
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
            appIcon={appIcon}
            onChooseAppIcon={chooseAppIcon}
            onOpenSignIn={openSignIn}
            onSignOut={() => setIsSignedIn(false)}
            onResetOnboarding={SHOW_ONBOARDING ? resetOnboarding : undefined}
          />
        ) : page === "onboarding" ? (
          <OnboardingFlow onComplete={completeOnboarding} onBack={() => setPage("welcome")} />
        ) : page === "welcome" ? (
          <GetStarted
            onStart={() => setPage("onboarding")}
            onSignIn={() => openSignIn()}
          />
        ) : null}
        <SignInSheet
          open={signInOpen}
          onClose={closeSignIn}
          onAppleSignIn={signInForPreview}
        />
      </div>
    </HapticsProvider>
  );
}
