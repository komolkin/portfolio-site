"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { awardNames, history, trend } from "./data";
import styles from "./oscars.module.css";

const nominationsAt = Date.parse("2027-01-21T08:30:00-05:00");
const countdownUnits = [
  ["Days", 86400],
  ["Hrs", 3600],
  ["Mins", 60],
  ["Secs", 1],
] as const;

export function Countdown() {
  const [seconds, setSeconds] = useState<number>();
  useEffect(() => {
    const update = () => setSeconds(Math.max(0, Math.floor((nominationsAt - Date.now()) / 1000)));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className={styles.countdown}>
      <p className={styles.kicker}>{seconds === 0 ? "Nominations" : "Nominations announced in"}</p>
      {seconds === 0 ? <p>January 21, 2027</p> : (
        <div className={styles.clock} role="timer">
          {countdownUnits.map(([label, divisor], index) => {
            const amount = Math.floor((seconds ?? 0) / divisor);
            const value = index === 0 ? amount : amount % (index === 1 ? 24 : 60);
            return <span key={label}><strong>{seconds === undefined ? "–" : String(value).padStart(2, "0")}</strong><small>{label}</small></span>;
          })}
        </div>
      )}
    </div>
  );
}

const years = [2026, 2025, 2024, 2023, 2022];

export function History() {
  const [year, setYear] = useState(years[0]);
  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const direction = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    let next = index;
    if (direction) next = (index + direction + years.length) % years.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = years.length - 1;
    else return;
    event.preventDefault();
    setYear(years[next]);
    document.getElementById(`awards-tab-${years[next]}`)?.focus();
  }

  return (
    <div className={styles.history}>
      <div className={styles.tabs} role="tablist" aria-label="Ceremony year">
        {years.map((item, index) => (
          <button key={item} type="button" role="tab" id={`awards-tab-${item}`} aria-controls={`awards-results-${item}`}
            aria-selected={year === item} tabIndex={year === item ? 0 : -1}
            onClick={() => setYear(item)} onKeyDown={(event) => move(event, index)}>{item}</button>
        ))}
      </div>
      {years.map((item) => (
        <div key={item} id={`awards-results-${item}`} className={styles.tableFrame} role="tabpanel" aria-labelledby={`awards-tab-${item}`} hidden={item !== year}>
          {item === year && <table className={styles.table}>
            <caption className={styles.srOnly}>The {year} Oscars headline winners and the noon ET favorite on ceremony day</caption>
            <thead><tr><th scope="col">Category</th><th scope="col">Winner</th><th scope="col">Noon ET favorite</th></tr></thead>
            <tbody>{history[year].map(([winner, chance, favorite], index) => (
              <tr key={awardNames[index]}><th scope="row">{awardNames[index]}</th><td>{winner}</td>
                <td className={favorite ? styles.upset : undefined}><svg aria-label={favorite ? "Favorite lost" : "Favorite won"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d={favorite ? "m6 6 12 12M18 6 6 18" : "m4 12 5 5L20 6"} />
                </svg>{favorite ?? "Favorite"} at {chance}%</td></tr>
            ))}</tbody>
          </table>}
        </div>
      ))}
    </div>
  );
}

const series = trend.map((entry) => ({
  ...entry,
  coordinates: entry.points.split(" ").map((pair) => pair.split(",").map(Number)),
}));
const trendDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const trendStart = Date.UTC(2026, 6, 30);
const trendEnd = Date.UTC(2026, 11, 9);
const labelOffsets = [60, 116, 208];

export function Trend() {
  const [pointer, setPointer] = useState<number>();
  const hoverDate = pointer === undefined ? undefined : trendDate.format(trendStart + pointer / 1000 * (trendEnd - trendStart));
  const hoveredValues = pointer === undefined ? [] : series.flatMap(({ title, color, coordinates }) => {
    const next = coordinates.findIndex(([x]) => x >= pointer);
    if (next < 0 || pointer < coordinates[0][0]) return [];
    const [x2, y2] = coordinates[next];
    const [x1, y1] = coordinates[Math.max(next - 1, 0)];
    const y = x1 === x2 ? y2 : y1 + (y2 - y1) * (pointer - x1) / (x2 - x1);
    return [{ title, color, y, chance: Math.round(70 * (1 - y / 288)) }];
  });

  return (
    <figure className={styles.chart}>
      <div className={styles.plotFrame}>
        <div className={styles.plot} onPointerLeave={() => setPointer(undefined)} onPointerCancel={() => setPointer(undefined)}
          onPointerMove={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            setPointer(Math.max(0, Math.min(1000, (event.clientX - rect.x) * 1000 / rect.width)));
          }}>
          <svg viewBox="0 0 1000 288" preserveAspectRatio="none" role="img" aria-label="Best Picture odds from July 30 to December 9">
            {series.map(({ title, color, points }) =>
              <polyline key={title} points={points} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />)}
            {pointer !== undefined && <>
              <line x1={pointer} x2={pointer} y1={0} y2={288} />
              {hoveredValues.map(({ title, color, y }) => <circle key={title} cx={pointer} cy={y} r={4} fill={color} />)}
            </>}
          </svg>
          {pointer !== undefined && <div className={styles.plotTooltip} style={{ left: `${Math.max(29, Math.min(71, pointer / 10))}%` }} aria-hidden="true">
            <strong>{hoverDate}</strong>
            {hoveredValues.map(({ title, chance, color }) => <span key={title} style={{ color }}>{title} · {chance}%</span>)}
          </div>}
        </div>
        <ul className={styles.plotLabels}>
          {series.map(({ title, color, chance }, index) => (
            <li key={title} style={{ top: `${labelOffsets[index] / 288 * 100}%` }}>
              <span style={{ color }}>{title}</span><strong>{chance}%</strong>
            </li>
          ))}
        </ul>
      </div>
      <figcaption className={styles.legend}>
        {trend.map(({ title, color }) => <span key={title}><i style={{ backgroundColor: color }} aria-hidden="true" />{title}</span>)}
      </figcaption>
      <p className={styles.chartSummary}>In the Best Picture odds since Jul 30, The Odyssey moved from 49% to 46%, You Can See Everything moved from 1% to 34%, and La Bola Negra moved from 7% to 11%.</p>
    </figure>
  );
}
