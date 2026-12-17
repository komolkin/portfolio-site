"use client";

import { useLayoutEffect, useRef, type PointerEvent } from "react";

function paintFoil(canvas: HTMLCanvasElement, width: number, height: number) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;

  canvas.width = width * 2;
  canvas.height = height * 2;
  ctx.scale(2, 2);
  const silver = ctx.createLinearGradient(0, 0, width, height);
  silver.addColorStop(0, "#cbcbd6");
  silver.addColorStop(0.26, "#f5f4fa");
  silver.addColorStop(0.56, "#d5d4e0");
  silver.addColorStop(0.82, "#f2f1f8");
  silver.addColorStop(1, "#c8cad7");
  ctx.fillStyle = silver;
  ctx.fillRect(0, 0, width, height);

  const foil = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < foil.data.length; i += 4) {
    const grain = (Math.random() - 0.5) * 38;
    foil.data[i] += grain;
    foil.data[i + 1] += grain;
    foil.data[i + 2] += grain;
  }
  ctx.putImageData(foil, 0, 0);
  ctx.fillStyle = "#41414c";
  ctx.font = `600 16px ${getComputedStyle(canvas).fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Scratch to reveal", width / 2, height / 2);
  ctx.globalCompositeOperation = "destination-out";
  ctx.lineWidth = 34;
  ctx.lineCap = "round";
}

export default function ScratchCover({ onReveal }: { onReveal: () => void }) {
  const cover = useRef<HTMLCanvasElement>(null);
  const last = useRef({ x: 0, y: 0 });

  useLayoutEffect(() => {
    const canvas = cover.current;
    if (!canvas) return;

    // The invite dialog is still hidden when its children mount. Wait for
    // a usable size, then stop observing so resizing won't erase scratches.
    const observer = new ResizeObserver(() => {
      const { clientWidth, clientHeight } = canvas;
      if (!clientWidth || !clientHeight) return;
      observer.disconnect();
      paintFoil(canvas, clientWidth, clientHeight);
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  function scratch(event: PointerEvent<HTMLButtonElement>) {
    const canvas = cover.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !event.isPrimary) return;

    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    const x = (event.clientX - rect.left) * canvas.width / (2 * rect.width);
    const y = (event.clientY - rect.top) * canvas.height / (2 * rect.height);
    if (event.type === "pointerdown") {
      if (event.button !== 0) return;
      button.setPointerCapture(event.pointerId);
      last.current = { x, y };
    }
    if (!button.hasPointerCapture(event.pointerId)) return;

    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.lineTo(x, y);
    ctx.stroke();
    last.current = { x, y };
  }

  function finishStroke() {
    const canvas = cover.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return onReveal();

    // Sample the coating so retracing the same spot doesn't count twice.
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let cleared = 0;
    for (let i = 3; i < data.length; i += 4 * 13) {
      if (data[i] < 128) cleared++;
    }
    if (cleared * 13 >= canvas.width * canvas.height * 0.3) onReveal();
  }

  return (
    <button
      type="button"
      aria-label="Scratch to reveal"
      data-sheet-no-drag
      className="absolute inset-0 w-full cursor-crosshair touch-none select-none overflow-hidden rounded-[16px]"
      onPointerDown={scratch}
      onPointerMove={scratch}
      onPointerUp={finishStroke}
      onClick={(event) => {
        if (event.detail === 0) onReveal();
      }}
    >
      <canvas ref={cover} aria-hidden="true" className="block h-full w-full" />
    </button>
  );
}
