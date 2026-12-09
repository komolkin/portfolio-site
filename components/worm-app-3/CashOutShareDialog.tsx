"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { allo } from "@/lib/fonts";
import CloseIcon from "./CloseIcon";
import { cashOutProfitLabel, makeCashOutShareCard, type CashOutResult } from "./marketShareCards";

type Preview = { file: File; url: string; canShare: boolean };

export default function CashOutShareDialog({ result, onClose }: {
  result: CashOutResult;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const reducedMotion = useReducedMotion();
  const [preview, setPreview] = useState<Preview | null>(null);
  const [message, setMessage] = useState("");
  const profit = cashOutProfitLabel(result);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });
    return () => dialog.close();
  }, []);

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
        setMessage("Couldn’t share the image. Try Save image.");
      }
    }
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
      <div className="pointer-events-none grid min-h-full place-items-center px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-5">
        <motion.section
          className="pointer-events-auto w-full max-w-[360px]"
          initial={reducedMotion ? false : { opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="mb-2 flex justify-end">
            <h2 id={titleId} className="sr-only">Share cash-out profit</h2>
            <button
              ref={closeRef}
              type="button"
              aria-label="Close cash-out share card"
              className="grid size-10 place-items-center rounded-full bg-black/65 outline-offset-2"
              onClick={onClose}
            >
              <CloseIcon className="size-4" />
            </button>
          </div>
          <div className="aspect-square overflow-hidden rounded-[24px] bg-[#0c2019] shadow-[0_20px_64px_rgba(0,0,0,0.28)]">
            {preview ? (
              <Image
                src={preview.url}
                alt={`Realized profit ${profit} on ${result.outcome} · ${result.title}`}
                width={1080}
                height={1080}
                unoptimized
                className="size-full"
              />
            ) : (
              <div className="flex h-full flex-col justify-center gap-2 p-6">
                <p className="text-sm font-semibold text-white/85">Realized profit</p>
                <p className="text-5xl font-bold tracking-tight text-[#baff54]">{profit}</p>
                <p className="mt-2 text-base font-semibold leading-snug">{result.title}</p>
              </div>
            )}
          </div>
          {preview && (
            <div className="mt-3 flex gap-2">
              {preview.canShare && (
                <button type="button" className="h-12 flex-1 rounded-full bg-[#baff54] text-sm font-semibold text-black" onClick={shareImage}>
                  Share image
                </button>
              )}
              <a
                href={preview.url}
                download={preview.file.name}
                className={`grid h-12 flex-1 place-items-center rounded-full text-sm font-semibold text-black ${preview.canShare ? "bg-white" : "bg-[#baff54]"}`}
              >
                Save image
              </a>
            </div>
          )}
          {message && <p role="status" className="mt-2 text-center text-sm text-white">{message}</p>}
        </motion.section>
      </div>
    </dialog>
  );
}
