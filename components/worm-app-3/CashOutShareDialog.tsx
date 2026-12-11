"use client";

import { AnimatePresence, motion, useDragControls, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { allo, caveat, instrumentSans } from "@/lib/fonts";
import { SheetBackIcon } from "@/components/playground/projects/api/ui";
import { MARKET_FLAT_SECONDARY_ACTION } from "./MarketCardPresentation";
import { CASH_OUT_HEADLINE_BOTTOM, CASH_OUT_HEADLINE_LINE_LIMIT, CASH_OUT_HEADLINE_MAX_SIZE, CASH_OUT_SHARE_SIZE, DEFAULT_CASH_OUT_HEADLINE, cashOutOutcomeLabel, cashOutReturnLabel, fitCashOutHeadline, makeEditableShareForeground, makeEditableShareCard, SHARED_MARKET_PARAM, type CashOutResult, type EditableShareCard } from "./marketShareCards";
import { cashOutBackgrounds, createCashOutShader, getCashOutBackground } from "./cashOutShareBackgrounds";
import {
  SHEET_BACKDROP_CLASS,
  SHEET_BACKDROP_ENTER_SECONDS,
  SHEET_ENTER_SPRING,
  SHEET_EXIT_TRANSITION,
  SHEET_INSTANT_TRANSITION,
} from "./sheetMotion";

type Background = number | File;
type ShareImage = {
  file: File;
  background: Background;
  headline: string;
  font: string;
  card: EditableShareCard;
  height: number;
};
const headlineLimit = 100;
const shaderPreviewSize = { width: 144, height: 180 };
const shaderCycleMs = 18000;
const shaderFrameMs = 1000 / 24;
const headlineFonts = [
  { name: "Allo", family: allo.style.fontFamily },
  { name: "Georgia", family: "Georgia, serif" },
  { name: "Caveat", family: caveat.style.fontFamily },
  { name: "Courier New", family: '"Courier New", monospace' },
  { name: "Instrument Sans", family: instrumentSans.style.fontFamily },
];
const secondaryActionClass = `${MARKET_FLAT_SECONDARY_ACTION} flex h-[52px] items-center justify-center transition-[transform,background-color] duration-150 ease-out enabled:active:scale-[0.94]`;
const editorActionClass = `${secondaryActionClass} w-[52px] shrink-0 rounded-full`;

function PhotoIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h10M16 7h6m-3-3v6M3 17l5-5 5 5 3-3 4 4" />
      <circle cx="8" cy="8" r="1" />
    </svg>
  );
}

export type AddShareCardToStories = (image: File, title: string) => Promise<void>;

export default function CashOutShareDialog({ result, onAddToStories, onClose }: {
  result: CashOutResult;
  onAddToStories: AddShareCardToStories;
  onClose: () => void;
}) {
  const card = useMemo(() => ({
    title: result.title,
    defaultHeadline: DEFAULT_CASH_OUT_HEADLINE,
    summaryLabel: cashOutOutcomeLabel(result),
    summaryValue: cashOutReturnLabel(result),
  }), [result]);

  return <ShareCardEditor card={card} onAddToStories={onAddToStories} onClose={onClose} />;
}

