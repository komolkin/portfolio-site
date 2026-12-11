"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { BROWSE_CATEGORY_ARTWORK } from "@/components/worm-app-3/browseCategories";

const PARTICLE_COUNT = 12;
const FLIGHT_STEPS = 32;

export type ConfettiBurst = {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  framed: boolean;
};

export function createConfettiBurst(id: number, source: HTMLElement, frame?: HTMLElement): ConfettiBurst {
  const bounds = source.getBoundingClientRect();
  const frameBounds = frame?.getBoundingClientRect();
  return {
    id,
    x: bounds.left + bounds.width / 2 - (frameBounds?.left ?? 0),
    y: bounds.top + bounds.height * 0.42 - (frameBounds?.top ?? 0),
    width: frameBounds?.width ?? window.innerWidth,
    height: frameBounds?.height ?? window.innerHeight,
    framed: Boolean(frameBounds),
  };
}

function launchParticle(particle: Element, burst: ConfettiBurst, index: number) {
  const { x, y, width, height } = burst;
  const lane = (index + 0.15 + Math.random() * 0.7) / PARTICLE_COUNT;
  const edgeInset = Math.min(24, width * 0.06);
  const destinationX = edgeInset + lane * (width - edgeInset * 2);
  const gravity = height * (1.45 + Math.random() * 0.4);
  const rise = Math.max(0, y - 28) * (0.48 + Math.random() * 0.48);
  const upwardSpeed = Math.sqrt(2 * gravity * rise);
  const fallDistance = Math.max(0, height - y) + 35;
  const duration = (upwardSpeed + Math.sqrt(upwardSpeed ** 2 + 2 * gravity * fallDistance)) / gravity;
  const drag = 1.15 + Math.random() * 0.55;
  const dragDistance = -Math.expm1(-drag * duration);
  const flutter = Math.min(18, width * 0.026) * (0.45 + Math.random() * 0.55);
  const flutterPhase = Math.random() * Math.PI * 2;
  const spin = (index % 2 === 0 ? 1 : -1) * (235 + Math.random() * 265);
  const tumble = 190 + Math.random() * 275;
  const size = 0.72 + Math.random() * 0.36;

  const keyframes = Array.from({ length: FLIGHT_STEPS + 1 }, (_, step) => {
    const progress = step / FLIGHT_STEPS;
    const time = progress * duration;
    const drift = -Math.expm1(-drag * time) / dragDistance;
    const sway = flutter * Math.sin(time * 10 + flutterPhase) * progress;
    const offsetX = (destinationX - x) * drift + sway;
    const offsetY = -upwardSpeed * time + gravity * time ** 2 / 2;
    const opacity = Math.min(1, progress * 18, (1 - progress) / 0.2);
    const scale = size * Math.min(1, 0.35 + progress * 8);

    return {
      opacity,
      transform: `translate3d(${offsetX}px,${offsetY}px,0) perspective(280px) rotateZ(${spin * time}deg) rotateY(${tumble * time}deg) scale(${scale})`,
    };
  });

  return particle.animate(keyframes, {
    duration: duration * 1000,
    delay: Math.random() * 75,
    fill: "both",
  });
}

export default function CategoryConfetti({
  burst,
  onComplete,
}: {
  burst: ConfettiBurst;
  onComplete: (id: number) => void;
}) {
  const layerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

    const animations = Array.from(layer.children, (particle, index) => launchParticle(particle, burst, index));
    void Promise.all(animations.map(({ finished }) => finished)).then(
      () => onComplete(burst.id),
      () => undefined,
    );
    return () => animations.forEach((animation) => animation.cancel());
  }, [burst, onComplete]);

  const layer = (
    <div ref={layerRef} aria-hidden="true" className={`pointer-events-none inset-0 z-[90] overflow-hidden ${burst.framed ? "absolute" : "fixed"}`}>
      {Array.from({ length: PARTICLE_COUNT }, (_, index) => {
        const artwork = BROWSE_CATEGORY_ARTWORK[(burst.id + index) % BROWSE_CATEGORY_ARTWORK.length];
        return (
          <span
            key={index}
            className="absolute -ml-4 -mt-4 size-8 opacity-0 sm:-ml-6 sm:-mt-6 sm:size-12"
            style={{ left: burst.x, top: burst.y }}
          >
            <Image
              src={artwork}
              alt=""
              width={48}
              height={48}
              unoptimized
              loading="eager"
              draggable={false}
              className="size-full object-contain"
            />
          </span>
        );
      })}
    </div>
  );
  return burst.framed ? layer : createPortal(layer, document.body);
}
