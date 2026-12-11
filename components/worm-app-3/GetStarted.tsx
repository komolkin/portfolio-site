"use client";

import { motion } from "framer-motion";
import { hapticTap } from "@/lib/haptics";
import { outcomeStickerImageSrc } from "./OutcomeSticker";
import RollTypeCard from "./roll-type/RollTypeCard";

const EASE = [0.22, 1, 0.36, 1] as const;
const WORD_IMAGES = {
  Yes: outcomeStickerImageSrc("yes", "Pixelated"),
  no: outcomeStickerImageSrc("no", "Heavy Metal"),
};

export default function GetStarted({
  onStart,
  onSignIn,
}: {
  onStart: () => void;
  onSignIn: () => void;
}) {
  return (
    <div
      className="absolute inset-0 z-40 flex flex-col overflow-hidden bg-white"
      role="dialog"
      aria-modal="true"
      aria-label="Get started"
    >
      <div className="absolute inset-0 z-0">
        <RollTypeCard className="h-full w-full" wordImages={WORD_IMAGES} />
      </div>

      <div className="pointer-events-none relative z-[3] mt-auto mx-auto flex w-full max-w-[430px] shrink-0 flex-col gap-3.5 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-8">
        <motion.button
          type="button"
          aria-haspopup="dialog"
          onClick={() => {
            hapticTap();
            onStart();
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
          className="pointer-events-auto flex h-[52px] w-full items-center justify-center rounded-[18px] text-[16px] font-semibold text-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.34 }}
          onClick={onSignIn}
        >
          I already have an account
        </motion.button>
      </div>
    </div>
  );
}
