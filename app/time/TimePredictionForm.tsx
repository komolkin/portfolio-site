"use client";

import { animate, useReducedMotion } from "framer-motion";
import { GlimmScope, type GlimmScopeHandle } from "glimm/react";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type MouseEvent, type ReactNode } from "react";
import ExpandableEmailForm from "@/components/worm-landing/ExpandableEmailForm";
import { candidates, type CandidateId } from "./candidates";
import styles from "./time.module.css";

const predictionKey = "worm:time-2026:prediction";
const featuredCandidate = candidates.reduce((leader, candidate) =>
  candidate.odds > leader.odds ? candidate : leader,
);
const ballotCandidates = [
  featuredCandidate,
  ...candidates.filter(({ id }) => id !== featuredCandidate.id),
];

export default function TimePredictionForm({ children }: { children: ReactNode }) {
  const [picked, setPicked] = useState<CandidateId | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [oddsProgress, setOddsProgress] = useState(1);
  const successSweepRef = useRef<GlimmScopeHandle>(null);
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

  useEffect(() => {
    if (!saved || reducedMotion) return;
    const sweep = successSweepRef.current?.play();
    return () => sweep?.cancel();
  }, [saved, reducedMotion]);

  function submitPrediction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const enteredEmail = new FormData(event.currentTarget).get("email");
    if (typeof enteredEmail !== "string" || !enteredEmail.trim()) return;
    if (!picked) {
      setError("Choose a candidate before submitting.");
      return;
    }

    const nextEmail = enteredEmail.trim();
    try {
      localStorage.setItem(predictionKey, JSON.stringify({ candidate: picked, answer: "Yes", email: nextEmail }));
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

  function clearIfSelected(event: MouseEvent<HTMLLabelElement>) {
    const { control } = event.currentTarget;
    if (!saved && control instanceof HTMLInputElement && control.checked && event.target !== control) {
      event.preventDefault();
      control.focus();
      clearPrediction();
    }
  }

  return (
    <div className={styles.form}>
      {!reducedMotion && (
        <div className={styles.successSweep} aria-hidden="true">
          <GlimmScope
            ref={successSweepRef}
            direction="btt"
            origin={[0.5, 1]}
            originOffset={[0, 0]}
            palette="prism"
            bandTight={14}
            curve={0.12}
            fade={[0.85, 1]}
            pageEffect={false}
            style={{ width: "100%", height: "100%" }}
          >
            {null}
          </GlimmScope>
        </div>
      )}
      <div className={styles.sidebar}>
        <div className={styles.intro}>
          {children}
          {!saved && (
            <p className={styles.subtitle} aria-live="polite">
              {candidate ? `You predicted: ${candidate.name}` : (
                <>Get rewarded when the <a href="/waitlist">worm app</a> launches.</>
              )}
            </p>
          )}
        </div>
        <div className={styles.actions}>
          {saved ? (
            <p className={styles.saved} role="status">Predicted!</p>
          ) : (
            <ExpandableEmailForm
              label={candidate ? "Make your prediction" : "Choose Person of the Year"}
              emailPlaceholder="Enter your email to get rewarded"
              submitLabel="Save prediction"
              collapsedWidth={270}
              expandedWidth="min(320px, calc(100vw - 5rem))"
              triggerClassName={styles.predictionTrigger}
              triggerDisabled={!candidate}
              autoExpandKey={picked}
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
      <fieldset className={styles.choices} aria-label="Your prediction" disabled={saved}>
        {ballotCandidates.map(({ id, name, odds, portrait }, index) => (
          <label
            key={id}
            className={index === 0 ? `${styles.choice} ${styles.featured}` : styles.choice}
            style={{
              animationDelay: `${140 + index * 35}ms`,
              "--odds-width": `${odds * oddsProgress}%`,
            } as CSSProperties}
            onClick={clearIfSelected}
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
                  sizes={index === 0 ? "(max-width: 600px) 90vw, (max-width: 840px) 540px, 465px" : "60px"}
                />
              </span>
            </span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
