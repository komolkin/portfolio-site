"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { allo } from "@/lib/fonts";
import CloseIcon from "./CloseIcon";
import ShareIcon from "./ShareIcon";
import type { MarketScreenMarket, MarketScreenPick } from "./MarketScreen";
import { makeMarketShareCards, MARKET_SHARE_FORMATS, SHARED_MARKET_PARAM, type MarketShareCard } from "./marketShareCards";

type Preview = MarketShareCard & { url: string };

function previewWidth({ width, height }: { width: number; height: number }) {
  return `min(calc(100cqw - 76px), 330px, calc((100cqh - 24px) * ${width / height}))`;
}

function ShareAction({ label, onClick, disabled, children }: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex min-w-0 flex-col items-center gap-2 text-center text-sm font-medium text-black/70 outline-offset-4 enabled:active:scale-95 disabled:opacity-40 motion-safe:transition-transform"
    >
      <span className="grid size-12 place-items-center rounded-full bg-black/[0.06] text-black ring-1 ring-inset ring-black/[0.04]">
        {children}
      </span>
      {label}
    </button>
  );
}

export default function MarketShareScreen({ market, pick, ready, onBack }: {
  market: MarketScreenMarket;
  pick: MarketScreenPick;
  ready: boolean;
  onBack: () => void;
}) {
  // Keep the export and its preview consistent while market data changes behind the share view.
  const [snapshot] = useState(() => ({ market, pick }));
  const [previews, setPreviews] = useState<Preview[]>([]);
  const [active, setActive] = useState(0);
  const [generationFailed, setGenerationFailed] = useState(false);
  const [notice, setNotice] = useState("");
  const [manualLink, setManualLink] = useState("");
  const carouselRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    backRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!ready) return;
    let mounted = true;
    let urls: string[] = [];
    void makeMarketShareCards(snapshot.market, snapshot.pick, allo.style.fontFamily)
      .then((cards) => {
        if (!mounted) return;
        urls = cards.map(({ file }) => URL.createObjectURL(file));
        setPreviews(cards.map((card, index) => ({ ...card, url: urls[index] })));
      })
      .catch(() => {
        if (mounted) setGenerationFailed(true);
      });
    return () => {
      mounted = false;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [ready, snapshot]);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    const onScroll = () => {
      const center = carousel.getBoundingClientRect().left + carousel.clientWidth / 2;
      let closest = 0;
      let smallestDistance = Infinity;
      Array.from(carousel.children).forEach((card, index) => {
        const { left, width } = card.getBoundingClientRect();
        const distance = Math.abs(left + width / 2 - center);
        if (distance < smallestDistance) {
          closest = index;
          smallestDistance = distance;
        }
      });
      setActive(closest);
    };

    carousel.addEventListener("scroll", onScroll, { passive: true });
    return () => carousel.removeEventListener("scroll", onScroll);
  }, []);

  function goToCard(index: number) {
    const carousel = carouselRef.current;
    const card = carousel?.children[index];
    if (!carousel || !card) return;
    const { left, width } = card.getBoundingClientRect();
    carousel.scrollTo({
      left: carousel.scrollLeft + left + width / 2 - carousel.getBoundingClientRect().left - carousel.clientWidth / 2,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }

  function marketLink() {
    const url = new URL("/worm-app-3", window.location.origin);
    url.searchParams.set(SHARED_MARKET_PARAM, snapshot.market.id);
    return url.href;
  }

  async function copyLink() {
    const url = marketLink();
    try {
      await navigator.clipboard.writeText(url);
      setManualLink("");
      setNotice("Link copied");
    } catch {
      setManualLink(url);
      setNotice("Select the link to copy it.");
    }
  }

  function saveImage() {
    const preview = previews[active];
    if (!preview) return;
    const link = document.createElement("a");
    link.href = preview.url;
    link.download = preview.file.name;
    document.body.append(link);
    link.click();
    link.remove();
    setNotice("Image download started");
  }

  async function shareImage() {
    const preview = previews[active];
    if (!preview) return;
    if (typeof navigator.share !== "function" || !navigator.canShare?.({ files: [preview.file] })) {
      saveImage();
      return;
    }

    try {
      await navigator.share({ files: [preview.file] });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setNotice("Couldn’t share the image. Try Save image.");
      }
    }
  }

  return (
    <section
      aria-label="Share market"
      data-no-sheet-drag
      className="flex h-full flex-col overflow-y-auto bg-white pb-[max(18px,env(safe-area-inset-bottom,0px))] text-black [scrollbar-width:none]"
    >
      <span aria-hidden className="mx-auto mt-2 h-1.5 w-11 shrink-0 rounded-full bg-black/15" />
      <header className="relative shrink-0 px-14 pb-2 pt-5 text-center">
        <button
          ref={backRef}
          type="button"
          onClick={onBack}
          aria-label="Back to market"
          className="absolute left-4 top-4 grid size-10 place-items-center rounded-full bg-black/[0.06] outline-offset-2 motion-safe:transition-transform motion-safe:active:scale-95"
        >
          <CloseIcon className="size-4" />
        </button>
        <h2 className="text-[22px] font-semibold tracking-tight">Share market</h2>
      </header>

      <div className="relative min-h-[170px] min-w-0 flex-1 [container-type:size]">
        <div
          ref={carouselRef}
          role="region"
          aria-label="Share card previews"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            goToCard(Math.max(0, Math.min(MARKET_SHARE_FORMATS.length - 1, active + (event.key === "ArrowRight" ? 1 : -1))));
          }}
          className="absolute inset-0 flex snap-x snap-mandatory items-center gap-4 overflow-x-auto overscroll-x-contain outline-offset-[-4px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{
            paddingInlineStart: `calc((100cqw - ${previewWidth(MARKET_SHARE_FORMATS[0])}) / 2)`,
            paddingInlineEnd: `calc((100cqw - ${previewWidth(MARKET_SHARE_FORMATS[MARKET_SHARE_FORMATS.length - 1])}) / 2)`,
          }}
        >
          {MARKET_SHARE_FORMATS.map((format, index) => {
            const preview = previews[index];
            return (
              <div
                key={format.id}
                aria-hidden={active !== index}
                className="grid min-w-0 shrink-0 snap-center place-items-center overflow-hidden rounded-[22px] bg-[#F3F3F3] shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
                style={{ width: previewWidth(format), aspectRatio: `${format.width} / ${format.height}` }}
              >
                {preview ? (
                  // An object URL points directly at the same PNG used for save and share.
                  <motion.img
                    src={preview.url}
                    alt={`${format.label} share card for ${snapshot.pick.title}`}
                    width={format.width}
                    height={format.height}
                    draggable={false}
                    className="block h-auto w-full select-none"
                    initial={reducedMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                  />
                ) : (
                  generationFailed && (
                    <p className="px-4 text-center text-sm text-black/65">Couldn’t generate this card.</p>
                  )
                )}
              </div>
            );
          })}
        </div>
      </div>

      <footer className="shrink-0 px-4 pt-2">
        <div className="flex justify-center" role="group" aria-label="Card format">
          {MARKET_SHARE_FORMATS.map(({ id, label }, index) => (
            <button
              key={id}
              type="button"
              aria-label={label}
              aria-pressed={index === active}
              onClick={() => goToCard(index)}
              className="group grid h-8 w-6 place-items-center rounded-full outline-offset-[-3px]"
            >
              <span
                aria-hidden
                className="size-2 rounded-full bg-black/25 group-aria-pressed:bg-black"
                style={{ translate: `${((MARKET_SHARE_FORMATS.length - 1) / 2 - index) * 5}px` }}
              />
            </button>
          ))}
        </div>
        <div className="mx-auto mt-3 grid max-w-[315px] grid-cols-3 gap-2">
          <ShareAction label="Copy link" onClick={copyLink}>
            <svg aria-hidden className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 13a4 4 0 0 0 5.7.3l3.3-3.3a4 4 0 0 0-5.7-5.7l-1.7 1.7m2.4 5a4 4 0 0 0-5.7-.3L5 14a4 4 0 0 0 5.7 5.7l1.7-1.7" />
            </svg>
          </ShareAction>
          <ShareAction label="Save image" onClick={saveImage} disabled={!previews[active]}>
            <svg aria-hidden className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
            </svg>
          </ShareAction>
          <ShareAction label="Share image" onClick={shareImage} disabled={!previews[active]}>
            <ShareIcon />
          </ShareAction>
        </div>
        {manualLink && (
          <input
            aria-label="Market link"
            value={manualLink}
            readOnly
            onFocus={(event) => event.currentTarget.select()}
            className="mt-3 w-full rounded-lg bg-black/[0.06] px-3 py-2 text-sm text-black"
          />
        )}
        <p role="status" className="mt-2 min-h-4 text-center text-xs text-black/60">
          {notice || (!previews.length && !generationFailed ? "Preparing share cards…" : "")}
        </p>
      </footer>
    </section>
  );
}
