import type { Metadata } from "next";
import Image from "next/image";
import TimePredictionForm from "./TimePredictionForm";
import styles from "./time.module.css";

export const metadata: Metadata = {
  title: "Who’s TIME’s Person of the Year? — Worm",
  description: "Make your pick for TIME’s 2026 Person of the Year.",
};

export default function TimePage() {
  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <a href="https://www.worm.wtf/" className={styles.brand} aria-label="Worm home">
          <Image src="/time/worm.png" alt="" width={54} height={44} />
          <span>worm</span>
        </a>
        <a className={styles.textLink} href="https://www.worm.wtf/waitlist">the app is coming.</a>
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
