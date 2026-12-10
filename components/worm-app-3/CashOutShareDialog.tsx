"use client";

import { animate, motion, useDragControls, useMotionValue, useReducedMotion, type PanInfo } from "framer-motion";
import { GlimmScope, type GlimmScopeHandle } from "glimm/react";
import Image from "next/image";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { positionSuccessSweep } from "@/components/playground/projects/api/PositionSuccess";
import { allo } from "@/lib/fonts";
import { MARKET_MEDIA_ACTION } from "./MarketCardPresentation";
import { OutcomeSticker, rasterStickerWord } from "./OutcomeSticker";
import ShareIcon from "./ShareIcon";
import { CASH_OUT_SHARE_BACKGROUND, cashOutProfitLabel, makeCashOutShareCard, type CashOutResult } from "./marketShareCards";
import { SHEET_ENTER_SPRING, SHEET_EXIT_TRANSITION } from "./sheetMotion";

type Preview = { file: File; url: string; canShare: boolean };
const shareActionClass = `absolute bottom-5 right-5 grid size-11 place-items-center rounded-full motion-safe:transition-transform motion-safe:active:scale-95 ${MARKET_MEDIA_ACTION}`;

export default function CashOutShareDialog({ result, onClose }: {
  result: CashOutResult;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sweepRef = useRef<GlimmScopeHandle>(null);
  const dismissing = useRef(false);
  const titleId = useId();
  const dragControls = useDragControls();
  const dragY = useMotionValue(0);
  const reducedMotion = useReducedMotion();
  const [preview, setPreview] = useState<Preview | null>(null);
  const [message, setMessage] = useState("");
  const profit = cashOutProfitLabel(result);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => {
      dragY.stop();
      dialog.close();
    };
  }, [dragY]);

  useEffect(() => {
    if (reducedMotion) return;
    const frame = requestAnimationFrame(() => sweepRef.current?.play());
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion]);

  useEffect(() => {
    let active = true;
    let url: string | undefined;
    void makeCashOutShareCard(result, allo.style.fontFamily)
      .then((file) => {
        if (!active) return;
        const canShare = typeof navigator.share === "function" && Boolean(navigator.canShare?.({ files: [file] }));
        url = URL.createObjectURL(file);
        setPreview({ file, url, canShare });
      })
      .catch(() => {
        if (active) setMessage("Couldn’t prepare the share image.");
      });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [result]);

  async function shareImage() {
    if (!preview?.canShare) return;
    try {
      await navigator.share({ files: [preview.file] });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setMessage("Couldn’t share the image. Please try again.");
      }
    }
  }

  function finishSwipe(event: PointerEvent, { offset, velocity }: PanInfo) {
    const distance = Math.abs(offset.y);
    const direction = Math.sign(offset.y);
    const flick = distance >= 24 && direction * velocity.y >= 600;
    if (event.type === "pointercancel" || (distance < 84 && !flick)) {
      if (reducedMotion) dragY.jump(0);
      else animate(dragY, 0, SHEET_ENTER_SPRING);
      return;
    }

    dismissing.current = true;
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
      className="worm-app-3-device fixed inset-0 m-auto h-full max-h-none w-full max-w-none overflow-y-auto overscroll-contain border-0 bg-black/55 p-0 text-white backdrop:bg-transparent"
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
            className="relative aspect-square touch-none overflow-hidden rounded-[24px] shadow-[0_20px_64px_rgba(0,0,0,0.28)]"
            style={{ backgroundColor: CASH_OUT_SHARE_BACKGROUND, y: dragY }}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragMomentum={false}
            onPointerDown={(event) => {
              if (!dismissing.current && event.target instanceof Element && !event.target.closest("button, a")) {
                dragControls.start(event);
              }
            }}
            onDragEnd={finishSwipe}
          >
            {preview ? (
              <Image
                src={preview.url}
                alt={`Realized profit ${profit} on ${result.outcome} · ${result.title}`}
                width={1080}
                height={1080}
                unoptimized
                draggable={false}
                className="size-full"
              />
            ) : (
              <div className="flex h-full flex-col justify-between gap-2 p-6">
                <div className="space-y-2">
                  <p className="text-base font-semibold leading-snug">{result.title}</p>
                  {rasterStickerWord(result.outcome) ? (
                    <OutcomeSticker label={result.outcome} stickerStyle={result.stickerStyle} size="md" tilt={0} />
                  ) : (
                    <p className="text-base font-semibold text-white/85">{result.outcome}</p>
                  )}
                </div>
                <p className="text-5xl font-bold tracking-tight text-[#baff54]">{profit}</p>
              </div>
            )}
            {preview && (
              preview.canShare ? (
                <button type="button" aria-label="Share image" className={shareActionClass} onClick={shareImage}>
                  <ShareIcon />
                </button>
              ) : (
                <a href={preview.url} download={preview.file.name} aria-label="Save image" className={shareActionClass}>
                  <ShareIcon />
                </a>
              )
            )}
          </motion.div>
          {message && <p role="status" className="mt-2 text-center text-sm text-white">{message}</p>}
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
