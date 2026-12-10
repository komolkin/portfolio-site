"use client";

import { animate, motion, useDragControls, useMotionValue, useReducedMotion, useTransform, type PanInfo } from "framer-motion";
import { GlimmScope, type GlimmScopeHandle } from "glimm/react";
import Image from "next/image";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { positionSuccessSweep } from "@/components/playground/projects/api/PositionSuccess";
import { allo } from "@/lib/fonts";
import { MARKET_CARD_ACTION, MARKET_MEDIA_ACTION } from "./MarketCardPresentation";
import { CASH_OUT_FOOTER_FONT, CASH_OUT_RETURN_COLOR, CASH_OUT_SHARE_SIZE, SHARE_WORDMARK, cashOutReturnLabel, makeCashOutShareCard, type CashOutResult } from "./marketShareCards";
import { cashOutBackgrounds, createCashOutShader } from "./cashOutShareBackgrounds";
import { SHEET_ENTER_SPRING, SHEET_EXIT_TRANSITION } from "./sheetMotion";

type Preview = { file: File; url: string; foregroundUrl: string; result: CashOutResult };
const sharePhrases = ["Called it!", "Nailed it!", "Told you so!", "Right on cue.", "Good call."] as const;
const cardGap = 8;
const sideCardScale = 0.88;
const shaderPreviewSize = { width: 144, height: 180 };
const shaderCycleMs = 18000;
const shaderFrameMs = 1000 / 24;
const cardFrame = { aspectRatio: `${CASH_OUT_SHARE_SIZE.width} / ${CASH_OUT_SHARE_SIZE.height}` };
const cardActionClass = `${MARKET_CARD_ACTION} ${MARKET_MEDIA_ACTION} min-w-0 flex-1 disabled:opacity-40 disabled:active:scale-100`;

function wrapCardIndex(index: number) {
  return (index + sharePhrases.length) % sharePhrases.length;
}

function ShareCardArt({ result, index, preview, animated }: {
  result: CashOutResult;
  index: number;
  preview?: Preview;
  animated: boolean;
}) {
  const phrase = sharePhrases[index];
  const returnLabel = cashOutReturnLabel(result);
  const background = cashOutBackgrounds[index];
  const content = preview?.result === result ? (
      <Image
        src={animated ? preview.foregroundUrl : preview.url}
        alt={`Worm · ${result.title} · ${phrase} · ${result.outcome} · ${returnLabel}`}
        width={CASH_OUT_SHARE_SIZE.width}
        height={CASH_OUT_SHARE_SIZE.height}
        unoptimized
        loading="eager"
        draggable={false}
        className="relative size-full"
      />
  ) : (
    <div className="relative flex h-full flex-col justify-between gap-2 p-6">
      <p className="line-clamp-4 text-lg font-semibold leading-snug">{result.title}</p>
      <p
        className="absolute inset-x-6 top-1/2 -translate-y-1/2 text-center text-[38px] font-bold leading-none tracking-tight"
        style={{ color: background.headlineColor }}
      >
        {phrase}
      </p>
      <div className="space-y-1 pr-[72px] text-[10px] font-normal" style={{ fontFamily: CASH_OUT_FOOTER_FONT }}>
        <p className="leading-none text-white">{result.outcome}</p>
        <p className="tabular-nums" style={{ color: CASH_OUT_RETURN_COLOR }}>{returnLabel}</p>
      </div>
      <Image src={SHARE_WORDMARK} alt="Worm" width={400} height={110} className="absolute bottom-6 right-6 h-auto w-16" draggable={false} />
    </div>
  );
  return (
    <div className="h-full" style={{ background: `radial-gradient(circle at 50% 0%, ${background.light}, ${background.dark} 85%)` }}>
      {animated && (
        <canvas
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full"
          data-share-shader={index}
          width={shaderPreviewSize.width}
          height={shaderPreviewSize.height}
        />
      )}
      {content}
    </div>
  );
}

