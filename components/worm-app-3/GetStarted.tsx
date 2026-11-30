"use client";

import { motion } from "framer-motion";
import { useRef, useState } from "react";
import { hapticTap } from "@/lib/haptics";
import RollTypeCard from "./roll-type/RollTypeCard";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function GetStarted({ onComplete }: { onComplete: () => void }) {
  const signInRef = useRef<HTMLDialogElement>(null);
  const [identifier, setIdentifier] = useState("");
  const [signInStatus, setSignInStatus] = useState("");

  return (
    <div
      className="absolute inset-0 z-40 flex flex-col overflow-hidden bg-white"
      role="dialog"
      aria-modal="true"
      aria-label="Get started"
    >
      <div className="absolute inset-0 z-0">
        <RollTypeCard className="h-full w-full" />
      </div>

      <div className="pointer-events-none relative z-[3] mt-auto mx-auto flex w-full max-w-[430px] shrink-0 flex-col gap-3.5 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-8">
        <motion.button
          type="button"
          onClick={() => {
            hapticTap();
            onComplete();
          }}
          className="pointer-events-auto flex h-[52px] w-full origin-center items-center justify-center rounded-[18px] bg-black text-[16px] font-semibold text-white transition-transform duration-150 ease-out active:scale-[0.94]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          whileTap={{ scale: 0.94 }}
          transition={{ opacity: { duration: 0.45, delay: 0.28, ease: EASE }, scale: { duration: 0.12 } }}
        >
          Get started
        </motion.button>
        <motion.button
          type="button"
          aria-haspopup="dialog"
          className="pointer-events-auto flex h-[52px] w-full items-center justify-center rounded-[18px] text-[14px] font-semibold text-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.34 }}
          onClick={() => {
            hapticTap();
            setSignInStatus("");
            signInRef.current?.showModal();
          }}
        >
          I already have an account
        </motion.button>
        <motion.p
          className="pointer-events-auto pb-1 text-center text-[11px] leading-[1.45] text-black/40"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.4 }}
        >
          By continuing, you agree to our
          <br />
          <button type="button" className="font-semibold text-black">
            Terms of Service
          </button>{" "}
          and{" "}
          <button type="button" className="font-semibold text-black">
            Privacy Policy
          </button>
        </motion.p>
      </div>
      <dialog
        ref={signInRef}
        aria-labelledby="worm-sign-in-title"
        className="fixed inset-0 m-auto h-full max-h-none w-full max-w-none overflow-hidden border-0 bg-transparent p-0 text-[#121214] backdrop:bg-transparent md:h-[min(852px,calc(100svh-56px))] md:w-[min(393px,calc(100vw-56px))] md:rounded-[44px]"
      >
        <button
          type="button"
          aria-label="Close sign-in sheet"
          tabIndex={-1}
          className="absolute inset-0 bg-black/35"
          onClick={() => signInRef.current?.close()}
        />
        <section
          className="absolute inset-x-0 bottom-0 max-h-full overflow-y-auto rounded-t-[38px] bg-white px-5 pb-[max(2.75rem,env(safe-area-inset-bottom))] pt-2.5 motion-safe:animate-[worm-sign-in-enter_320ms_cubic-bezier(0.22,1,0.36,1)_both]"
        >
          <button
            type="button"
            aria-label="Dismiss sign-in sheet"
            className="mx-auto mb-3 grid h-6 w-14 place-items-center rounded-full"
            onClick={() => signInRef.current?.close()}
          >
            <span aria-hidden className="h-[5px] w-9 rounded-full bg-black/[0.13]" />
          </button>
          <h2 id="worm-sign-in-title" className="mb-6 text-center text-[28px] font-semibold leading-tight tracking-tight">
            Welcome back
          </h2>
          <div className="grid gap-2.5">
            <button
              type="button"
              className="flex h-14 items-center justify-center gap-3 rounded-[18px] bg-[#121214] text-[18px] font-semibold text-white transition-transform active:scale-[0.97]"
              onClick={() => setSignInStatus("Apple sign-in is unavailable in this preview.")}
            >
              <svg aria-hidden viewBox="0 0 24 24" className="size-[18px]" fill="currentColor">
                <path d="M17.1 12.3c0-2 1.7-3 1.8-3.1-1-1.5-2.6-1.7-3.2-1.7-1.4-.2-2.6.8-3.3.8-.6 0-1.7-.8-2.8-.8-1.5 0-2.9.9-3.7 2.2-1.6 2.7-.4 6.7 1.1 8.9.7 1 1.6 2.2 2.7 2.1 1.1 0 1.5-.7 2.9-.7 1.3 0 1.7.7 2.9.7 1.2 0 1.9-1.1 2.6-2.1.8-1.2 1.2-2.3 1.2-2.4-.1 0-2.2-.8-2.2-3.9ZM14.8 6.1c.6-.8 1.1-1.8 1-2.9-.9.1-2 .6-2.6 1.4-.6.6-1.1 1.7-1 2.7 1 .1 2-.5 2.6-1.2Z" />
              </svg>
              Continue with Apple
            </button>
            <button
              type="button"
              className="flex h-14 items-center justify-center gap-3 rounded-[18px] bg-[#f0f0f1] text-[18px] font-semibold transition-transform active:scale-[0.97]"
              onClick={() => setSignInStatus("Google sign-in is unavailable in this preview.")}
            >
              <svg aria-hidden viewBox="0 0 24 24" className="size-[18px]">
                <path fill="#4285F4" d="M22 12.2c0-.7-.1-1.4-.2-2.1H12v4h5.6a4.8 4.8 0 0 1-2.1 3.1v2.6h3.4c2-1.8 3.1-4.4 3.1-7.6Z" />
                <path fill="#34A853" d="M12 22c2.8 0 5.2-.9 6.9-2.2l-3.4-2.6a6 6 0 0 1-9-3.1H3v2.7a10 10 0 0 0 9 5.2Z" />
                <path fill="#FBBC05" d="M6.5 14.1a6 6 0 0 1 0-4.2V7.2H3a10 10 0 0 0 0 9.6l3.5-2.7Z" />
                <path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3 7.2l3.5 2.7A6 6 0 0 1 12 6Z" />
              </svg>
              Continue with Google
            </button>
          </div>
          <div className="my-4 flex items-center gap-3 text-[18px] text-[#9b9ba1] before:h-px before:flex-1 before:bg-black/10 after:h-px after:flex-1 after:bg-black/10">
            or
          </div>
          <form onSubmit={(event) => {
            event.preventDefault();
            setSignInStatus("Phone and email sign-in are unavailable in this preview.");
          }}>
            <input
              type="text"
              aria-label="Phone number or email"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Phone number or email"
              required
              value={identifier}
              onChange={(event) => {
                setIdentifier(event.target.value);
                setSignInStatus("");
              }}
              className="h-14 w-full rounded-[18px] bg-[#f0f0f1] px-5 text-[18px] placeholder:text-[#9b9ba1]"
            />
            {identifier.trim() && (
              <button type="submit" className="mt-2.5 h-12 w-full rounded-[18px] bg-[#121214] font-semibold text-white">
                Continue
              </button>
            )}
          </form>
          {signInStatus && <p role="status" className="mt-3 text-center text-sm text-black/65">{signInStatus}</p>}
        </section>
      </dialog>
      <style>{`
        @keyframes worm-sign-in-enter {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
