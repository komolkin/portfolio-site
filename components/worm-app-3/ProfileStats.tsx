import type { FollowListKind } from "./ProfileFollowSheet";

const counts = new Intl.NumberFormat("en-US");
const percent = new Intl.NumberFormat("en-US", { style: "percent" });

export type PredictionRecord = { wins: number; total: number };

export default function ProfileStats({
  followerCount,
  followingCount,
  results,
  onOpenFollowList,
}: {
  followerCount: number;
  followingCount: number;
  results?: PredictionRecord;
  onOpenFollowList: (kind: FollowListKind) => void;
}) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 whitespace-nowrap text-[14px] tracking-[-0.01em] tabular-nums text-black/50">
      <button type="button" aria-haspopup="dialog" onClick={() => onOpenFollowList("followers")} className="-my-1 py-1 transition-transform active:scale-95">
        <span className="font-semibold text-black">{counts.format(followerCount)}</span> Followers
      </button>
      <button type="button" aria-haspopup="dialog" onClick={() => onOpenFollowList("following")} className="-my-1 py-1 transition-transform active:scale-95">
        <span className="font-semibold text-black">{counts.format(followingCount)}</span> Following
      </button>
      {results && results.wins > 0 && results.total > 0 && (
        <span>
          <span className="font-semibold text-black">{percent.format(results.wins / results.total)}</span> win rate
        </span>
      )}
    </div>
  );
}
