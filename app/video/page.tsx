import type { Metadata } from "next";
import { allo } from "@/lib/fonts";
import WormVideo from "./WormVideo";

export const metadata: Metadata = {
  title: "Worm — Video",
};

export default function WormVideoPage() {
  return <WormVideo className={allo.className} />;
}
