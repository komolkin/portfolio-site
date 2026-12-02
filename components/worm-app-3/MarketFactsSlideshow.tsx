"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { pushTextWords, StreamingWords, type StreamingWord } from "@/components/StreamingWords";
import { CardSwap } from "./CardSwap";
import type { Market } from "./markets";

const SLIDE_DURATION = 8;
const COUNT_RANGE = 6;
const CONTROL_CLASS = "grid size-10 place-items-center rounded-full bg-black/[0.06] text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-black";

export type MarketFactSlide = {
  market: Market;
  title: string;
  image: string;
  video?: string;
};

function SlideCount({ percent, ready }: { percent: number; ready: boolean }) {
  const count = useMotionValue(Math.max(0, percent - COUNT_RANGE));
  const roundedCount = useTransform(count, (value) => Math.round(value));

  useEffect(() => {
    if (!ready || count.get() === percent) return;
    const animation = animate(count, percent, {
      duration: 0.75,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => animation.stop();
  }, [count, percent, ready]);

  return <motion.span>{roundedCount}</motion.span>;
}

function SlideVideo({ src, playing, objectPosition }: { src: string; playing: boolean; objectPosition?: string }) {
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
      style={{ objectPosition }}
      className={`absolute inset-0 size-full object-cover motion-safe:transition-opacity motion-safe:duration-150 ${hasPlayed ? "opacity-100" : "opacity-0"}`}
    />
  );
}

export default function MarketFactsSlideshow({
  slides,
  covered,
  onOpenMarket,
}: {
  slides: readonly MarketFactSlide[];
  covered: boolean;
  onOpenMarket: (market: Market) => void;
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
      aria-label="Market facts"
      aria-roledescription="carousel"
      onFocusCapture={(event) => {
        if (event.target.matches(":focus-visible")) setFocused(true);
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <CardSwap
        cards={slides.map((slide) => ({ ...slide, id: slide.market.id }))}
        auto={playing}
        every={SLIDE_DURATION}
        cardAction={{
          label: ({ market, title }) => `Open market: ${title}, ${market.yesPercent}% chance`,
          open: ({ market }) => onOpenMarket(market),
        }}
        renderCard={({ market, title, image, video }, front) => {
          const words: StreamingWord[] = [];
          if (front) pushTextWords(words, market.id, title, { current: 0 });
          return (
            <>
              <div aria-hidden="true" className="pointer-events-none absolute inset-[3px] overflow-hidden rounded-[17px] bg-neutral-900 [clip-path:inset(0_round_17px)]">
                <Image
                  src={image}
                  alt=""
                  fill
                  loading="eager"
                  sizes="208px"
                  className="csw-photo"
                  style={{ objectPosition: market.imagePosition }}
                  draggable={false}
                />
                {front && video && !reducedMotion && (
                  <SlideVideo src={video} playing={playing} objectPosition={market.imagePosition} />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />
                <div className="absolute inset-x-0 bottom-4 px-3 text-white">
                  <p className="mb-1.5 text-[40px] font-semibold leading-none tracking-tight tabular-nums">
                    {front && !reducedMotion ? <SlideCount percent={market.yesPercent} ready={ready} /> : market.yesPercent}%
                  </p>
                  <p className="text-[14px] font-semibold leading-tight">
                    {front ? <StreamingWords words={words} wordClassName="inline-block whitespace-pre" /> : title}
                  </p>
                </div>
              </div>
            </>
          );
        }}
        renderControls={(swap) => (
          <div className="csw-controls absolute bottom-5 right-0 flex gap-1">
            <button
              type="button"
              aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
              onClick={() => {
                setPaused(!userPaused);
                setFocused(false);
              }}
              className={CONTROL_CLASS}
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 fill-current">
                {userPaused ? <path d="M5 3l8 5-8 5V3Z" /> : <path d="M4.5 3h2.25v10H4.5V3Zm4.75 0h2.25v10H9.25V3Z" />}
              </svg>
            </button>
            <button type="button" aria-label="Next spotlight card" onClick={swap} className={CONTROL_CLASS}>
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-5">
                <path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        )}
      />
    </section>
  );
}
