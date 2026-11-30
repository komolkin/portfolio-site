"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { FootballMatchScore } from "@/lib/polymarketscan";
import { MARKET_COLORS } from "./marketColors";

type Team = { name: string; logo: string };

export type FootballMatch = {
  title: string;
  home: Team;
  away: Team;
  kickoff: string;
  kickoffLabel: string;
  scoreUrl: string;
  drawPercent: number;
  previewScore?: { home: number; away: number };
};

export default function MatchScoreboard({ match }: { match: FootballMatch }) {
  const [score, setScore] = useState<FootballMatchScore | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let timer: number | undefined;
    const kickoff = Date.parse(match.kickoff);

    async function refreshScore() {
      try {
        const response = await fetch(match.scoreUrl, { signal: controller.signal });
        if (!response.ok) throw new Error("Score unavailable");
        const result: FootballMatchScore = await response.json();
        if (controller.signal.aborted) return;
        setScore(result);
        setUnavailable(false);
        if (result.status === "final") return;
      } catch {
        if (controller.signal.aborted) return;
        setUnavailable(Date.now() >= kickoff);
      }

      timer = window.setTimeout(refreshScore, Date.now() < kickoff - 60_000 ? 60_000 : 15_000);
    }

    void refreshScore();
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [match.kickoff, match.scoreUrl]);

  const live = score?.status === "live" && !unavailable;
  const hasScore = score && score.status !== "upcoming" && score.home !== null && score.away !== null;
  const preview = (!score || score.status === "upcoming") && Date.now() < Date.parse(match.kickoff)
    ? match.previewScore
    : undefined;
  const displayScore = hasScore ? score : preview;
  const showLiveMark = live || Boolean(preview);
  let status = match.kickoffLabel;
  if (unavailable) status = hasScore ? "Updates unavailable" : "Score unavailable";
  else if (preview) status = "Live";
  else if (live) status = score.clock ? `Live · ${score.clock}` : "Live";
  else if (score?.status === "final") status = "Full time";

  return (
    <div className="mx-auto flex w-full max-w-[290px] flex-col items-center gap-2" role="group" aria-label={match.title}>
      <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-4">
        <Image src={match.home.logo} alt={match.home.name} width={64} height={64} className="size-16 justify-self-center object-contain" draggable={false} />
        <p aria-live="polite" className="whitespace-nowrap text-[44px] font-semibold leading-none tracking-tight tabular-nums">
          {displayScore ? (
            <>
              {displayScore.home}<span className="px-1 text-black/35">{" – "}</span>{displayScore.away}
            </>
          ) : <span className="text-black/35">–</span>}
        </p>
        <Image src={match.away.logo} alt={match.away.name} width={64} height={64} className="size-16 justify-self-center object-contain" draggable={false} />
      </div>
      <p className="flex items-center gap-1.5 text-[13px] font-semibold text-black/50" style={showLiveMark ? { color: MARKET_COLORS.loss.text } : undefined}>
        {showLiveMark && <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />}
        {status}
      </p>
    </div>
  );
}