export default function CashOutShareDialog({ result, onClose }: {
  result: CashOutResult;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sweepRef = useRef<GlimmScopeHandle>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const moving = useRef(false);
  const dragAxis = useRef<"x" | "y" | null>(null);
  const titleId = useId();
  const dragControls = useDragControls();
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const cardStride = useMotionValue(1);
  const slideProgress = useTransform(() => dragX.get() / cardStride.get());
  const previousScale = useTransform(slideProgress, [0, 1], [sideCardScale, 1]);
  const selectedScale = useTransform(slideProgress, [-1, 0, 1], [sideCardScale, 1, sideCardScale]);
  const nextScale = useTransform(slideProgress, [-1, 0], [1, sideCardScale]);
  const selectedOrigin = useTransform(slideProgress, (progress) => progress > 0 ? 0 : 1);
  const dismissProgress = useTransform(dragY, (y) => Math.abs(y));
  const previousExitX = useTransform(dismissProgress, [0, 100], [0, -40]);
  const nextExitX = useTransform(dismissProgress, [0, 100], [0, 40]);
  // Keep the side previews at their original height while the track follows the vertical swipe.
  const sideExitY = useTransform(dragY, (y) => -y);
  const reducedMotion = useReducedMotion();
  const [shaderAvailable, setShaderAvailable] = useState(false);
  const [entranceFinished, setEntranceFinished] = useState(false);
  const [selected, setSelected] = useState(0);
  const [previews, setPreviews] = useState<Record<number, Preview>>({});
  const [message, setMessage] = useState("");
  const carouselReady = reducedMotion || entranceFinished;
  const activePreview = previews[selected]?.result === result ? previews[selected] : undefined;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => {
      dragX.stop();
      dragY.stop();
      dialog.close();
    };
  }, [dragX, dragY]);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => cardStride.set(track.offsetWidth + cardGap);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [cardStride]);

  useEffect(() => {
    if (reducedMotion) return;
    const frame = requestAnimationFrame(() => sweepRef.current?.play());
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion]);

  useEffect(() => {
    const track = trackRef.current;
    if (reducedMotion || !track) return;
    const shader = createCashOutShader(shaderPreviewSize);
    if (!shader) return;

    setShaderAvailable(true);
    let frame = 0;
    let start: number | undefined;
    let nextDraw: number | undefined;
    const render = (now: number) => {
      start ??= now;
      nextDraw ??= now;
      if (now >= nextDraw) {
        nextDraw += shaderFrameMs;
        if (nextDraw < now) nextDraw = now + shaderFrameMs;
        const phase = ((now - start) % shaderCycleMs) / shaderCycleMs * Math.PI * 2;
        for (const canvas of track.querySelectorAll<HTMLCanvasElement>("canvas[data-share-shader]")) {
          const context = canvas.getContext("2d");
          if (context && !shader.draw(context, Number(canvas.dataset.shareShader), phase)) {
            setShaderAvailable(false);
            return;
          }
        }
      }
      frame = requestAnimationFrame(render);
    };

    frame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frame);
      shader.dispose();
    };
  }, [reducedMotion]);

  useLayoutEffect(() => {
    dragX.jump(0);
    moving.current = false;
  }, [dragX, selected]);

  useEffect(() => {
    let active = true;
    const urls: string[] = [];
    async function prepareCards() {
      // Prepare the opening card and its two neighbors first.
      for (const index of [0, 1, sharePhrases.length - 1, 2, 3]) {
        if (!active) break;
        try {
          const { file, foreground } = await makeCashOutShareCard(result, sharePhrases[index], allo.style.fontFamily, index);
          if (!active) break;
          const url = URL.createObjectURL(file);
          const foregroundUrl = URL.createObjectURL(foreground);
          urls.push(url, foregroundUrl);
          setPreviews((current) => ({ ...current, [index]: { file, url, foregroundUrl, result } }));
        } catch {
          if (active) setMessage("Couldn’t prepare a share image.");
        }
      }
    }
    void prepareCards();
    return () => {
      active = false;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [result]);

  async function shareImage() {
    if (!activePreview || moving.current) return;
    const { file } = activePreview;
    setMessage("");
    try {
      if (typeof navigator.share === "function" && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
        return;
      }
      if (navigator.clipboard?.write && typeof ClipboardItem !== "undefined") {
        await navigator.clipboard.write([new ClipboardItem({ [file.type]: file })]);
        setMessage("Image copied.");
        return;
      }
      setMessage("Sharing isn’t available in this browser. Use Save image.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setMessage("Couldn’t share the image. Use Save image to download it.");
    }
  }

  function stepCard(direction: 1 | -1) {
    if (!carouselReady || moving.current) return;
    moving.current = true;
    setMessage("");
    const selectNext = () => setSelected((current) => wrapCardIndex(current + direction));
    if (reducedMotion) {
      selectNext();
      return;
    }
    animate(dragX, -direction * cardStride.get(), { ...SHEET_EXIT_TRANSITION, onComplete: selectNext });
  }

  function finishSwipe(event: PointerEvent, { offset, velocity }: PanInfo) {
    const axis = dragAxis.current ?? (Math.abs(offset.x) > Math.abs(offset.y) ? "x" : "y");
    const distance = Math.abs(offset[axis]);
    const direction = offset[axis] < 0 ? -1 : 1;
    const flick = distance >= 24 && direction * velocity[axis] >= 600;
    if (event.type === "pointercancel" || (distance < (axis === "x" ? 56 : 84) && !flick)) {
      if (reducedMotion) {
        dragX.jump(0);
        dragY.jump(0);
      } else {
        animate(dragX, 0, SHEET_ENTER_SPRING);
        animate(dragY, 0, SHEET_ENTER_SPRING);
      }
      return;
    }

    if (axis === "x") {
      stepCard(direction === -1 ? 1 : -1);
      return;
    }

    moving.current = true;
    if (reducedMotion) {
      onClose();
      return;
    }
    const height = dialogRef.current?.clientHeight ?? window.innerHeight;
    animate(dragY, direction * height, { ...SHEET_EXIT_TRANSITION, onComplete: onClose });
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="worm-app-3-device fixed inset-0 m-auto h-full max-h-none w-full max-w-none overflow-x-hidden overflow-y-auto overscroll-contain border-0 bg-black/55 p-0 text-white backdrop:bg-transparent"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="pointer-events-none relative z-10 grid min-h-full place-items-center px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-5">
        <motion.section
          className="pointer-events-auto w-full max-w-[360px]"
          style={{ transformPerspective: 1100 }}
          initial={reducedMotion ? false : { opacity: 0, y: "65dvh", rotateY: -360 }}
          animate={{ opacity: 1, y: "0dvh", rotateY: reducedMotion ? 0 : [-360, 12, -3, 0] }}
          onAnimationComplete={() => setEntranceFinished(true)}
          transition={reducedMotion ? { duration: 0 } : {
            opacity: { duration: 0.24, ease: "easeOut" },
            y: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
            rotateY: {
              delay: 0.08,
              duration: 0.92,
              times: [0, 0.77, 0.9, 1],
              ease: [[0.4, 0, 0.2, 1], "easeInOut", "easeOut"],
            },
          }}
        >
          <h2 id={titleId} className="sr-only">Share cash-out profit</h2>
          <motion.div
            ref={trackRef}
            role="group"
            aria-roledescription="carousel"
            aria-label="Share card designs"
            tabIndex={0}
            className="relative touch-none"
            style={{ ...cardFrame, x: dragX, y: dragY }}
            drag
            dragDirectionLock
            dragControls={dragControls}
            dragListener={false}
            dragMomentum={false}
            onDirectionLock={(axis) => { dragAxis.current = axis; }}
            onPointerDown={(event) => {
              if (!carouselReady || moving.current) return;
              dragAxis.current = null;
              dragControls.start(event);
            }}
            onDragEnd={finishSwipe}
            onKeyDown={(event) => {
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
              event.preventDefault();
              stepCard(event.key === "ArrowRight" ? 1 : -1);
            }}
          >
            <span className="sr-only" aria-live="polite">
              Card {selected + 1} of {sharePhrases.length}. {cashOutBackgrounds[selected].name}. Use the left and right arrow keys to browse.
            </span>
            {[
              { offset: -1, scale: previousScale, originX: 1, x: previousExitX, y: sideExitY },
              { offset: 0, scale: selectedScale, originX: selectedOrigin },
              { offset: 1, scale: nextScale, originX: 0, x: nextExitX, y: sideExitY },
            ].map(({ offset, scale, originX, x, y }) => {
              const index = wrapCardIndex(selected + offset);
              return (
                <motion.div
                  key={index}
                  aria-hidden={offset !== 0 || undefined}
                  className={`absolute inset-y-0 w-full overflow-hidden rounded-[24px] shadow-[0_20px_64px_rgba(0,0,0,0.28)] motion-safe:transition-opacity ${offset ? "pointer-events-none" : ""} ${offset && !carouselReady ? "opacity-0" : ""}`}
                  style={{ left: `calc(${offset * 100}% + ${offset * cardGap}px)`, scale, originX, x, y }}
                >
                  <ShareCardArt result={result} index={index} preview={previews[index]} animated={!reducedMotion && shaderAvailable} />
                </motion.div>
              );
            })}
          </motion.div>
          {carouselReady && (
            <div className="absolute inset-x-0 top-full pt-3">
              <div className="flex gap-2">
                <button type="button" className={cardActionClass} disabled={!activePreview} onClick={() => void shareImage()}>
                  Share to...
                </button>
                {activePreview ? (
                  <a
                    href={activePreview.url}
                    download={activePreview.file.name}
                    onClick={(event) => { if (moving.current) event.preventDefault(); }}
                    className={cardActionClass}
                  >
                    Save image
                  </a>
                ) : (
                  <button type="button" disabled className={cardActionClass}>Save image</button>
                )}
              </div>
              {message && <p role="status" className="mt-2 text-center text-sm text-white">{message}</p>}
            </div>
          )}
        </motion.section>
      </div>
      {!reducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
          <GlimmScope
            ref={sweepRef}
            direction="btt"
            palette="prism"
            sweepMs={positionSuccessSweep.sweepMs}
            bandTight={16}
            swellAmount={0.45}
            pageEffect={false}
            style={{ width: "100%", height: "100%" }}
          >
            {null}
          </GlimmScope>
        </div>
      )}
    </dialog>
  );
}
