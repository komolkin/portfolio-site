import type { Metadata } from "next";
import { Barlow_Condensed } from "next/font/google";
import WormLandingFooter from "@/components/worm-landing/WormLandingFooter";
import WormWaitlistHeader from "@/components/worm-landing/WormWaitlistHeader";
import { instrumentSans } from "@/lib/fonts";
import SwiftBallot from "./SwiftBallot";
import styles from "./swift.module.css";

const marketTitle = "Taylor Swift pregnant by...?";
const condensedFont = Barlow_Condensed({
  subsets: ["latin"],
  weight: "600",
  style: ["normal", "italic"],
  variable: "--swift-condensed-font",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${marketTitle} — Worm`,
  description: "See the Worm market odds for when Taylor Swift will announce a pregnancy and make your prediction.",
};

export default function SwiftPage() {
  return (
    <div className={`${styles.page} ${instrumentSans.className} ${condensedFont.variable}`}>
      <WormWaitlistHeader theme="dark" />
      <main className={styles.main}>
        <SwiftBallot>
          <h1>{marketTitle}</h1>
        </SwiftBallot>
        <section className={styles.context} aria-labelledby="swift-context-heading">
          <h2 id="swift-context-heading">What&apos;s happening?</h2>
          <p>
            Taylor Swift married Travis Kelce in July 2026, yet no official announcement or verified reporting confirms a pregnancy as of early December. Recent speculation stems from her December 2 appearance at The Hollywood Reporter’s Women in Entertainment gala in a flared pink Valentino dress and subsequent outings, including a Toy Story 5 Q&amp;A, where social media users interpreted clothing fit and hand positioning as potential signs. These claims remain entirely unverified, with Swift having previously criticized invasive commentary on women’s bodies. Trader sentiment on related markets reflects the intense but unconfirmed online buzz rather than any confirmed industry or personal developments, underscoring the high uncertainty typical of celebrity personal-life resolutions.
          </p>
          <details className={styles.credits}>
            <summary>Photo credits</summary>
            <div>
              Concert photos by Paolo Villanueva (<a href="https://commons.wikimedia.org/wiki/File:Taylor_Swift_Eras_08092023-589.jpg">Folklore</a>, <a href="https://commons.wikimedia.org/wiki/File:Taylor_Swift_The_Eras_Tour_Midnights_Era_Set_(53110095798)_(cropped).jpg">Midnights</a>, <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>). Cropped for this page. The featured photo’s background was removed.
            </div>
          </details>
        </section>
      </main>
      <WormLandingFooter theme="dark" />
    </div>
  );
}
