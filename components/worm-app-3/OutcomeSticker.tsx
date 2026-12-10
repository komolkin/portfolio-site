"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import localFont from "next/font/local";
import { instrumentSans } from "@/lib/fonts";

const pixel = localFont({ src: "../../fonts/PressStart2P-Regular.ttf", preload: false });
const glitch = localFont({ src: "../../fonts/RubikGlitch-Regular.ttf", preload: false });

const TEXT_STICKER_STYLES = ["Bubbly", "Pixelated", "Serif", "Sans", "Weird"] as const;
const RENDERED_STICKER_STYLES = [...TEXT_STICKER_STYLES, "Heavy Metal"] as const;
export type OutcomeStickerStyle = (typeof RENDERED_STICKER_STYLES)[number];

// Keep the stored style IDs stable for positions opened before the material update.
const STICKER_MATERIALS = {
  Bubbly: { slug: "vinyl", name: "Glossy Vinyl" },
  Pixelated: { slug: "silver", name: "Glossy Silver" },
  Serif: { slug: "plasticine", name: "Plasticine" },
  Sans: { slug: "leather", name: "Leather" },
  Weird: { slug: "glass", name: "Glass" },
  "Heavy Metal": { slug: "heavy-metal", name: "Heavy Metal" },
} satisfies Record<OutcomeStickerStyle, { slug: string; name: string }>;

export function rasterStickerWord(label: string) {
  const word = label.trim().toLowerCase();
  return word === "yes" || word === "no" ? word : null;
}

export function outcomeStickerImageSrc(word: "yes" | "no", style: OutcomeStickerStyle = "Bubbly") {
  return `/worm-app-3/stickers/${word}-${STICKER_MATERIALS[style].slug}.png`;
}

export function outcomeStickerStyleName(label: string, style: OutcomeStickerStyle) {
  return rasterStickerWord(label) ? STICKER_MATERIALS[style].name : style;
}

export function outcomeStickerStylesForLabel(label: string): readonly OutcomeStickerStyle[] {
  return rasterStickerWord(label) ? RENDERED_STICKER_STYLES : TEXT_STICKER_STYLES;
}

const STICKER_FONTS = {
  Bubbly: undefined,
  Pixelated: pixel.style.fontFamily,
  Serif: "Georgia, serif",
  Sans: instrumentSans.style.fontFamily,
  Weird: glitch.style.fontFamily,
  "Heavy Metal": undefined,
} satisfies Record<OutcomeStickerStyle, string | undefined>;

export type OutcomeStickerTone = "yes" | "no" | "draw";

/** Allo-style cut sticker: soft fill + mid stroke + dark outer stroke. */
const STICKER_TONES = {
  yes: {
    fill: "#9AFFB8",
    mid: "#119B45",
    outer: "#05381C",
  },
  no: {
    fill: "#FFB0BC",
    mid: "#E01845",
    outer: "#6E0A22",
  },
  draw: {
    fill: "#F2F2F2",
    mid: "#8A8A8A",
    outer: "#333333",
  },
} as const;

const SIZE = {
  md: {
    fontSize: 24,
    nameFontSize: 14,
    nameMaxWidth: 96,
    imageHeight: 28,
    className: "text-[24px] tracking-[-0.04em]",
    outerStroke: 8,
    midStroke: 4,
  },
  lg: {
    fontSize: 42,
    nameFontSize: 27,
    nameMaxWidth: 240,
    imageHeight: 47,
    className: "text-[42px] tracking-[-0.06em]",
    outerStroke: 11,
    midStroke: 5.5,
  },
  xl: {
    fontSize: 72,
    nameFontSize: 38,
    nameMaxWidth: 248,
    imageHeight: 78,
    className: "text-[72px] tracking-[-0.07em]",
    outerStroke: 16,
    midStroke: 8,
  },
} as const;

export function outcomeStickerToneFromLabel(label: string): OutcomeStickerTone {
  const outcome = label.trim().toLowerCase();
  return outcome === "no" || outcome === "draw" ? outcome : "yes";
}

