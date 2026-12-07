"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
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
  const [email, setEmail] = useState("");
  const [saved, setSaved] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const candidate = candidates.find(({ id }) => id === picked);

  useEffect(() => {
    try {
      const previous = JSON.parse(localStorage.getItem(predictionKey) ?? "null");
      const match = candidates.find(({ id }) => id === previous?.candidate);
      if (match && typeof previous.email === "string") {
        setPicked(match.id);
        setEmail(previous.email);
        setSaved(true);
      }
    } catch {
      // The form remains available when storage is disabled.
    }
  }, []);

  function submitPrediction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!candidate) return;
    try {
      localStorage.setItem(predictionKey, JSON.stringify({ candidate: candidate.id, email: email.trim() }));
      setStorageError(false);
      setSaved(true);
    } catch {
      setStorageError(true);
    }
  }

  return (
    <form className={styles.form} onSubmit={submitPrediction}>
      <div className={styles.formHeader}>
        <p id="time-prediction-label">Your prediction</p>
        <a
          href="https://www.worm.wtf/event/time-person-of-the-year-2026"
          title="Odds from December 6, 2026. See Worm for current odds."
          className={styles.textLink}
        >
          Worm odds · Dec 6
        </a>
      </div>

      <fieldset className={styles.choices} aria-labelledby="time-prediction-label" disabled={saved}>
        {candidates.map(({ id, name, odds }) => (
          <label key={id} className={styles.choice}>
            <input
              type="radio"
              name="candidate"
              value={id}
              checked={id === picked}
              onChange={() => setPicked(id)}
              className="sr-only"
            />
            <span className={styles.choiceBody}>
              <span className={styles.portrait}>
                <Image
                  src={`/time/${id}.jpg`}
                  alt=""
                  fill
                  sizes="(max-width: 520px) 42vw, 165px"
                />
                <span className={styles.odds}>{odds}%</span>
                <span className={styles.selectMark} aria-hidden="true">{id === picked ? "✓" : "+"}</span>
              </span>
              <span className={styles.candidateName}>{name}</span>
            </span>
          </label>
        ))}
      </fieldset>

      {saved && candidate ? (
        <div className={styles.actions}>
          <p className={styles.saved} role="status">Prediction saved for {candidate.name}.</p>
          <button type="button" className={styles.submit} onClick={() => setSaved(false)}>Change prediction</button>
        </div>
      ) : (
        <div className={styles.actions}>
          <label className={styles.emailLabel} htmlFor="time-email">Your email</label>
          <input
            id="time-email"
            className={styles.email}
            type="email"
            value={email}
            onChange={(event) => setEmail(event.currentTarget.value)}
            autoComplete="email"
            maxLength={254}
            required
            placeholder="you@example.com"
          />
          <button className={styles.submit} type="submit" disabled={!candidate}>Submit my prediction</button>
          {storageError && <p className={styles.error} role="alert">This browser couldn’t save your prediction.</p>}
        </div>
      )}
      <p className={styles.note}>
        Preview · Your prediction and email stay in this browser. <a href="https://www.worm.wtf/waitlist">Join the Worm waitlist</a>.
      </p>
    </form>
  );
}
