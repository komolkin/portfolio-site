"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import Image from "next/image";
import { hapticTap } from "@/lib/haptics";

export const MARKET_CARD_RADIUS = "rounded-[28px]";
export const MARKET_CARD_MEDIA_CLIP = "overflow-hidden rounded-[28px] [clip-path:inset(0_round_28px)]";
export const MARKET_MEDIA_CARD_MIN_HEIGHT = "min-h-[504px]";
export const MARKET_MEDIA_CARD = "flex flex-col bg-black px-5 pb-6 pt-5 text-white";
export const MARKET_CARD_ACTION = "flex h-[52px] origin-center select-none items-center justify-center rounded-[18px] text-[16px] font-semibold transition-[transform,background-color,box-shadow,color,opacity] duration-150 ease-out active:scale-[0.94]";
export const MARKET_LIGHT_ACTION = "bg-black/[0.06] bg-gradient-to-b from-white/[0.35] to-transparent text-black shadow-[inset_0_1px_1px_rgba(255,255,255,0.65),inset_0_-2px_0_rgba(0,0,0,0.07),0_2px_4px_rgba(0,0,0,0.09)] enabled:active:shadow-[inset_0_1px_3px_rgba(0,0,0,0.12)]";
export const MARKET_FLAT_SECONDARY_ACTION = "bg-black/[0.06] text-black enabled:hover:bg-black/[0.09] enabled:active:bg-black/[0.12] disabled:opacity-40";
const MARKET_MEDIA_ACTION_SURFACE = "bg-white/[0.06] bg-gradient-to-b from-white/[0.12] to-transparent backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.22),inset_0_-2px_0_rgba(0,0,0,0.16),0_3px_6px_rgba(0,0,0,0.16)] enabled:active:shadow-[inset_0_1px_3px_rgba(0,0,0,0.22)]";
export const MARKET_MEDIA_ACTION = `${MARKET_MEDIA_ACTION_SURFACE} text-white`;
export const MARKET_MEDIA_ACTION_MUTED = `${MARKET_MEDIA_ACTION_SURFACE} text-white/45`;
export const MARKET_SWIPE_MAX = 168;
export const MARKET_SWIPE_REVEAL_RATIO = 0.78;
export const MARKET_SWIPE_LABEL_MIN = 36;
export const MARKET_SWIPE_LABEL_MAX = 58;

export function outcomeFromOffset(offsetX: number): "Yes" | "No" | null {
  if (offsetX > 8) return "Yes";
  if (offsetX < -8) return "No";
  return null;
}

