"use client";

import { MeshGradient } from "@paper-design/shaders-react";
import { useEffect, useRef, useState } from "react";
import styles from "./oscars.module.css";

const colors = ["#c9a64e00", "#d9b86638", "#9e692122", "#f0d48a32"];

export default function AwardsBackground() {
  const layer = useRef<HTMLDivElement>(null);
  const [canAnimate, setCanAnimate] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function updateMotion() {
      if (preference.matches) {
        setCanAnimate(false);
        return;
      }

      const context = document.createElement("canvas").getContext("webgl2");
      context?.getExtension("WEBGL_lose_context")?.loseContext();
      setCanAnimate(context !== null);
    }

    updateMotion();
    preference.addEventListener("change", updateMotion);
    return () => preference.removeEventListener("change", updateMotion);
  }, []);

  useEffect(() => {
    if (!layer.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(layer.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={styles.shaderBackground} ref={layer} aria-hidden="true">
      {canAnimate && (
        <MeshGradient
          width="100%"
          height="100%"
          colors={colors}
          distortion={0.28}
          swirl={0.12}
          grainMixer={0}
          grainOverlay={0}
          speed={visible ? 0.24 : 0}
          maxPixelCount={500_000}
        />
      )}
    </div>
  );
}
