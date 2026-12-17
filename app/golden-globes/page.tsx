import type { Metadata } from "next";
import Image from "next/image";
import AwardsPage from "../oscars/AwardsPage";
import { markets } from "./markets";
import styles from "./golden-globes.module.css";

export const metadata: Metadata = {
  title: "Golden Globes 2027 Odds & Prediction Markets | Worm",
  description: "Explore the winner odds across the film, television, and podcast categories at the 84th Golden Globes.",
};

export default function GoldenGlobesPage() {
  return (
    <AwardsPage
      title="Golden Globes"
      edition="The 84th Annual Awards"
      wordmark={
        <span className={styles.wordmark}>
          <Image
            src="/golden-globes/golden-globes-logo.png"
            alt="Golden Globes"
            width={1920}
            height={1080}
            priority
            unoptimized
          />
        </span>
      }
      ceremony={{
        startsAt: "2027-01-10T19:30:00-05:00",
        fullDate: "Sunday, January 10, 2027",
        shortDate: "Jan 10, 2027",
        time: "7:30 pm ET",
      }}
      markets={markets}
    />
  );
}
