import type { MarketScreenMarket, MarketScreenPick } from "./MarketScreen";
import { cashOutBackgrounds, getCashOutBackground } from "./cashOutShareBackgrounds";

export const MARKET_SHARE_FORMATS = [
  { id: "square", label: "Square", width: 1080, height: 1080 },
  { id: "story", label: "Story", width: 1080, height: 1920 },
  { id: "odds", label: "Odds", width: 1080, height: 1350 },
  { id: "poster", label: "Poster", width: 1080, height: 1350 },
] as const;

export const SHARED_MARKET_PARAM = "market";
export const CASH_OUT_RETURN_COLOR = "rgba(255, 255, 255, 0.68)";
export const CASH_OUT_FOOTER_FONT = 'ui-monospace, "SFMono-Regular", Consolas, monospace';
export const CASH_OUT_SHARE_SIZE = { width: 1080, height: 1350 } as const;

type ShareFormat = (typeof MARKET_SHARE_FORMATS)[number];

export type MarketShareCard = {
  format: ShareFormat;
  file: File;
};

export type CashOutResult = {
  title: string;
  outcome: string;
  soldStake: number;
  payout: number;
};

const ART_WIDTH = 720;
const PADDING = 52;
const CONTENT_WIDTH = ART_WIDTH - PADDING * 2;
const ACCENT = "#baff54";
export const SHARE_WORDMARK = "/worm-app-3/share-wordmark.png";
const WORDMARK_WIDTH = 140;
const cashOutDollars = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2,
});
const cashOutPercent = new Intl.NumberFormat("en-US", {
  style: "percent", signDisplay: "always", maximumFractionDigits: 2,
});

export function cashOutReturnLabel({ payout, soldStake }: CashOutResult) {
  const amounts = `${cashOutDollars.format(soldStake)} → ${cashOutDollars.format(payout)}`;
  return soldStake > 0 ? `${amounts} (${cashOutPercent.format((payout - soldStake) / soldStake)})` : amounts;
}

function loadArtwork(src: string | undefined) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

function drawCover(context: CanvasRenderingContext2D, image: HTMLImageElement, height: number) {
  const scale = Math.max(ART_WIDTH / image.naturalWidth, height / image.naturalHeight);
  const width = image.naturalWidth * scale;
  const imageHeight = image.naturalHeight * scale;
  context.drawImage(image, (ART_WIDTH - width) / 2, (height - imageHeight) * 0.35, width, imageHeight);
}

function drawLogo(context: CanvasRenderingContext2D, logo: HTMLImageElement, centerX: number, centerY: number, size: number) {
  const scale = size / Math.max(logo.naturalWidth, logo.naturalHeight);
  const width = logo.naturalWidth * scale;
  const height = logo.naturalHeight * scale;
  context.drawImage(logo, centerX - width / 2, centerY - height / 2, width, height);
}

function wrapText(context: CanvasRenderingContext2D, title: string) {
  const lines: string[] = [];
  let line = "";
  for (const word of title.trim().split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && context.measureText(next).width > CONTENT_WIDTH) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  return [...lines, line];
}

function fitTitle(context: CanvasRenderingContext2D, title: string, font: string, startSize: number, maxLines: number) {
  let size = startSize;
  while (size > 22) {
    context.font = `700 ${size}px ${font}`;
    const lines = wrapText(context, title);
    if (lines.length <= maxLines && lines.every((line) => context.measureText(line).width <= CONTENT_WIDTH)) {
      return { lines, lineHeight: size * 1.08 };
    }
    size -= 2;
  }
  context.font = `700 22px ${font}`;
  return { lines: wrapText(context, title), lineHeight: 24 };
}

async function exportPng(canvas: HTMLCanvasElement, filename: string) {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Could not export the share card.");
  return new File([blob], filename, { type: blob.type });
}

