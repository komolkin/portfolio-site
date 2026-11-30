"use client";

import { useEffect, useState, type FormEvent } from "react";

type MarketComment = { id: string; author: string; text: string };

const MAX_COMMENT_LENGTH = 500;

function readComments(key: string): MarketComment[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (Array.isArray(saved)) {
      return saved.filter((comment): comment is MarketComment => comment !== null &&
        typeof comment === "object" && typeof comment.id === "string" &&
        typeof comment.author === "string" && typeof comment.text === "string");
    }
  } catch {
    // The composer still works when storage is unavailable.
  }
  return [];
}

export default function MarketComments({ marketId, author, onSignIn }: {
  marketId: string;
  author: string | null;
  onSignIn: () => void;
}) {
  const key = `worm-app-3:comments:${marketId}`;
  const [comments, setComments] = useState<MarketComment[]>([]);
  const [draft, setDraft] = useState("");
  const text = draft.trim();

  useEffect(() => setComments(readComments(key)), [key]);

  function postComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!author || !text || text.length > MAX_COMMENT_LENGTH) return;

    const comment = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, author, text };
    const stored = readComments(key);
    const storedIds = new Set(stored.map(({ id }) => id));
    const next = [comment, ...stored, ...comments.filter(({ id }) => !storedIds.has(id))];
    setComments(next);
    setDraft("");
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Keep the new comment visible when storage is unavailable.
    }
  }

  return (
    <div className="mt-4 flex flex-col gap-4">
      {author ? (
        <form onSubmit={postComment} className="flex items-end gap-2">
          <textarea
            aria-label="Write a comment"
            placeholder="Write a comment"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            rows={2}
            maxLength={MAX_COMMENT_LENGTH}
            className="min-w-0 flex-1 resize-none rounded-[18px] bg-black/[0.05] px-4 py-3 text-base leading-snug placeholder:text-black/45"
          />
          <button type="submit" disabled={!text} className="h-11 shrink-0 rounded-full bg-black px-4 text-sm font-semibold text-white transition-colors disabled:bg-black/[0.06] disabled:text-black/35">
            Post
          </button>
        </form>
      ) : (
        <button type="button" aria-haspopup="dialog" onClick={onSignIn} className="flex h-11 items-center rounded-full bg-black/[0.05] px-4 text-[14px] font-medium text-black/55">
          Sign in to comment
        </button>
      )}
      {comments.length ? (
        <ul aria-label="Market comments" className="divide-y divide-black/[0.08]">
          {comments.map(({ id, author: name, text: body }) => (
            <li key={id} className="px-1 py-3 text-[14px]">
              <p className="font-semibold">{name}</p>
              <p className="mt-1 whitespace-pre-wrap break-words leading-snug text-black/75">{body}</p>
            </li>
          ))}
        </ul>
      ) : <p className="text-center text-[14px] text-black/35">No comments yet</p>}
    </div>
  );
}
