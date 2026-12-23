import type { Metadata } from "next";
import WormMain from "./WormMain";

export const metadata: Metadata = {
  title: "Worm — Markets",
  description: "Explore trending prediction markets and sports matchups.",
};

export default function WormMainPage() {
  return <WormMain />;
}