export function ShareCardEditor({ card: initialCard, embedded = false, backLabel = "Back", onAddToStories, onRequestSignIn, onClose }: {
  card: EditableShareCard;
  embedded?: boolean;
  backLabel?: string;
  onAddToStories?: AddShareCardToStories;
  onRequestSignIn?: (onSuccess: () => void) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const shaderCanvasRef = useRef<HTMLCanvasElement>(null);
  const foregroundCanvasRef = useRef<HTMLCanvasElement>(null);
  const headlineMeasureRef = useRef<CanvasRenderingContext2D | null>(null);
  const titleId = useId();
  const dragControls = useDragControls();
  const reducedMotion = useReducedMotion();
  const exitTransition = reducedMotion ? SHEET_INSTANT_TRANSITION : SHEET_EXIT_TRANSITION;
  const [closing, setClosing] = useState(false);
  const [addingToStories, setAddingToStories] = useState(false);
  const [sharingImage, setSharingImage] = useState(false);
  const [positionSnapshot, setPositionSnapshot] = useState<{ card: EditableShareCard; value: string }>();
  const card = useMemo(() => positionSnapshot?.card === initialCard
    ? { ...initialCard, summaryValue: positionSnapshot.value }
    : initialCard, [initialCard, positionSnapshot]);
  const [cardHeight, setCardHeight] = useState<number>(CASH_OUT_SHARE_SIZE.height);
  const [shaderAvailable, setShaderAvailable] = useState(false);
  const [background, setBackground] = useState<Background>(0);
  const [uploadedPhoto, setUploadedPhoto] = useState<File>();
  const [headline, setHeadline] = useState(card.defaultHeadline);
  const [headlineSize, setHeadlineSize] = useState(CASH_OUT_HEADLINE_MAX_SIZE);
  const [fontIndex, setFontIndex] = useState(0);
  const [foreground, setForeground] = useState<{ canvas: HTMLCanvasElement; card: EditableShareCard }>();
  const [photo, setPhoto] = useState<{ file: File; url: string }>();
  const [shareImageFile, setShareImageFile] = useState<ShareImage>();
  const [message, setMessage] = useState("");
  const cardHeadline = headline.trim() || card.defaultHeadline;
  const headlineFont = headlineFonts[fontIndex];
  const fontFamily = headlineFont.family;
  const presetIndex = typeof background === "number" ? background : undefined;
  const preset = presetIndex === undefined ? undefined : cashOutBackgrounds[presetIndex];
  const usingPhoto = presetIndex === undefined;
  const photoUrl = photo?.file === background ? photo.url : undefined;
  const nextPresetIndex = (presetIndex === undefined ? 0 : presetIndex + 1) % cashOutBackgrounds.length;
  const nextBackground = nextPresetIndex === 0 && !usingPhoto && uploadedPhoto ? uploadedPhoto : nextPresetIndex;
  const swatch = preset ?? cashOutBackgrounds[nextPresetIndex];
  const activeShareImage = shareImageFile?.card === card && shareImageFile.background === background
    && shareImageFile.headline === cardHeadline && shareImageFile.font === fontFamily && shareImageFile.height === cardHeight
    ? shareImageFile.file
    : undefined;

  useLayoutEffect(() => {
    const dialog = embedded ? null : dialogRef.current;
    dialog?.showModal();
    backRef.current?.focus({ preventScroll: true });
    return () => dialog?.close();
  }, [embedded]);

  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const measure = () => {
      const { clientHeight, clientWidth } = card;
      if (clientHeight > 0 && clientWidth > 0) {
        setCardHeight(Math.round(CASH_OUT_SHARE_SIZE.width * clientHeight / clientWidth));
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const context = headlineMeasureRef.current ??= document.createElement("canvas").getContext("2d");
    if (!context) return;
    const text = headline || card.defaultHeadline;
    const measure = () => setHeadlineSize(fitCashOutHeadline(context, text, fontFamily, cardHeight).size);
    measure();
    const fontSpec = `700 ${CASH_OUT_HEADLINE_MAX_SIZE}px ${fontFamily}`;
    if (document.fonts.check(fontSpec, text)) return;
    let active = true;
    void document.fonts.load(fontSpec, text).then(() => {
      if (active) measure();
    }, () => {});
    return () => { active = false; };
  }, [card.defaultHeadline, cardHeight, fontFamily, headline]);

  useEffect(() => {
    if (reducedMotion || usingPhoto) return;

    const shader = createCashOutShader(shaderPreviewSize);
    if (!shader) {
      setShaderAvailable(false);
      return;
    }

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
        const canvas = shaderCanvasRef.current;
        const context = canvas?.getContext("2d");
        if (canvas && context && !shader.draw(context, Number(canvas.dataset.background), phase)) {
          setShaderAvailable(false);
          return;
        }
      }
      frame = requestAnimationFrame(render);
    };

    frame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frame);
      shader.dispose();
    };
  }, [reducedMotion, usingPhoto]);

  useEffect(() => {
    if (presetIndex === undefined || (!reducedMotion && shaderAvailable)) return;
    const context = shaderCanvasRef.current?.getContext("2d");
    context?.drawImage(getCashOutBackground(presetIndex), 0, 0, shaderPreviewSize.width, shaderPreviewSize.height);
  }, [presetIndex, reducedMotion, shaderAvailable]);

  useEffect(() => {
    if (!uploadedPhoto) return;
    const url = URL.createObjectURL(uploadedPhoto);
    setPhoto({ file: uploadedPhoto, url });
    return () => URL.revokeObjectURL(url);
  }, [uploadedPhoto]);

  useEffect(() => {
    let active = true;
    const canvas = document.createElement("canvas");
    canvas.width = CASH_OUT_SHARE_SIZE.width;
    canvas.height = cardHeight;
    void makeEditableShareForeground(canvas, card, allo.style.fontFamily).then(() => {
      if (active) setForeground({ canvas, card });
    }).catch(() => {
      if (active) setMessage("Couldn’t prepare the share image.");
    });
    return () => { active = false; };
  }, [card, cardHeight]);

  useLayoutEffect(() => {
    const context = foregroundCanvasRef.current?.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, CASH_OUT_SHARE_SIZE.width, cardHeight);
    if (foreground?.card === card && foreground.canvas.height === cardHeight) {
      context.drawImage(foreground.canvas, 0, 0);
    }
  }, [card, cardHeight, foreground]);

  useEffect(() => {
    const source = presetIndex ?? photoUrl;
    if (foreground?.card !== card || foreground.canvas.height !== cardHeight || source === undefined) return;
    let active = true;
    const timer = window.setTimeout(async () => {
      try {
        const file = await makeEditableShareCard(foreground.canvas, cardHeadline, fontFamily, source, card.marketId ? "worm-market.png" : "worm-cash-out.png");
        if (active) setShareImageFile({ file, background, headline: cardHeadline, font: fontFamily, card, height: cardHeight });
      } catch {
        if (active) setMessage(typeof source === "string" ? "Couldn’t open that photo. Try another image." : "Couldn’t prepare the share image.");
      }
    }, cardHeadline === card.defaultHeadline ? 0 : 120);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [background, card, cardHeadline, cardHeight, fontFamily, foreground, presetIndex, photoUrl]);

  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    setMessage("");
    setUploadedPhoto(file);
    setBackground(file);
  }

  function getMarketLink() {
    if (!card.marketId) return undefined;
    const url = new URL("/worm-app-3", window.location.origin);
    url.searchParams.set(SHARED_MARKET_PARAM, card.marketId);
    return url.href;
  }

  function saveImage(file: File) {
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function dismissEditor() {
    if (embedded) onClose();
    else setClosing(true);
  }

  async function imageAtShareTime(image: File) {
    const value = card.readSummaryValue?.();
    const source = presetIndex ?? photoUrl;
    if (value === undefined || value === card.summaryValue || source === undefined) return image;

    const canvas = document.createElement("canvas");
    canvas.width = CASH_OUT_SHARE_SIZE.width;
    canvas.height = cardHeight;
    await makeEditableShareForeground(canvas, { ...card, summaryValue: value }, allo.style.fontFamily);
    const file = await makeEditableShareCard(canvas, cardHeadline, fontFamily, source, image.name);
    setPositionSnapshot({ card: initialCard, value });
    return file;
  }

  async function shareImage() {
    if (!activeShareImage || closing || sharingImage || addingToStories) return;
    setSharingImage(true);
    setMessage("");
    try {
      const file = await imageAtShareTime(activeShareImage);
      if (typeof navigator.share === "function" && navigator.canShare?.({ files: [file] })) {
        const url = getMarketLink();
        const withLink = { files: [file], url };
        await navigator.share(url && navigator.canShare(withLink) ? withLink : { files: [file] });
        return;
      }
      if (card.marketId) {
        saveImage(file);
        return;
      }
      if (navigator.clipboard?.write && typeof ClipboardItem !== "undefined") {
        await navigator.clipboard.write([new ClipboardItem({ [file.type]: file })]);
        setMessage("Image copied.");
        return;
      }
      setMessage("Sharing isn’t available in this browser.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setMessage("Couldn’t share the image. Try again.");
    } finally {
      setSharingImage(false);
    }
  }

  function addToStories() {
    if (!onAddToStories || !activeShareImage || addingToStories || sharingImage || closing) return;
    const image = activeShareImage;
    const saveToStories = async () => {
      setAddingToStories(true);
      setMessage("");
      try {
        await onAddToStories(await imageAtShareTime(image), `${card.title} · ${cardHeadline}`);
        dismissEditor();
      } catch {
        setMessage("Couldn’t add the card to Stories. Try again.");
        setAddingToStories(false);
      }
    };
    if (onRequestSignIn) onRequestSignIn(() => void saveToStories());
    else void saveToStories();
  }

  const editor = (
    <>
      <header
        className="shrink-0 touch-none pb-1 pt-2.5"
        onPointerDown={(event) => {
          if (!embedded && event.isPrimary && event.button === 0 && !(event.target instanceof Element && event.target.closest("button"))) {
            dragControls.start(event);
          }
        }}
      >
        <div aria-hidden="true" className="mx-auto h-1 w-10 rounded-full bg-black/15" />
        <div className="relative flex h-10 items-center justify-center">
          <button
            ref={backRef}
            type="button"
            aria-label={backLabel}
            className="absolute left-0 grid size-9 place-items-center rounded-full bg-black/[0.06] transition-transform active:scale-95"
            onClick={dismissEditor}
          >
            <SheetBackIcon className="size-4" />
          </button>
          <h2 id={titleId} className="text-[17px] font-semibold tracking-[-0.01em]">Share</h2>
        </div>
      </header>
      <div className="flex min-h-0 w-full flex-1 flex-col [container-type:inline-size]">
        <div
          ref={cardRef}
          className="relative min-h-0 flex-1 overflow-clip rounded-[24px]"
          style={{
            background: preset ? `radial-gradient(circle at 50% 0%, ${preset.light}, ${preset.dark} 85%)` : "#17171b",
          }}
        >
          {preset && (
            <canvas ref={shaderCanvasRef} data-background={presetIndex} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" {...shaderPreviewSize} />
          )}
          {photoUrl && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <Image src={photoUrl} alt="" fill unoptimized draggable={false} className="object-cover" />
              <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.65),rgba(0,0,0,0.48),rgba(0,0,0,0.76))]" />
            </div>
          )}
          <canvas
            ref={foregroundCanvasRef}
            role="img"
            aria-label={[card.title, card.summaryLabel, card.summaryValue].filter(Boolean).join(" · ")}
            className="pointer-events-none absolute inset-0 size-full"
            width={CASH_OUT_SHARE_SIZE.width}
            height={cardHeight}
          />
          <label
            data-share-headline-font
            className="absolute inset-x-0 grid px-[7.22%] font-bold leading-[1.08]"
            style={{
              bottom: `${CASH_OUT_HEADLINE_BOTTOM / 7.2}cqw`,
              color: preset?.headlineColor ?? "#fff",
              fontFamily,
              fontSize: `${headlineSize / 7.2}cqw`,
            }}
          >
            <span aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-pre-wrap [overflow-wrap:anywhere]">
              {headline || card.defaultHeadline}{"\u200b"}
            </span>
            <textarea
              aria-label="Edit card headline"
              rows={1}
              value={headline}
              maxLength={headlineLimit}
              placeholder={card.defaultHeadline}
              className="col-start-1 row-start-1 size-full min-h-0 resize-none overflow-hidden rounded-md border-0 bg-transparent p-0 text-left text-inherit placeholder:text-current focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-white/60 [overflow-wrap:anywhere]"
              onChange={(event) => {
                setMessage("");
                setHeadline(event.target.value.split("\n").slice(0, CASH_OUT_HEADLINE_LINE_LIMIT).join("\n"));
              }}
              onBlur={() => setHeadline(cardHeadline)}
            />
          </label>
        </div>
        <div className="mt-5 shrink-0 space-y-5">
          <div role="group" aria-label="Customize card" className="flex justify-center gap-2 min-[360px]:gap-3">
            <button
              type="button"
              data-share-headline-font
              className={`${editorActionClass} text-lg font-bold`}
              aria-label={`Next headline font. Current font: ${headlineFont.name}`}
              title="Next headline font"
              style={{ fontFamily }}
              onClick={() => {
                setMessage("");
                setFontIndex((index) => (index + 1) % headlineFonts.length);
              }}
            >
              Aa
            </button>
            <button
              type="button"
              className={editorActionClass}
              aria-label={`Next background. Current background: ${preset?.name ?? "Photo"}`}
              title="Next background"
              onClick={() => {
                setMessage("");
                setBackground(nextBackground);
              }}
            >
              <span
                className="size-7 rounded-full"
                style={{ background: `radial-gradient(ellipse at 68% 28%, ${swatch.light}, ${swatch.dark} 84%)` }}
              />
            </button>
            <button
              type="button"
              className={editorActionClass}
              aria-label="Choose background photo"
              title="Choose photo"
              onClick={() => photoInputRef.current?.click()}
            >
              <PhotoIcon />
            </button>
            <button
              type="button"
              className={editorActionClass}
              aria-label="Take background photo"
              title="Take photo"
              onClick={() => cameraInputRef.current?.click()}
            >
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 8a2 2 0 0 1 2-2h3l1.5-2h5L16 6h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
                <circle cx="12" cy="13" r="3.5" />
              </svg>
            </button>
            <input ref={photoInputRef} type="file" accept="image/*" hidden onChange={choosePhoto} />
            <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" hidden onChange={choosePhoto} />
          </div>
          {message && <p role="status" className="text-center text-sm text-black/65">{message}</p>}
          <div className={`grid gap-2 ${onAddToStories ? "grid-cols-2" : ""}`}>
            {onAddToStories && (
              <button
                type="button"
                className={`${secondaryActionClass} gap-1.5 rounded-[18px] px-2 text-sm font-semibold`}
                disabled={!activeShareImage || addingToStories || sharingImage}
                onClick={addToStories}
              >
                {addingToStories ? "Adding…" : "Add to Stories"}
              </button>
            )}
            <button
              type="button"
              className={`${secondaryActionClass} gap-1.5 rounded-[18px] px-2 text-sm font-semibold`}
              disabled={!activeShareImage || addingToStories || sharingImage}
              onClick={() => void shareImage()}
            >
              Share to...
            </button>
          </div>
        </div>
      </div>
    </>
  );

  if (embedded) {
    return (
      <section
        data-no-sheet-drag
        aria-labelledby={titleId}
        className="flex h-full flex-col overflow-y-auto overscroll-contain bg-white px-4 pb-[max(20px,env(safe-area-inset-bottom))]"
      >
        {editor}
      </section>
    );
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="worm-app-3-device fixed inset-0 m-auto max-h-none max-w-none overflow-hidden border-0 bg-transparent p-0 text-black backdrop:bg-transparent"
      onCancel={(event) => {
        event.preventDefault();
        setClosing(true);
      }}
    >
      <AnimatePresence onExitComplete={onClose}>
        {!closing && (
          <motion.button
            key="backdrop"
            type="button"
            aria-label="Dismiss share drawer"
            tabIndex={-1}
            className={`absolute inset-0 ${SHEET_BACKDROP_CLASS}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: exitTransition }}
            transition={{ duration: reducedMotion ? 0 : SHEET_BACKDROP_ENTER_SECONDS, ease: "easeOut" }}
            onClick={() => setClosing(true)}
          />
        )}
        {!closing && (
          <motion.section
            key="panel"
            initial={reducedMotion ? false : { y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%", transition: exitTransition }}
            transition={reducedMotion ? SHEET_INSTANT_TRANSITION : SHEET_ENTER_SPRING}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.7 }}
            dragMomentum={false}
            onDragEnd={(event, { offset, velocity }) => {
              if (event.type !== "pointercancel" && (offset.y > 72 || (offset.y > 14 && velocity.y > 550))) {
                setClosing(true);
              }
            }}
            className="absolute inset-x-0 bottom-0 top-[8%] flex flex-col overflow-y-auto overscroll-contain rounded-t-[28px] bg-white px-4 pb-[max(20px,env(safe-area-inset-bottom))]"
          >
            {editor}
          </motion.section>
        )}
      </AnimatePresence>
    </dialog>
  );
}
