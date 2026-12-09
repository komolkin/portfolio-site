import type { Metadata } from "next";
import { Instrument_Serif } from "next/font/google";
import Image from "next/image";
import WormWaitlistHeader from "@/components/worm-landing/WormWaitlistHeader";
import TimeCandidateProfiles from "./TimeCandidateProfiles";
import TimePredictionForm from "./TimePredictionForm";
import TimeScrollToTop from "./TimeScrollToTop";
import styles from "./time.module.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-time-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TIME’s 2026 Person of the Year — Worm",
  description: "Make your pick for TIME’s 2026 Person of the Year.",
};

export default function TimePage() {
  return (
    <div className={`${styles.page} ${instrumentSerif.variable}`}>
      <WormWaitlistHeader />

      <main className={styles.cover}>
        <TimePredictionForm>
          <div className={styles.intro}>
            <h1 id="time-heading" tabIndex={-1} className={`${styles.headline} ${instrumentSerif.className}`} aria-label="TIME’s 2026 Person of the Year">
              <Image src="/time/time.svg" alt="" width={71} height={21} className={styles.headlineLogo} priority />’s 2026
              <br />
              Person of the Year
            </h1>
            <p className={styles.subtitle}>
              Get rewarded when the <a href="/waitlist">worm app</a> launches.
            </p>
          </div>
        </TimePredictionForm>
        <TimeCandidateProfiles />
      </main>
      <TimeScrollToTop />
    </div>
  );
}
