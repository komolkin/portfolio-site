"use client";

import { useEffect, useRef, useState } from "react";
import { hapticTap, unlockHaptics } from "@/lib/haptics";
import { playPress } from "@/lib/sfx";
import { syncWormAppHeight } from "@/lib/wormAppHeight";
import GetStarted from "./GetStarted";
import HapticsProvider from "./HapticsProvider";
import MainFeed from "./MainFeed";
import SignInSheet from "./SignInSheet";

const BG = "#E8E8E8";
const STAGE = "#121214";

export default function WormApp3Shell() {
  const [started, setStarted] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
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
    setStarted(true);
    closeSignIn();
    onSuccess?.();
  };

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
        style={{ backgroundColor: BG }}
        onPointerDown={unlockHaptics}
        onClickCapture={(event) => {
          if (!(event.target instanceof Element)) return;
          const control = event.target.closest("button, a[href], [role='button']");
          if (!control || control.matches(":disabled, [aria-disabled='true'], [data-custom-click-sound]")) return;
          playPress();
        }}
      >
        {started ? (
          <MainFeed
            isSignedIn={isSignedIn}
            onOpenSignIn={openSignIn}
            onSignOut={() => setIsSignedIn(false)}
            onResetOnboarding={() => {
              setIsSignedIn(false);
              setStarted(false);
            }}
          />
        ) : (
          <GetStarted onComplete={() => setStarted(true)} onSignIn={() => openSignIn()} />
        )}
        <SignInSheet
          open={signInOpen}
          onClose={closeSignIn}
          onAppleSignIn={signInForPreview}
        />
      </div>
    </HapticsProvider>
  );
}
