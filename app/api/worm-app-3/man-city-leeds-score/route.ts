import { NextResponse } from "next/server";
import { getPremierLeagueMatchScore } from "@/lib/polymarketscan";

export const dynamic = "force-dynamic";

export async function GET() {
  const score = await getPremierLeagueMatchScore("20261202", "Manchester City", "Leeds United");
  if (!score) return NextResponse.json({ error: "Score unavailable" }, { status: 503 });

  return NextResponse.json(score, {
    headers: { "Cache-Control": "public, max-age=10, s-maxage=10" },
  });
}
