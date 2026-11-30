"use client";

import { useEffect, useRef, useState } from "react";
import { hapticTap, unlockHaptics } from "@/lib/haptics";
import { playPress } from "@/lib/sfx";
import { syncWormAppHeight } from "@/lib/wormAppHeight";
import AddToHomescreenSheet from "./AddToHomescreenSheet";
import GetStarted from "./GetStarted";
import HapticsProvider from "./HapticsProvider";
import MainFeed from "./MainFeed";
import OnboardingFlow from "./OnboardingFlow";
import SignInSheet from "./SignInSheet";
import { INTEREST_IDS, type Interest } from "./onboardingTopics";

const BG = "#E8E8E8";
const STAGE = "#121214";
const ONBOARDING_KEY = "worm-app-3:onboarding-interests";

export default function WormApp3Shell() {
  const [page, setPage] = useState<"welcome" | "onboarding" | "feed" | null>(null);
  const [interests, setInterests] = useState<Interest[]>([]);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const [homescreenOpen, setHomescreenOpen] = useState(false);
  const onSignInSuccess = useRef<(() => void) | undefined>(undefined);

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
    setPage("welcome");
    try {
      localStorage.removeItem(ONBOARDING_KEY);
    } catch {
      // The welcome screen still opens when storage is unavailable.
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
      // A missing or unreadable preference starts at the welcome screen.
    }
    setPage("welcome");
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
            onOpenSignIn={openSignIn}
            onSignOut={() => setIsSignedIn(false)}
            onResetOnboarding={resetOnboarding}
          />
        ) : page === "onboarding" ? (
          <OnboardingFlow onComplete={completeOnboarding} onBack={() => setPage("welcome")} />
        ) : page === "welcome" ? (
          <GetStarted
            onStart={() => setPage("onboarding")}
            onAddToHomescreen={() => {
              hapticTap();
              setHomescreenOpen(true);
            }}
          />
        ) : null}
        <AddToHomescreenSheet open={homescreenOpen} onClose={() => setHomescreenOpen(false)} />
        <SignInSheet
          open={signInOpen}
          onClose={closeSignIn}
          onAppleSignIn={signInForPreview}
        />
      </div>
    </HapticsProvider>
  );
}