export async function makeCashOutShareCard(result: CashOutResult, phrase: string, font: string, backgroundIndex: number) {
  const [wordmark] = await Promise.all([loadArtwork(SHARE_WORDMARK), document.fonts.ready]);
  const canvas = document.createElement("canvas");
  canvas.width = CASH_OUT_SHARE_SIZE.width;
  canvas.height = CASH_OUT_SHARE_SIZE.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create the share card.");
  const scale = canvas.width / ART_WIDTH;
  const artHeight = canvas.height / scale;
  context.scale(scale, scale);

  const title = fitTitle(context, result.title, font, 44, 4);
  const lineStep = title.lineHeight + 4;
  context.textBaseline = "top";
  context.fillStyle = "#fff";
  title.lines.forEach((line, index) => {
    context.fillText(line, PADDING, PADDING + index * lineStep, CONTENT_WIDTH);
  });

  context.save();
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = cashOutBackgrounds[backgroundIndex].headlineColor;
  context.font = `700 96px ${font}`;
  context.fillText(phrase, ART_WIDTH / 2, artHeight / 2, CONTENT_WIDTH);
  context.restore();

  const summaryBottom = artHeight - PADDING;
  const summaryWidth = CONTENT_WIDTH - WORDMARK_WIDTH - 24;
  if (wordmark) {
    const wordmarkHeight = WORDMARK_WIDTH * wordmark.naturalHeight / wordmark.naturalWidth;
    drawLogo(context, wordmark, ART_WIDTH - PADDING - WORDMARK_WIDTH / 2, summaryBottom - wordmarkHeight / 2, WORDMARK_WIDTH);
  }
  context.textBaseline = "bottom";
  context.fillStyle = "#fff";
  context.font = `400 25px ${CASH_OUT_FOOTER_FONT}`;
  context.fillText(result.outcome, PADDING, summaryBottom - 31, summaryWidth);
  context.fillStyle = CASH_OUT_RETURN_COLOR;
  context.font = `400 24px ${CASH_OUT_FOOTER_FONT}`;
  context.fillText(cashOutReturnLabel(result), PADDING, summaryBottom, summaryWidth);

  const foreground = await exportPng(canvas, "worm-cash-out.png");
  context.globalCompositeOperation = "destination-over";
  context.drawImage(getCashOutBackground(backgroundIndex), 0, 0, ART_WIDTH, artHeight);
  const file = await exportPng(canvas, "worm-cash-out.png");
  return { file, foreground };
}

function drawTitle(context: CanvasRenderingContext2D, title: string, font: string, bottom: number, large: boolean, extraLeading = 0) {
  const { lines, lineHeight } = fitTitle(context, title, font, large ? 76 : 64, 4);
  const lineStep = lineHeight + extraLeading;
  const top = bottom - lineStep * (lines.length - 1);
  context.fillStyle = "#fff";
  lines.forEach((line, index) => context.fillText(line, PADDING, top + index * lineStep, CONTENT_WIDTH));
  return top;
}

function drawPhotoOdds(context: CanvasRenderingContext2D, pick: MarketScreenPick, font: string, baseline: number) {
  if (pick.resolvedOutcome) {
    context.font = `700 34px ${font}`;
    context.fillStyle = ACCENT;
    context.fillText(`Resolved · ${pick.resolvedOutcome}`, PADDING, baseline, CONTENT_WIDTH);
    return;
  }
  const options = pick.options.slice(0, 3);
  const columnWidth = CONTENT_WIDTH / Math.max(options.length, 1);
  options.forEach((option, index) => {
    const x = PADDING + index * columnWidth;
    context.font = `600 22px ${font}`;
    context.fillStyle = "#ffffffbd";
    context.fillText(option.label, x, baseline - 43, columnWidth - 14);
    context.font = `700 40px ${font}`;
    context.fillStyle = index === 0 ? ACCENT : "#fff";
    context.fillText(`${Math.round(option.percent)}%`, x, baseline);
  });
}

function drawOddsGraphic(context: CanvasRenderingContext2D, market: MarketScreenMarket, pick: MarketScreenPick, font: string, height: number) {
  const options = pick.resolvedOutcome ? [] : pick.options.slice(0, 4);
  const rowsTop = height - 52 - options.length * 100;
  const titleBottom = pick.resolvedOutcome ? height - 165 : rowsTop - 48;
  const top = drawTitle(context, pick.title, font, titleBottom, false, 5);
  const titleAscent = context.measureText(pick.title).actualBoundingBoxAscent;
  context.fillStyle = "#d0bfff";
  context.font = `600 24px ${font}`;
  context.fillText(market.title, PADDING, top - titleAscent - 18, CONTENT_WIDTH);

  if (pick.resolvedOutcome) {
    context.fillStyle = ACCENT;
    context.font = `700 46px ${font}`;
    context.fillText(`Resolved · ${pick.resolvedOutcome}`, PADDING, height - 66);
  }
  options.forEach((option, index) => {
    const y = rowsTop + index * 100;
    const percent = Math.max(0, Math.min(100, Math.round(option.percent)));
    context.fillStyle = "#ffffffe0";
    context.font = `600 34px ${font}`;
    context.fillText(option.label, PADDING, y + 32, CONTENT_WIDTH - 114);
    context.fillStyle = index === 0 ? ACCENT : "#fff";
    context.textAlign = "right";
    context.font = `700 34px ${font}`;
    context.fillText(`${percent}%`, ART_WIDTH - PADDING, y + 32);
    context.textAlign = "left";
    context.fillStyle = "#ffffff23";
    context.fillRect(PADDING, y + 51, CONTENT_WIDTH, 8);
    context.fillStyle = index === 0 ? ACCENT : "#cfbaff";
    context.fillRect(PADDING, y + 51, CONTENT_WIDTH * percent / 100, 8);
  });
}