function stickerSeedHash(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 33 + seed.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

export function outcomeStickerStyleForSeed(label: string, seed: string): OutcomeStickerStyle {
  const styles = outcomeStickerStylesForLabel(label);
  return styles[stickerSeedHash(seed) % styles.length];
}

/** Stable slight sticker tilt from an id key (−7°…7°). */
export function outcomeStickerTilt(seed: string) {
  return (stickerSeedHash(seed) % 15) - 7;
}

export function OutcomeSticker({
  label,
  tone: toneProp,
  tilt = 5,
  size = "lg",
  stickerStyle = "Bubbly",
  renderIn3D = true,
  animated = false,
  className = "",
}: {
  label: string;
  tone?: OutcomeStickerTone;
  tilt?: number;
  size?: keyof typeof SIZE;
  stickerStyle?: OutcomeStickerStyle;
  renderIn3D?: boolean;
  /** Pop-in spring used when the sticker lands after trade success. */
  animated?: boolean;
  className?: string;
}) {
  const tone = STICKER_TONES[toneProp ?? outcomeStickerToneFromLabel(label)];
  const scale = SIZE[size];
  const word = renderIn3D ? rasterStickerWord(label) : null;
  const wraps = label.includes(" ");
  const imageWidth = Math.round(scale.imageHeight * (word === "yes" ? 1.94 : 1.65));
  const pixelated = stickerStyle === "Pixelated";
  const fineOutline = pixelated || stickerStyle === "Weird";
  const outlineScale = (fineOutline ? 0.55 : 1) * (wraps ? 0.6 : 1);
  const fontSize = wraps ? scale.nameFontSize : scale.fontSize;
  const sharedClass = word
    ? `relative inline-block shrink-0 select-none align-middle ${className}`
    : `relative select-none font-extrabold ${wraps ? "inline-grid text-center leading-[1.08] [overflow-wrap:anywhere]" : "inline-block leading-none"} ${scale.className} ${className}`;
  const sharedStyle = word ? { width: imageWidth, height: scale.imageHeight } : {
    fontFamily: STICKER_FONTS[stickerStyle],
    fontSize: pixelated ? fontSize * 0.64 : wraps ? fontSize : undefined,
    maxWidth: wraps ? scale.nameMaxWidth : undefined,
    letterSpacing: pixelated ? "0.04em" : undefined,
    fontWeight: fineOutline ? 400 : undefined,
    fontVariationSettings: stickerStyle === "Bubbly" ? '"ROND" 85, "wght" 850' : undefined,
  } as const;
  const strokeClass = wraps ? "relative [grid-area:1/1]" : "absolute left-0 top-0 whitespace-nowrap";

  const layers = word ? (
    <Image
      src={outcomeStickerImageSrc(word, stickerStyle)}
      alt=""
      fill
      sizes={`${imageWidth}px`}
      className="pointer-events-none object-contain"
      style={stickerStyle === "Heavy Metal" ? { filter: "brightness(1.3) saturate(1.35)" } : undefined}
      draggable={false}
    />
  ) : (
    <>
      <span
        aria-hidden
        className={`pointer-events-none ${strokeClass}`}
        style={{
          color: tone.outer,
          WebkitTextStroke: `${scale.outerStroke * outlineScale}px ${tone.outer}`,
          paintOrder: "stroke fill",
        }}
      >
        {label}
      </span>
      <span
        aria-hidden
        className={`pointer-events-none ${strokeClass}`}
        style={{
          color: tone.mid,
          WebkitTextStroke: `${scale.midStroke * outlineScale}px ${tone.mid}`,
          paintOrder: "stroke fill",
        }}
      >
        {label}
      </span>
      <span className={wraps ? "relative [grid-area:1/1]" : "relative whitespace-nowrap"} style={{ color: tone.fill }}>
        {label}
      </span>
    </>
  );

  if (!animated) {
    return (
      <span
        aria-label={label}
        role={word ? "img" : undefined}
        data-outcome-sticker
        className={`${sharedClass} origin-center`}
        style={{ ...sharedStyle, transform: `rotate(${tilt}deg)` }}
      >
        {layers}
      </span>
    );
  }

  return (
    <motion.span
      aria-label={label}
      role={word ? "img" : undefined}
      data-outcome-sticker
      initial={{ scale: 1.72, opacity: 0, rotate: tilt - 4 }}
      animate={{ scale: 1, opacity: 1, rotate: tilt }}
      exit={{ scale: 0.85, opacity: 0 }}
      transition={{
        type: "spring",
        stiffness: 460,
        damping: 16,
        mass: 0.72,
        opacity: { duration: 0.16, ease: [0.22, 1, 0.36, 1] },
      }}
      className={`${sharedClass} origin-center`}
      style={sharedStyle}
    >
      {layers}
    </motion.span>
  );
}
