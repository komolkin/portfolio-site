"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./time.module.css";

export default function TimeScrollToTop() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const page = buttonRef.current?.parentElement;
    if (!page) return;

    const updateVisibility = () => setVisible(page.scrollTop >= 240);
    updateVisibility();
    page.addEventListener("scroll", updateVisibility, { passive: true });

    return () => page.removeEventListener("scroll", updateVisibility);
  }, []);

  return (
    <button
      ref={buttonRef}
      className={styles.scrollToTop}
      type="button"
      aria-label="Scroll to top"
      data-visible={visible}
      tabIndex={visible ? 0 : -1}
      onClick={(event) => {
        const page = event.currentTarget.parentElement;
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        page?.querySelector<HTMLElement>("#time-heading")?.focus({ preventScroll: true });
        page?.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" });
      }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5m-6 6 6-6 6 6" />
      </svg>
    </button>
  );
}
