import type { Metadata } from "next";
import Image from "next/image";
import AwardsPage from "../oscars/AwardsPage";
import { markets } from "./markets";

export const metadata: Metadata = {
  title: "Critics Choice Awards 2027 Odds & Prediction Markets | Worm",
  description: "Explore the winner odds for Best Picture, Director, and the acting categories at the 32nd Critics Choice Awards.",
};

export default function CriticsChoiceAwardsPage() {
  return (
    <AwardsPage
      title="Critics Choice Awards"
      edition="The 32nd Annual Awards"
      wordmark={
        <Image
          src="/critics-choice-awards/critics-choice-logo.png"
          alt="Critics Choice Awards"
          width={1729}
          height={910}
          priority
          unoptimized
        />
      }
      ceremony={{
        startsAt: "2027-01-03T19:00:00-05:00",
        fullDate: "Sunday, January 3, 2027",
        shortDate: "Jan 3, 2027",
        time: "7 pm ET",
      }}
      markets={markets}
    />
  );
}
