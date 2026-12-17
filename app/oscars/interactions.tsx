"use client";

import NumberFlow from "@number-flow/react";
import { useEffect, useState } from "react";
import styles from "./oscars.module.css";

const countdownFormat = { minimumIntegerDigits: 2 };
const countdownUnits = [
  ["d", "days", 86400],
  ["h", "hours", 3600],
  ["m", "minutes", 60],
  ["s", "seconds", 1],
] as const;

export function Countdown({ endsAt, label, expiredText }: {
  endsAt: string;
  label: string;
  expiredText?: string;
}) {
  const [seconds, setSeconds] = useState<number>();
  useEffect(() => {
    const deadline = Date.parse(endsAt);
    const update = () => setSeconds(Math.max(0, Math.floor((deadline - Date.now()) / 1000)));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [endsAt]);

  if (seconds === 0 && !expiredText) return null;

  return (
    <>
      <span aria-hidden="true">·</span>
      {seconds === 0 ? <span>{expiredText}</span> : (
        <span className={styles.clock} role="timer" aria-label={label}>
          {countdownUnits.map(([unit, unitLabel, divisor], index) => {
            const amount = Math.floor((seconds ?? 0) / divisor);
            const value = index === 0 ? amount : amount % (index === 1 ? 24 : 60);
            return (
              <span key={unit}>
                {seconds === undefined ? "–" : <NumberFlow value={value} format={countdownFormat} trend={-1} />}
                <span aria-hidden="true">{unit}</span>
                <span className={styles.srOnly}> {unitLabel}</span>
              </span>
            );
          })}
        </span>
      )}
    </>
  );
}
