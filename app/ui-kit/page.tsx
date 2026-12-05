import type { Metadata } from "next";
import { allo } from "@/lib/fonts";
import WormUiKit from "@/components/worm-app-3/WormUiKit";
import "../worm-app-3/worm-fonts.css";

export const metadata: Metadata = {
  title: "Worm UI kit",
  description: "Interactive component previews for Worm.",
};

export default function UiKitPage() {
  return (
    <main
      className={`worm-app-frame overflow-y-auto overscroll-contain text-black antialiased ${allo.variable} ${allo.className}`}
      style={{ backgroundColor: "#F7F7F7", height: "100dvh", minHeight: 0 }}
    >
      <WormUiKit />
    </main>
  );
}
