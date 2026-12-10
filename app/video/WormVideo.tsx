"use client";

import { useCallback, useEffect, useState } from "react";
import ChromeCrateModel from "@/components/worm-landing/ChromeCrateModel";
import { playPreset, type Preset } from "@/lib/sfx";
import styles from "./video.module.css";

const WAITLIST = "worm.wtf/waitlist";
const CHARACTER_MS = 82;
const END_CARD_MS = 4000;

// Wisp (lift) by Bencho, Copyright (c) 2026 Lorenzo Cabra (MIT).
// https://github.com/cabralorenzo/bencho/blob/main/sounds/sounds.ts
const LIFT: Preset = {
  masterGain: 3,
  layers: [{
    kind: "tone",
    waveform: "sine",
    frequency: 660,
    sweep: { frequency: 720, duration: 0.038 },
    attack: 0.004,
    decay: 0.034,
    peak: 0.028,
    endGain: 0.0001,
  }],
};

export default function WormVideo({ className }: { className: string }) {
  const [phase, setPhase] = useState<"idle" | "box" | "typing" | "ended">("idle");
  const [modelReady, setModelReady] = useState(false);
  const [characters, setCharacters] = useState(0);
  const revealReady = useCallback(() => setModelReady(true), []);
  const complete = characters === WAITLIST.length;
  const playing = phase === "box" || phase === "typing";
  const animating = playing && !complete;
  const flying = phase === "box" && modelReady;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function finishWithoutMotion() {
      if (!animating || !preference.matches) return;
      setPhase("typing");
      setCharacters(WAITLIST.length);
    }
    preference.addEventListener("change", finishWithoutMotion);
    finishWithoutMotion();
    return () => preference.removeEventListener("change", finishWithoutMotion);
  }, [animating]);

  useEffect(() => {
    if (phase !== "typing" || complete) return;

    let count = 0;
    let timer: number;
    function typeCharacter() {
      count += 1;
      setCharacters(count);
      playPreset(LIFT);
      if (count < WAITLIST.length) timer = window.setTimeout(typeCharacter, CHARACTER_MS);
    }
    timer = window.setTimeout(typeCharacter, CHARACTER_MS);
    return () => window.clearTimeout(timer);
  }, [phase, complete]);

  useEffect(() => {
    if (phase !== "typing" || !complete) return;
    const timer = window.setTimeout(() => setPhase("ended"), END_CARD_MS);
    return () => window.clearTimeout(timer);
  }, [phase, complete]);

  function play() {
    if (playing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("typing");
      setCharacters(WAITLIST.length);
      return;
    }
    if (complete) setModelReady(false);
    setCharacters(0);
    setPhase("box");
  }

  return (
    <main className={`${styles.stage} ${className}`}>
      {(phase === "idle" || phase === "box") && (
        <div
          className={`${styles.box} ${flying ? styles.departure : ""}`}
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) setPhase("typing");
          }}
        >
          <ChromeCrateModel
            standalone
            interactive={false}
            className={`${styles.cube} ${flying ? styles.liftoff : ""}`}
            onReady={revealReady}
          />
        </div>
      )}
      {phase === "typing" && (
        <h1 className={styles.title}>
          {complete ? (
            <a href="/waitlist">{WAITLIST}</a>
          ) : (
            <span className={styles.type} aria-hidden="true">
              <span className={styles.measure}>{WAITLIST}</span>
              <span>{WAITLIST.slice(0, characters)}<span className={styles.caret} /></span>
            </span>
          )}
        </h1>
      )}
      <button
        type="button"
        className={styles.play}
        aria-disabled={playing}
        tabIndex={playing ? -1 : undefined}
        onClick={play}
      >
        {phase === "ended" ? "Replay" : "Play"}
      </button>
    </main>
  );
}
