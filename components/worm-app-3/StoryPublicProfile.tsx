"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { SheetBackIcon } from "@/components/playground/projects/api/ui";
import { OutcomeSticker } from "./OutcomeSticker";

export type PublicPrediction = {
  id: string;
  question: string;
  image: string;
  outcome: "Yes" | "No";
};

export default function StoryPublicProfile({
  name,
  avatar,
  predictions,
  onBack,
}: {
  name: string;
  avatar: string;
  predictions: PublicPrediction[];
  onBack: () => void;
}) {
  const backButtonRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    backButtonRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="flex h-full min-h-0 flex-col text-black">
      <header className="relative flex h-11 shrink-0 items-center justify-center">
        <button
          ref={backButtonRef}
          type="button"
          aria-label="Back to story"
          onClick={onBack}
          className="absolute left-0 grid size-10 place-items-center rounded-full bg-black/[0.06] transition-transform active:scale-95"
        >
          <SheetBackIcon className="size-5" />
        </button>
        <p className="text-[17px] font-semibold">Profile</p>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[max(24px,env(safe-area-inset-bottom))]">
        <div className="-mx-4 border-b border-black/[0.08] px-4 pb-5 pt-4">
          <Image src={avatar} alt="" width={76} height={76} className="size-[76px] rounded-full object-cover" />
          <h1 className="mt-4 text-[34px] font-semibold leading-tight tracking-tight">@{name.toLowerCase()}</h1>
        </div>
        <section aria-labelledby="worm-story-profile-predictions" className="pt-5">
          <h2 id="worm-story-profile-predictions" className="mb-3 text-lg font-semibold">Predictions</h2>
          <ul className="space-y-2">
            {predictions.map((prediction) => (
              <li key={prediction.id} className="flex items-center gap-3 rounded-[18px] bg-white/75 p-3">
                <Image src={prediction.image} alt="" width={52} height={52} className="size-[52px] shrink-0 rounded-lg object-cover" />
                <p className="min-w-0 flex-1 text-sm font-semibold leading-tight">{prediction.question}</p>
                <OutcomeSticker label={prediction.outcome} size="md" />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
