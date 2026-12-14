// The same print is used as the WebGL face texture and the static fallback.
export function drawPassArtwork(canvas: HTMLCanvasElement, username: string, logo?: HTMLImageElement) {
  const ctx = canvas.getContext("2d")!;
  const ink = "#101114";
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
  ctx.font = "bold 76px Arial, sans-serif";
  ctx.fillText("Worm Pass", 44, 106);
  ctx.font = "500 40px monospace";
  ctx.fillText(`From @${username}`, 48, 167, 624);

  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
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