function drawPoster(context: CanvasRenderingContext2D, market: MarketScreenMarket, pick: MarketScreenPick, font: string, height: number) {
  context.fillStyle = "#171e13";

  context.strokeStyle = "#171e133d";
  context.beginPath();
  context.moveTo(PADDING, height - 157);
  context.lineTo(ART_WIDTH - PADDING, height - 157);
  context.stroke();

  const { lines, lineHeight } = fitTitle(context, pick.title, font, 72, 5);
  const firstBaseline = 218 + (height - 388 - lines.length * lineHeight) / 2 + lineHeight;
  const firstLineAscent = context.measureText(lines[0]).actualBoundingBoxAscent;
  lines.forEach((line, index) => context.fillText(line, PADDING, firstBaseline + index * lineHeight, CONTENT_WIDTH));

  context.font = `600 26px ${font}`;
  context.fillText(market.title, PADDING, firstBaseline - firstLineAscent - 32, CONTENT_WIDTH);

  const chance = pick.options.find((option) => option.label === "Yes") ?? pick.options.reduce<MarketScreenPick["options"][number] | undefined>(
    (best, option) => (!best || option.percent > best.percent ? option : best),
    undefined,
  );
  const detail = pick.resolvedOutcome
    ? "Resolved"
    : chance ? `${Math.round(chance.percent)}%` : "";
  context.font = `700 ${pick.resolvedOutcome ? 40 : 68}px ${font}`;
  context.fillText(detail, PADDING, height - 64, CONTENT_WIDTH);
}

async function renderCard(
  format: ShareFormat,
  market: MarketScreenMarket,
  pick: MarketScreenPick,
  font: string,
  wordmark: HTMLImageElement,
  background: HTMLImageElement | null,
  logos: (HTMLImageElement | null)[],
): Promise<MarketShareCard> {
  const canvas = document.createElement("canvas");
  canvas.width = format.width;
  canvas.height = format.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not create the share card.");

  const scale = format.width / ART_WIDTH;
  const height = format.height / scale;
  context.scale(scale, scale);

  const isGraphic = format.id === "odds";
  if (format.id === "poster") {
    context.fillStyle = "#dfff9f";
  } else {
    const tint = context.createLinearGradient(0, 0, ART_WIDTH, height);
    tint.addColorStop(0, isGraphic ? "#32206a" : "#274843");
    tint.addColorStop(1, isGraphic ? "#171226" : "#101916");
    context.fillStyle = tint;
  }
  context.fillRect(0, 0, ART_WIDTH, height);

  if ((format.id === "square" || format.id === "story") && background) {
    drawCover(context, background, height);
    const scrim = context.createLinearGradient(0, 0, 0, height);
    scrim.addColorStop(0, "#0008");
    scrim.addColorStop(0.27, "#0001");
    scrim.addColorStop(0.62, "#090d0cb3");
    scrim.addColorStop(1, "#090d0c");
    context.fillStyle = scrim;
    context.fillRect(0, 0, ART_WIDTH, height);
  }

  drawLogo(context, wordmark, PADDING + WORDMARK_WIDTH / 2, 70, WORDMARK_WIDTH);

  if (format.id === "poster") {
    drawPoster(context, market, pick, font, height);
  } else if (isGraphic) {
    drawOddsGraphic(context, market, pick, font, height);
  } else {
    const oddsBaseline = height - PADDING;
    const dividerY = oddsBaseline - (pick.resolvedOutcome ? 56 : 87);
    const firstBaseline = drawTitle(context, pick.title, font, dividerY - 32, format.id === "story");
    const titleAscent = context.measureText(pick.title).actualBoundingBoxAscent;
    const categoryBaseline = firstBaseline - titleAscent - 24;
    if (logos.some(Boolean)) {
      const area = categoryBaseline - 136;
      if (area > 45) {
        const size = Math.min(200, area * 0.72);
        const centerY = 100 + area / 2;
        logos.forEach((logo, index) => {
          if (logo) drawLogo(context, logo, ART_WIDTH * (index === 0 ? 0.32 : 0.68), centerY, size);
        });
      }
    }
    context.fillStyle = "#ffffffc7";
    context.font = `600 24px ${font}`;
    context.fillText(market.title, PADDING, categoryBaseline, CONTENT_WIDTH);
    context.fillStyle = "#ffffff30";
    context.fillRect(PADDING, dividerY, CONTENT_WIDTH, 1);
    drawPhotoOdds(context, pick, font, oddsBaseline);
  }

  return {
    format,
    file: await exportPng(canvas, `worm-${market.id}-${format.id}.png`),
  };
}

export async function makeMarketShareCards(market: MarketScreenMarket, pick: MarketScreenPick, font: string) {
  const [wordmark, background, home, away] = await Promise.all([
    loadArtwork(SHARE_WORDMARK),
    loadArtwork(pick.background),
    loadArtwork(pick.match?.home.logo),
    loadArtwork(pick.match?.away.logo),
    document.fonts.ready,
  ]);
  if (!wordmark) throw new Error("Could not load the share card wordmark.");
  return Promise.all(MARKET_SHARE_FORMATS.map((format) => renderCard(format, market, pick, font, wordmark, background, [home, away])));
}
