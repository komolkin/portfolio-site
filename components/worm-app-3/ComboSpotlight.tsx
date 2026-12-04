"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import ComboFeedCard, { type ComboFeedPick } from "./ComboFeedCard";
import { CardSwap } from "./CardSwap";

const SLIDE_DURATION = 8;
const CONTROL_CLASS = "grid size-10 place-items-center rounded-full bg-black/[0.06] text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-black";

export type ComboSpotlightCard = {
  id: string;
  title: string;
  image: string;
  video?: string;
  picks: readonly ComboFeedPick[];
};

function SlideVideo({ src, playing }: { src: string; playing: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [hasPlayed, setHasPlayed] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (playing) void video.play().catch(() => {});
    else video.pause();
  }, [playing]);

  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      disablePictureInPicture
      disableRemotePlayback
      preload="metadata"
      onPlaying={() => setHasPlayed(true)}
      onError={() => setHasPlayed(false)}
      className={`absolute inset-0 size-full object-cover motion-safe:transition-opacity motion-safe:duration-150 ${hasPlayed ? "opacity-100" : "opacity-0"}`}
    />
  );
}

export default function ComboSpotlight({
  cards,
  covered,
  isAdded,
  onAdd,
}: {
  cards: readonly ComboSpotlightCard[];
  covered: boolean;
  isAdded: (card: ComboSpotlightCard) => boolean;
  onAdd: (card: ComboSpotlightCard) => void;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(false);
  const [paused, setPaused] = useState<boolean | null>(null);
  const [focused, setFocused] = useState(false);
  const reducedMotion = useReducedMotion();
  const userPaused = paused ?? Boolean(reducedMotion);
  const ready = visible && pageVisible && !covered;
  const playing = ready && !userPaused && !focused;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.35));
    }, { threshold: [0, 0.35] });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateVisibility = () => setPageVisible(!document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  return (
    <section
      ref={rootRef}
      aria-label="Featured combos"
      aria-roledescription="carousel"
      onFocusCapture={(event) => {
        if (event.target.matches(":focus-visible")) setFocused(true);
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <CardSwap
        cards={cards}
        auto={playing}
        every={SLIDE_DURATION}
        renderCard={(card, front) => (
          <ComboFeedCard
            title={card.title}
            image={card.image}
            picks={card.picks}
            video={front && card.video && !reducedMotion ? <SlideVideo src={card.video} playing={playing} /> : null}
            added={isAdded(card)}
            front={front}
            onAdd={() => onAdd(card)}
          />
        )}
        controls={(
          <button
            type="button"
            data-csw-playback
            aria-label={userPaused ? "Play combo slideshow" : "Pause combo slideshow"}
            aria-keyshortcuts="ArrowRight"
            onClick={() => {
              setPaused(!userPaused);
              setFocused(false);
            }}
            className={`csw-controls absolute bottom-5 right-0 ${CONTROL_CLASS}`}
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 fill-current">
              {userPaused ? <path d="M5 3l8 5-8 5V3Z" /> : <path d="M4.5 3h2.25v10H4.5V3Zm4.75 0h2.25v10H9.25V3Z" />}
            </svg>
          </button>
        )}
      />
    </section>
  );
}
