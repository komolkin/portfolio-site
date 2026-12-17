import { allo } from "@/lib/fonts";

export const passTitleFont = `700 76px ${allo.style.fontFamily}, sans-serif`;

// WebGL uses the alpha as a mask. The static fallback uses the ink colors too.
export function drawPassArtwork(canvas: HTMLCanvasElement, username: string, logo?: HTMLImageElement) {
  const ctx = canvas.getContext("2d")!;
  const ink = ctx.createLinearGradient(0, 0, canvas.width, canvas.height * 0.45);
  ink.addColorStop(0, "#101114");
  ink.addColorStop(0.26, "#5e626a");
  ink.addColorStop(0.34, "#17181c");
  ink.addColorStop(0.52, "#4a4e56");
  ink.addColorStop(0.61, "#101114");
  ink.addColorStop(0.86, "#60646c");
  ink.addColorStop(0.94, "#15161b");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (logo) {
    // Mask the ink with the same wordmark crop used by the waitlist.
    const w = logo.naturalWidth;
    const h = logo.naturalHeight;
    ctx.drawImage(logo, w * 0.0424, h * 0.3977, w * 0.5428, h * 0.2673, 480, 617, 192, 52);
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = ink;
    ctx.fillRect(480, 617, 192, 52);
  } else {
    ctx.fillStyle = ink;
    ctx.font = "bold 67px Arial, sans-serif";
    ctx.fillText("worm", 488, 665);
  }
  ctx.globalCompositeOperation = "source-over";

  ctx.fillStyle = ink;
  ctx.font = passTitleFont;
  ctx.fillText("Worm Pass", 44, 106);
  ctx.font = "500 40px monospace";
  ctx.fillText(`From @${username}`, 48, 167, 624);

  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.save();
  ctx.globalAlpha = 0.7;
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.moveTo(54, 558);
  ctx.lineTo(666, 558);
  ctx.stroke();
  ctx.restore();

  ctx.beginPath();
  ctx.roundRect(48, 614, 330, 58, 7);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(105, 614);
  ctx.lineTo(105, 672);
  ctx.stroke();
  ctx.font = "bold 30px monospace";
  ctx.fillText("01", 59, 654);
  ctx.fillText("EARLY ACCESS", 133, 654);
}
