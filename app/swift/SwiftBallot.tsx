"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import ExpandableEmailForm from "@/components/worm-landing/ExpandableEmailForm";
import styles from "./swift.module.css";

// Worm market snapshot from December 9, 2026. Each percentage is the Yes probability for that deadline.
const deadlines = [
  { id: "2027-12-31", label: "December 31, 2027", odds: 88, photo: "taylor-swift-folklore-cutout.webp" },
  { id: "2027-06-30", label: "June 30, 2027", odds: 85, photo: "taylor-swift-eras-tour.webp" },
  { id: "2026-12-31", label: "December 31, 2026", odds: 40, photo: "taylor-swift-midnights.webp" },
];

const storageKey = "worm:swift:prediction";

export default function SwiftBallot({ children }: { children: ReactNode }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(false);
  const selectedDeadlineRef = useRef<HTMLInputElement>(null);
  const deadline = deadlines.find(({ id }) => id === picked);

  useEffect(() => {
    try {
      const previous = localStorage.getItem(storageKey);
      if (!previous) return;
      if (deadlines.some(({ id }) => id === previous)) {
        setPicked(previous);
        return;
      }

      const prediction = JSON.parse(previous);
      if (prediction && deadlines.some(({ id }) => id === prediction.deadline) && typeof prediction.email === "string" && prediction.email) {
        setPicked(prediction.deadline);
        setSaved(true);
      }
    } catch {
      // The visitor can still make a selection if browser storage is unavailable.
    }
  }, []);

  function savePrediction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email");
    if (!picked || typeof email !== "string" || !email.trim()) return;

    try {
      localStorage.setItem(storageKey, JSON.stringify({ deadline: picked, email: email.trim() }));
      setSaved(true);
      setError(false);
    } catch {
      setError(true);
    }
  }

  function chooseDeadline(deadline: string | null) {
    setPicked(deadline);
    setError(false);
  }

  return (
    <div className={styles.ballot}>
      <div className={styles.sidebar}>
        <div className={styles.intro}>
          {children}
          <p aria-live="polite">
            {deadline ? `You predicted: ${deadline.label}` : "Pick a deadline for a pregnancy announcement."}
          </p>
        </div>
        <div className={styles.actions}>
          {saved ? (
            <p role="status">Prediction saved on this device.</p>
          ) : (
            <ExpandableEmailForm
              label={picked ? "Make your prediction" : "Choose a deadline"}
              submitLabel="Save prediction"
              collapsedWidth="var(--swift-trigger-width, 220px)"
              expandedWidth="var(--swift-email-width, min(320px, calc(100vw - 5rem)))"
              triggerClassName={styles.predictionTrigger}
              triggerDisabled={!picked}
              autoExpandKey={picked}
              inputClassName={styles.predictionEmail}
              submitClassName={styles.predictionSubmit}
              maxLength={254}
              onSubmit={savePrediction}
              onCollapse={() => {
                selectedDeadlineRef.current?.focus();
                chooseDeadline(null);
              }}
            >
              {error ? <p role="alert">This browser couldn’t save your prediction.</p> : null}
            </ExpandableEmailForm>
          )}
        </div>
      </div>
      <fieldset className={styles.choices} disabled={saved}>
        <legend className="sr-only">Choose a deadline</legend>
        {deadlines.map(({ id, label, odds, photo }, index) => (
          <label
            className={index === 0 ? styles.featured : styles.choice}
            key={id}
            onClick={(event) => {
              const { control } = event.currentTarget;
              if (!saved && picked === id && event.target !== control) {
                event.preventDefault();
                control?.focus();
                chooseDeadline(null);
              }
            }}
          >
            <input
              ref={picked === id ? selectedDeadlineRef : undefined}
              className="sr-only"
              type="radio"
              name="deadline"
              value={id}
              checked={picked === id}
              onChange={() => chooseDeadline(id)}
              onKeyDown={(event) => {
                if (picked === id && event.key === " ") {
                  event.preventDefault();
                  chooseDeadline(null);
                }
              }}
            />
            {index === 0 ? (
              <Image
                className={styles.portrait}
                src={`/swift/${photo}`}
                alt=""
                priority
                width={1160}
                height={1710}
                sizes="(max-width: 840px) 90vw, 440px"
                quality={90}
              />
            ) : (
              <>
                <span className={styles.fill} aria-hidden="true" style={{ width: `${odds}%` }} />
                <span className={styles.thumbnail}>
                  <Image src={`/swift/${photo}`} alt="" fill sizes="56px" />
                </span>
              </>
            )}
            <span className={styles.outcome}>
              <span>{label}</span>
              <span className={styles.odds}>{odds}%<span className="sr-only"> chance of Yes</span></span>
            </span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