export function MarketCardHeader({
  category,
  question,
  immersive,
  thumbnail,
  heading: Heading = "h2",
  headingRef,
}: {
  category: string;
  question: string;
  immersive: boolean;
  thumbnail?: string;
  heading?: "h1" | "h2";
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  return (
    <div className="relative z-[2] flex min-w-0 items-start gap-3">
      {thumbnail && (
        <div className="relative size-[72px] shrink-0 overflow-hidden rounded-[10px]">
          <Image src={thumbnail} alt="" fill className="object-cover" sizes="72px" draggable={false} />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className={`text-[13px] font-medium ${immersive ? "text-white/65" : "text-black/40"}`}>
          {category}
        </p>
        <Heading
          ref={headingRef}
          tabIndex={headingRef ? -1 : undefined}
          className={`mt-0.5 text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] ${immersive ? "text-white" : "text-black"} ${headingRef ? "outline-none" : ""}`}
        >
          {question}
        </Heading>
      </div>
    </div>
  );
}

type MarketMediaScrimStyle = "standard" | "soft-bottom";

export function MarketMediaScrim({ style = "standard" }: { style?: MarketMediaScrimStyle }) {
  const softBottom = style === "soft-bottom";
  const bottomHeight = softBottom ? "h-[64%]" : "h-[48%]";
  return (
    <>
      {!softBottom && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-[42%] bg-gradient-to-b from-black/55 via-black/20 to-transparent"
        />
      )}
      <div
        aria-hidden
        className={`api-progressive-blur z-[1] overflow-hidden rounded-b-[28px] ${bottomHeight}`}
        data-edge="bottom"
      >
        <i />
        <i />
        <i />
        <i />
      </div>
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-[1] rounded-b-[28px] bg-gradient-to-t to-transparent ${bottomHeight} ${softBottom ? "from-black/45 via-black/20" : "from-black/55 via-black/20"}`}
      />
    </>
  );
}

export function MarketImageBg({ src, objectPosition, scrim }: { src: string; objectPosition?: string; scrim?: MarketMediaScrimStyle }) {
  const [ready, setReady] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setReady(false);
    const img = imgRef.current;
    // Cached images often skip `onLoad` after hydration — paint if already complete.
    if (img?.complete && img.naturalWidth > 0) {
      setReady(true);
      return;
    }
    // Never leave the card black if load events are swallowed.
    const fallback = window.setTimeout(() => setReady(true), 900);
    return () => window.clearTimeout(fallback);
  }, [src]);

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 bg-black ${MARKET_CARD_MEDIA_CLIP}`}
    >
      {/* Local public assets — skip next/image optimizer (query/cache edge cases). */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={src}
        alt=""
        style={{ objectPosition }}
        className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ease-out ${
          ready ? "opacity-100" : "opacity-0"
        }`}
        decoding="async"
        fetchPriority="high"
        draggable={false}
        onLoad={() => setReady(true)}
        onError={() => setReady(true)}
      />
      <div
        className={`transition-opacity duration-500 ease-out ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      >
        <MarketMediaScrim style={scrim} />
      </div>
    </div>
  );
}

function VolumeIcon({ muted }: { muted: boolean }) {
  if (muted) {
    return (
      <svg viewBox="0 0 24 24" className="size-6" fill="none" aria-hidden>
        <path
          d="M4 9h3.2L12 5v14l-4.8-4H4V9Z"
          fill="currentColor"
        />
        <path
          d="M16 9.5l4.5 4.5M20.5 9.5 16 14"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" aria-hidden>
      <path
        d="M4 9h3.2L12 5v14l-4.8-4H4V9Z"
        fill="currentColor"
      />
      <path
        d="M15 8.5a4.2 4.2 0 0 1 0 7M17.4 6.2a7.2 7.2 0 0 1 0 11.6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MarketVideoBg({
  src,
  poster,
  active = true,
  showSoundControl = true,
  scrim,
}: {
  src: string;
  poster: string;
  active?: boolean;
  showSoundControl?: boolean;
  scrim?: MarketMediaScrimStyle;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  const [muted, setMuted] = useState(true);
  const playing = active && inView;

  useEffect(() => {
    setReady(false);
    setMuted(true);
  }, [src]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.35)),
      { threshold: [0, 0.35, 0.6] },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) setMuted(true);
  }, [playing]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = muted;
    video.defaultMuted = muted;
    video.playsInline = true;
    video.loop = true;

    if (video.readyState >= 2) setReady(true);

    const restart = () => {
      try {
        video.currentTime = 0;
      } catch {
        /* ignore */
      }
      if (playing) void video.play().catch(() => {});
    };

    const onTimeUpdate = () => {
      if (!playing) return;
      const { duration, currentTime } = video;
      if (!Number.isFinite(duration) || duration <= 0) return;
      if (currentTime >= duration - 0.12) restart();
    };

    video.addEventListener("ended", restart);
    video.addEventListener("timeupdate", onTimeUpdate);

    if (playing) void video.play().catch(() => {});
    else video.pause();

    return () => {
      video.removeEventListener("ended", restart);
      video.removeEventListener("timeupdate", onTimeUpdate);
    };
  }, [playing, muted]);

  return (
    <>
      <div
        ref={rootRef}
        className={`pointer-events-none absolute inset-0 z-[1] bg-black ${MARKET_CARD_MEDIA_CLIP}`}
      >
        <Image
          src={poster}
          alt=""
          fill
          sizes="(max-width: 430px) 90vw, 390px"
          className="object-cover"
          draggable={false}
        />
        <video
          ref={videoRef}
          aria-hidden
          className={`absolute inset-0 size-full object-cover [transform:translateZ(0)] transition-opacity duration-500 ease-out ${
            ready ? "opacity-100" : "opacity-0"
          }`}
          src={src}
          poster={poster}
          muted={muted}
          loop
          playsInline
          preload="auto"
          controls={false}
          disablePictureInPicture
          disableRemotePlayback
          onLoadedData={() => setReady(true)}
        />
        <MarketMediaScrim style={scrim} />
      </div>
      {showSoundControl && <button
        type="button"
        disabled={!active}
        aria-label={muted ? "Unmute video" : "Mute video"}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={(event) => {
          event.stopPropagation();
          hapticTap();
          setMuted((prev) => !prev);
        }}
        className="pointer-events-auto absolute right-4 top-1/2 z-[3] grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/[0.06] text-white backdrop-blur-md transition-transform duration-150 ease-out active:scale-[0.94]"
      >
        <VolumeIcon muted={muted} />
      </button>}
    </>
  );
}
