"use client";

import { animate, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import ExpandableEmailForm from "@/components/worm-landing/ExpandableEmailForm";
import styles from "./time.module.css";

const candidates = [
  { id: "james", name: "James Talarico", odds: 28.6, portrait: "james-cutout.webp" },
  { id: "abdul", name: "Abdul El-Sayed", odds: 18, portrait: "abdul-illustrated.webp" },
  { id: "scott", name: "Scott Colom", odds: 18, portrait: "scott-illustrated.webp" },
  { id: "adam", name: "Adam Hamilton", odds: 15, portrait: "adam-illustrated.webp" },
  { id: "annie", name: "Annie Andrews", odds: 17, portrait: "annie-illustrated.webp" },
  { id: "mary", name: "Mary Peltola", odds: 14, portrait: "mary-cutout.webp" },
] as const;

const predictionKey = "worm:time-2026:prediction";
type CandidateId = (typeof candidates)[number]["id"];

export default function TimePredictionForm() {
  const [picked, setPicked] = useState<CandidateId | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [oddsProgress, setOddsProgress] = useState(1);
  const reducedMotion = useReducedMotion();
  const candidate = candidates.find(({ id }) => id === picked);

  useEffect(() => {
    if (reducedMotion) {
      setOddsProgress(1);
      return;
    }

    const startProgress = 0.45;
    setOddsProgress(startProgress);
    const count = animate(startProgress, 1, {
      delay: 0.17,
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: setOddsProgress,
    });

    return () => count.stop();
  }, [reducedMotion]);

  function submitPrediction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const enteredEmail = new FormData(event.currentTarget).get("email");
    if (typeof enteredEmail !== "string" || !enteredEmail.trim()) return;
    if (!candidate) {
      setError("Choose a candidate before submitting.");
      return;
    }

    const nextEmail = enteredEmail.trim();
    try {
      localStorage.setItem(predictionKey, JSON.stringify({ candidate: candidate.id, email: nextEmail }));
      setError(null);
      setSaved(true);
    } catch {
      setError("This browser couldn’t save your prediction.");
    }
  }

  function clearPrediction() {
    setPicked(null);
    setError(null);
  }

  return (
    <div className={styles.form}>
      <fieldset className={styles.choices} aria-label="Your prediction" disabled={saved}>
        {candidates.map(({ id, name, odds, portrait }, index) => (
          <label
            key={id}
            className={styles.choice}
            style={{ animationDelay: `${140 + index * 35}ms` }}
            onClick={(event) => {
              const { control } = event.currentTarget;
              if (!saved && id === picked && event.target !== control) {
                event.preventDefault();
                control?.focus();
                clearPrediction();
              }
            }}
          >
            <input
              type="radio"
              name="candidate"
              value={id}
              checked={id === picked}
              onKeyDown={(event) => {
                if (id === picked && event.key === " ") {
                  event.preventDefault();
                  clearPrediction();
                }
              }}
              onChange={() => {
                setPicked(id);
                setError(null);
              }}
              className="sr-only"
            />
            <span className={styles.choiceBody}>
              <span className={styles.candidateDetails}>
                <span className={styles.candidateName}>{name}</span>
                <span className="sr-only">{odds}%</span>
                <span className={styles.odds} aria-hidden="true">
                  {Number((odds * oddsProgress).toFixed(Number.isInteger(odds) ? 0 : 1))}%
                </span>
              </span>
              <span className={styles.portrait}>
                <Image
                  src={`/time/portraits/${portrait}`}
                  alt=""
                  fill
                  sizes="(max-width: 767px) calc(45vw - 15px), 155px"
                />
              </span>
            </span>
          </label>
        ))}
      </fieldset>

      <div className={styles.actions}>
        {saved ? (
          <p className={styles.saved} role="status">
            Predicted! We&apos;ll let you know when the <a href="/waitlist">Worm app</a> is ready and you can get reward!
          </p>
        ) : (
          <ExpandableEmailForm
            label={candidate ? "Make your prediction" : "Choose Person of the Year"}
            submitLabel="Save prediction"
            collapsedWidth={270}
            triggerClassName={styles.predictionTrigger}
            triggerDisabled={!candidate}
            submitClassName={styles.predictionSave}
            maxLength={254}
            onSubmit={submitPrediction}
            onCollapse={() => setError(null)}
          >
            {error ? <p className={styles.error} role="alert">{error}</p> : null}
          </ExpandableEmailForm>
        )}
      </div>
    </div>
  );
}
