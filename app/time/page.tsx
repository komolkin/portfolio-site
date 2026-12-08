import type { Metadata } from "next";
import Image from "next/image";
import TimePredictionForm from "./TimePredictionForm";
import styles from "./time.module.css";

export const metadata: Metadata = {
  title: "Who’s TIME’s Person of the Year? — Worm",
  description: "Make your pick for TIME’s 2026 Person of the Year.",
};

const wormUrl = "https://www.worm.wtf";

const categories = [
  { label: "Trending", path: "/" },
  { label: "Combos", path: "/combos", accent: styles.combosLink },
  { label: "Live", path: "/live" },
  { label: "Leverage", path: "/leverage" },
  { label: "Premier League", path: "/sports/epl", accent: styles.leagueLink },
  { label: "Politics", path: "/politics" },
  { label: "Sports", path: "/sports" },
  { label: "Crypto", path: "/crypto" },
  { label: "Tech", path: "/tech" },
  { label: "Finance", path: "/finance" },
  { label: "Culture", path: "/culture" },
  { label: "Weather", path: "/weather" },
  { label: "WTF", path: "/wtf" },
];

export default function TimePage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.topbar}>
          <nav className={styles.primaryNav} aria-label="Worm">
            <a href={wormUrl} className={styles.brand} aria-label="Worm home">
              <Image src="/time/worm.png" alt="" width={36} height={28} />
            </a>
            <a href={wormUrl} className={styles.marketsLink}>Markets</a>
            <a href={`${wormUrl}/social`}>Social</a>
          </nav>

          <a className={styles.searchLink} href={`${wormUrl}/search`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <circle cx="10.75" cy="10.75" r="6.25" />
              <path d="m15.25 15.25 4.5 4.5" />
            </svg>
            Search markets
          </a>

          <div className={styles.headerActions}>
            <a className={styles.headerButton} href={`${wormUrl}/waitlist`}>Get the app</a>
            <details className={styles.headerMenu}>
              <summary className={styles.menuButton} aria-label="More Worm links">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                  <path d="M5 6h14M5 12h14M5 18h14" />
                </svg>
              </summary>
              <nav className={styles.menuLinks} aria-label="More Worm links">
                <a href={`${wormUrl}/oscars`}>Oscars</a>
                <a href="https://docs.worm.wtf">Docs</a>
                <a href="https://x.com/wormwtf">Worm on X</a>
              </nav>
            </details>
          </div>
        </div>

        <nav className={styles.categoryNav} aria-label="Market categories">
          <ul>
            {categories.map(({ label, path, accent }) => (
              <li key={path}>
                <a className={accent} href={`${wormUrl}${path}`}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className={styles.layout}>
        <div className={styles.intro}>
          <h1>
            <span>who’s TIME’s</span>
            <span className={styles.mutedHeadline}>person of</span>
            <span>the year<span className={styles.questionMark}>?</span></span>
          </h1>
          <p>Make your prediction for TIME’s 2026 Person of the Year.</p>
        </div>

        <section className={styles.cover} aria-label="Choose your Person of the Year">
          <div className={styles.coverHeader}>
            <Image src="/time/time.svg" alt="TIME" width={180} height={53} priority />
            <span>2026</span>
          </div>
          <TimePredictionForm />
        </section>
      </main>
    </div>
  );
}
