import type { Metadata } from "next";
import { Instrument_Serif } from "next/font/google";
import Image from "next/image";
import WormWaitlistHeader from "@/components/worm-landing/WormWaitlistHeader";
import TimePredictionForm from "./TimePredictionForm";
import styles from "./time.module.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-time-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Who’s TIME’s Person of the Year? — Worm",
  description: "Make your pick for TIME’s 2026 Person of the Year.",
};

export default function TimePage() {
  return (
    <div className={`${styles.page} ${instrumentSerif.variable}`}>
      <WormWaitlistHeader />

      <main className={styles.cover}>
        <h1 className={`${styles.headline} ${instrumentSerif.className}`} aria-label="Who’s TIME’s Person of the Year?">
          <span>
            Who’s <Image src="/time/time.svg" alt="" width={71} height={21} className={styles.headlineLogo} priority />’s
          </span>
          <span>Person of the Year?</span>
        </h1>
        <p className={styles.subtitle}>
          <span>Make your prediction for free before Dec 10.</span>{" "}
          <span>Call it right, get rewarded when the <a href="/waitlist">worm app</a> launches.</span>
        </p>
        <TimePredictionForm />
      </main>
    </div>
  );
}
