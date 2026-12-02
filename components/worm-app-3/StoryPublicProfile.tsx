"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { SheetBackIcon } from "@/components/playground/projects/api/ui";
import { OutcomeSticker } from "./OutcomeSticker";
import ProfileFollowSheet, { type FollowListKind, type FollowListPerson } from "./ProfileFollowSheet";
import TopToast, { useTopToast } from "./TopToast";
import { predictionDollars } from "./marketActivity";

const counts = new Intl.NumberFormat("en-US");

export type PublicPrediction = {
  id: string;
  question: string;
  image: string;
  outcome: "Yes" | "No";
  stake: number;
  value: number;
};

export default function StoryPublicProfile({
  name,
  avatar,
  followers,
  following,
  isFollowing,
  predictions,
  onToggleFollow,
  onBack,
  backLabel = "Back to story",
}: {
  name: string;
  avatar: string | null;
  followers: readonly FollowListPerson[];
  following: readonly FollowListPerson[];
  isFollowing: boolean;
  predictions: PublicPrediction[];
  onToggleFollow: () => void;
  onBack: () => void;
  backLabel?: string;
}) {
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const { message, showToast } = useTopToast();
  const [followList, setFollowList] = useState<FollowListKind | null>(null);

  useLayoutEffect(() => {
    backButtonRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="flex h-full min-h-0 flex-col text-black">
      <header className="relative flex h-11 shrink-0 items-center justify-center">
        <button
          ref={backButtonRef}
          type="button"
          aria-label={backLabel}
          onClick={onBack}
          className="absolute left-0 grid size-10 place-items-center rounded-full bg-black/[0.06] transition-transform active:scale-95"
        >
          <SheetBackIcon className="size-5" />
        </button>
        <p className="text-[17px] font-semibold">Profile</p>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[max(24px,env(safe-area-inset-bottom))]">
        <div className="-mx-4 border-b border-black/[0.08] px-4 pb-5 pt-4">
          <div className="flex items-start justify-between gap-3">
            {avatar ? (
              <Image src={avatar} alt="" width={76} height={76} className="size-[76px] rounded-full object-cover" />
            ) : (
              <span aria-hidden="true" className="grid size-[76px] place-items-center rounded-full bg-black/[0.06] text-2xl font-semibold">{name[0]}</span>
            )}
            <button
              type="button"
              aria-pressed={isFollowing}
              onClick={() => {
                onToggleFollow();
                showToast(`${isFollowing ? "Unfollowed" : "Followed"} ${name.toLowerCase()}`);
              }}
              className={`h-[42px] min-w-[104px] rounded-[15px] px-4 text-[15px] font-semibold transition-[background-color,color,transform] motion-safe:active:scale-95 ${isFollowing ? "bg-black/[0.08] text-black" : "bg-black text-white"}`}
            >
              {isFollowing ? "Following" : "Follow"}
            </button>
          </div>
          <h1 className="mt-4 text-[34px] font-semibold leading-tight tracking-tight">{name.toLowerCase()}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[18px] tabular-nums text-black/50">
            <button type="button" aria-haspopup="dialog" onClick={() => setFollowList("followers")} className="transition-transform active:scale-95">
              <span className="font-semibold text-black">{counts.format(followers.length)}</span> Followers
            </button>
            <button type="button" aria-haspopup="dialog" onClick={() => setFollowList("following")} className="transition-transform active:scale-95">
              <span className="font-semibold text-black">{counts.format(following.length)}</span> Following
            </button>
          </div>
        </div>
        <section aria-labelledby="worm-story-profile-predictions" className="pt-5">
          <h2 id="worm-story-profile-predictions" className="mb-3 text-lg font-semibold">Predictions</h2>
          <ul className="space-y-2">
            {predictions.map((prediction) => (
              <li key={prediction.id} className="flex items-center gap-3 rounded-[18px] bg-white/75 p-3">
                <Image src={prediction.image} alt="" width={52} height={52} className="size-[52px] shrink-0 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-semibold leading-tight">{prediction.question}</p>
                  <p className="mt-1 text-xs tabular-nums text-black/55">
                    {predictionDollars.format(prediction.stake)} → {predictionDollars.format(prediction.value)}
                  </p>
                </div>
                <OutcomeSticker label={prediction.outcome} size="md" />
              </li>
            ))}
          </ul>
        </section>
      </div>
      <TopToast message={message} />
      <ProfileFollowSheet
        kind={followList}
        people={followList === "following" ? following : followers}
        onClose={() => setFollowList(null)}
        followingEmptyText={`${name} isn’t following anyone yet.`}
      />
    </div>
  );
}
