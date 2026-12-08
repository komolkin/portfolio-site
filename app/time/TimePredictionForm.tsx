"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import ExpandableEmailForm from "@/components/worm-landing/ExpandableEmailForm";
import styles from "./time.module.css";

const candidates = [
  { id: "james", name: "James Talarico", odds: 28.6 },
  { id: "abdul", name: "Abdul El-Sayed", odds: 18 },
  { id: "scott", name: "Scott Colom", odds: 18 },
  { id: "adam", name: "Adam Hamilton", odds: 15 },
  { id: "annie", name: "Annie Andrews", odds: 17 },
  { id: "mary", name: "Mary Peltola", odds: 14 },
] as const;

const predictionKey = "worm:time-2026:prediction";
type CandidateId = (typeof candidates)[number]["id"];

export default function TimePredictionForm() {
  const [picked, setPicked] = useState<CandidateId | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const candidate = candidates.find(({ id }) => id === picked);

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
        {candidates.map(({ id, name, odds }) => (
          <label
            key={id}
            className={styles.choice}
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
                <span className={styles.odds}>{odds}%</span>
              </span>
              <span className={styles.portrait}>
                <Image
                  src={`/time/portraits/${id}-cutout.webp`}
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
          <p className={styles.saved} role="status">Your prediction is saved in this browser.</p>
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
