"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

/*
 * Card Swap by Bencho (https://bencho.dev/blocks/card-swap)
 * Copyright (c) Bencho. Licensed under the MIT License.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

/* ══ Card swap ════════════════════════════════════════════
   A stack of photo cards in depth, each a step further back and up
   to the right, slanted. Press the front card, or drag and fling it,
   and it goes straight to the back while the rest step forward.
   With Auto on it also does that by itself every few seconds,
   pausing while a pointer is on the stack.

   ── A CARD IS ITS SLOT ──────────────────────────────────
   The order is the only state: which card is in front, which is
   behind it. A slot is a fixed transform, so moving a card is
   changing its slot and letting the transition carry it — the card
   sent back takes the back slot's paint order AT ONCE and travels
   there behind the others. That needs the paint order to be the
   z-index and not the depth, so the stage is flat (no preserve-3d)
   and the perspective sits on the stage itself, aimed at the
   block's middle as it was when it sat on .csw. */

const W = 360;
const H = 425;
const CW = 262;
const CH = 328;
const STEP_X = 34;
const STEP_Y = 26;
const STEP_Z = 70;

const length = (n: number) => `calc(${n} * var(--csw-unit))`;
const slot = (k: number) =>
  `translate3d(${length(k * STEP_X)}, ${length(-k * STEP_Y)}, ${length(-k * STEP_Z)}) skewY(6deg)`;

export function CardSwap<T extends { id: string }>({
  cards,
  renderCard,
  controls,
  cardAction,
  /* off by default: a stack that reshuffles itself on a timer is a
     thing that keeps moving while you are reading the page */
  auto = false,
  /* seconds between swaps, when it is on */
  every = 4,
}: {
  cards: readonly T[];
  renderCard: (card: T, front: boolean) => ReactNode;
  controls?: ReactNode;
  cardAction?: { label: (card: T) => string; open: (card: T) => void };
  auto?: boolean;
  every?: number;
}) {
  const [order, setOrder] = useState(() => cards.map((card) => card.id));
  const els = useRef<Record<string, HTMLDivElement | null>>({});
  const st = useRef({ hover: false, drag: null as null | { id: string; real: boolean; pid: number; x: number; y: number; dx: number; dy: number; t: number } });

  /* send the front card to the back: it takes the back slot now, from
     wherever it is — the front slot, or where a drag left it */
  /* every card goes back to its slot: no drag survives a swap, so a
     card can never be left holding where a hand once put it */
  const settle = useCallback(() => {
    for (const el of Object.values(els.current)) {
      if (!el) continue;
      el.style.removeProperty("--csw-swap-duration");
      el.style.transform = "";
      el.removeAttribute("data-pressed");
    }
  }, []);

  const swap = useCallback(() => {
    settle();
    setOrder((current) => current.length > 1 ? [...current.slice(1), current[0]] : current);
  }, [settle]);

  /* ── the drag ────────────────────────────────────────────
     Only the card that was grabbed moves, and the window hears the
     gesture, so it cannot be lost off the edge of the block or picked
     up by a card the pointer passes over. A real press takes over from
     a scripted one. Past a little way the card is on a rubber band, so
     a long drag cannot carry it out of the block. */
  const unhook = useRef(() => {});
  useEffect(() => () => unhook.current(), []);
  const grab = (e: ReactPointerEvent<HTMLDivElement>, card: T, front: boolean) => {
    if (e.target instanceof Element && e.target.closest("button:not([data-csw-action]), a")) return;
    const s = st.current;
    if (s.drag && e.nativeEvent.isTrusted && !s.drag.real) { unhook.current(); s.drag = null; settle(); }
    if (!front || s.drag || e.button !== 0) return;
    const el = e.currentTarget;
    s.drag = { id: card.id, real: e.nativeEvent.isTrusted, pid: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, t: performance.now() };
    el.style.setProperty("--csw-swap-duration", "0ms");
    if (cardAction) el.setAttribute("data-pressed", "");
    const rub = (d: number) => 160 * Math.tanh(d / 160);
    const mine = (ev: PointerEvent) => !!s.drag && ev.pointerId === s.drag.pid && ev.isTrusted === s.drag.real;
    const mv = (ev: PointerEvent) => {
      if (!mine(ev) || !s.drag) return;
      const d = s.drag;
      d.dx = ev.clientX - d.x;
      d.dy = ev.clientY - d.y;
      if (Math.hypot(d.dx, d.dy) >= 6) el.removeAttribute("data-pressed");
      const x = rub(d.dx), y = rub(d.dy);
      el.style.transform = `${slot(0)} translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(x * 0.05).toFixed(2)}deg)`;
    };
    const up = (ev: PointerEvent) => {
      if (!mine(ev) || !s.drag) return;
      const d = s.drag;
      s.drag = null;
      unhook.current();
      const far = Math.hypot(d.dx, d.dy);
      const quick = far / Math.max(1, performance.now() - d.t) > 0.6;
      if (ev.type !== "pointercancel" && far < 6 && cardAction) {
        settle();
        cardAction.open(card);
        return;
      }
      /* a press, or a drag far or quick enough: to the back */
      if (ev.type !== "pointercancel" && (far < 6 || far > 70 || (quick && far > 24))) {
        swap();
        return;
      }
      /* not far enough: it springs back into the front slot */
      settle();
    };
    window.addEventListener("pointermove", mv);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    unhook.current = () => {
      window.removeEventListener("pointermove", mv);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      unhook.current = () => {};
    };
  };

  /* the timer: one swap every few seconds, unless a hand is on it */
  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(() => {
      if (!st.current.hover && !st.current.drag && !document.hidden) swap();
    }, Math.max(1.5, every) * 1000);
    return () => window.clearInterval(id);
  }, [auto, every, order, swap]);

  return (
    <div className="csw-frame">
      <div
        className="csw"
        style={{ width: length(W), height: length(H) }}
        onPointerEnter={() => { st.current.hover = true; }}
        onPointerLeave={() => { st.current.hover = false; }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowRight" || order.length < 2) return;
          event.preventDefault();
          event.currentTarget.querySelector<HTMLButtonElement>("[data-csw-playback]")?.focus({ preventScroll: true });
          swap();
        }}
      >
        <div className="csw-stage" style={{ width: length(CW), height: length(CH) }}>
          {cards.map((card, entryIndex) => {
            const k = order.indexOf(card.id);
            const front = k === 0;
            return (
              <div
                key={card.id}
                ref={(el) => { els.current[card.id] = el; }}
                className="csw-card"
                data-front={front || undefined}
                aria-hidden={front ? undefined : true}
                /* the slot is a variable the stylesheet turns into the
                   transform; the drag writes the transform itself, which
                   wins until it is cleared */
                style={{ zIndex: cards.length - k, "--t": slot(k), "--csw-entry-index": entryIndex } as CSSProperties}
                onPointerDown={(e) => grab(e, card, front)}
              >
                {renderCard(card, front)}
                {front && cardAction && (
                  <button
                    type="button"
                    data-csw-action
                    aria-label={cardAction.label(card)}
                    className="absolute inset-0 cursor-pointer rounded-[inherit] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black active:cursor-grabbing"
                    onClick={(event) => {
                      // Pointer releases are handled by the drag gesture.
                      if (event.detail === 0) cardAction.open(card);
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
        {controls}
      </div>
    </div>
  );
}
