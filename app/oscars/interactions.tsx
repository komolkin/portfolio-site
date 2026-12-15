"use client";

import NumberFlow from "@number-flow/react";
import { useEffect, useState } from "react";
import styles from "./oscars.module.css";

const nominationsAt = Date.parse("2027-01-21T08:30:00-05:00");
const countdownFormat = { minimumIntegerDigits: 2 };
const countdownUnits = [
  ["d", "days", 86400],
  ["h", "hours", 3600],
  ["m", "minutes", 60],
  ["s", "seconds", 1],
] as const;

export function Countdown() {
  const [seconds, setSeconds] = useState<number>();
  useEffect(() => {
    const update = () => setSeconds(Math.max(0, Math.floor((nominationsAt - Date.now()) / 1000)));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (seconds === 0) return <span>Nominations Jan 21</span>;

  return (
    <span className={styles.clock} role="timer" aria-label="Time until nominations are announced">
      {countdownUnits.map(([unit, label, divisor], index) => {
        const amount = Math.floor((seconds ?? 0) / divisor);
        const value = index === 0 ? amount : amount % (index === 1 ? 24 : 60);
        return (
          <span key={unit}>
            {seconds === undefined ? "–" : <NumberFlow value={value} format={countdownFormat} trend={-1} />}
            <span aria-hidden="true">{unit}</span>
            <span className={styles.srOnly}> {label}</span>
          </span>
        );
      })}
    </span>
  );
}
