---
name: card-stack
description: A stack of overlapping cards; the top card is dragged or flicked away and the next one rises with scale and offset. Use for testimonials, onboarding steps, product picks or any "one at a time" deck.
disable-model-invocation: true
metadata:
  category: component
  aliases: [stacked-cards, swipe-deck, tinder-cards]
  deps: [none]
  related: [distance-scale-slider, tilt-card]
  sources: ["general knowledge"]
  motion-verified: false
  updated: 2026-11-28
---

# card-stack

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

A deck of cards piled on top of each other, each one slightly lower and smaller than the one in front. The top card follows the pointer when dragged, tilting as it goes; flick or drag it far enough and it flies off, the rest of the deck rises one step, and (by default) the dismissed card slips in at the back.

```text
   ┌──────────┐  ← top card: drag / flick, rotate(dx·0.06deg)
   │          │
   │  card 1  │      fly-out: translateX(±150%) rotate(±24deg)
  ┌┴──────────┴┐ ← depth 1: translateY(14px) scale(.94)
 ┌┴────────────┴┐← depth 2: translateY(28px) scale(.88)
 └──────────────┘  depth 3: hidden (opacity 0), waits to rise
```

## When to use / when not

- Use: testimonials, onboarding or tutorial steps, "pick one" product or plan cards, short story decks, quiz cards.
- Avoid: content people need to compare side by side (use a grid or slider), more than ~10 items, or anything where the order matters and skipping back must be exact (use a stepper).

## The numbers

| Property | Value | Source |
|---|---|---|
| visible depth | 3 cards; 4th sits at depth 3 with opacity 0 | (estimated) |
| depth k offset | `translateY(k·14px) scale(1 − k·0.06)`, origin `50% 100%` | (estimated) |
| card size | `width: min(22rem, 80vw)`, `aspect-ratio: 3/4`, radius `1.5rem` | (estimated) |
| drag | follows pointer 1:1, `rotate(dx·0.06deg)`, vertical `dy·0.2` | (estimated) |
| dismiss threshold | `|dx| > 30%` of card width, or release velocity `> 0.6px/ms` (last 80ms of samples) | (estimated) |
| fly-out | `translateX(±150%) rotate(±24deg)` + opacity 0, `450ms cubic-bezier(.4,0,.2,1)` | (estimated) |
| snap back | `550ms cubic-bezier(.34,1.56,.64,1)` (slight overshoot) | (estimated) |
| deck rises | `transform 400ms cubic-bezier(.16,1,.3,1)`, `opacity 300ms` | (estimated) |
| reduced motion | cross-fade `200ms`, no rotation or fly | (estimated) |

## Recipe

1. Structure: one positioned container (the stack) with every card absolutely filling it; the DOM order never changes — `z-index` and transforms express the order.
2. State: an ordered array of card ids (`order[0]` is on top) plus a `busy` flag while a card is flying out.
3. Layout pass (whenever `order` changes): for each card at index k set `z-index = n − k`, `transform = depth(k)`, `opacity = k > 2 ? 0 : 1` with the "deck rises" transition.
4. Drag (top card only): `pointerdown` → `setPointerCapture`, transition none, remember start x/y; `pointermove` → write the drag transform straight to `style` and keep the last 80ms of `(time, x)` samples; `pointerup` → velocity from the samples; past the threshold → fly out, else spring back to `depth(0)`.
5. After the fly-out finishes, park the card invisibly at `depth(3)` with no transition, force a reflow, then move its id to the back of `order` (loop) or drop it (no loop). Previous = move the last id to the front after parking it off-screen left.
6. Keep `touch-action: pan-y` on cards so vertical page scrolling still works on phones.

## React / Next.js + Tailwind

```tsx
"use client";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

type Card = { id: string; title: string; body: string; hue: number };

const DEMO_CARDS: Card[] = [
  { id: "a", title: "Ship faster", body: "Ideas to production in days, not quarters.", hue: 260 },
  { id: "b", title: "Design in motion", body: "Every interaction tuned to feel right.", hue: 330 },
  { id: "c", title: "Built to scale", body: "From the first user to the millionth.", hue: 190 },
  { id: "d", title: "Measured, not guessed", body: "Decisions backed by real numbers.", hue: 40 },
  { id: "e", title: "Yours to keep", body: "Clean code your team can own.", hue: 140 },
];

const OUT = "450ms cubic-bezier(.4,0,.2,1)";
const SPRING = "550ms cubic-bezier(.34,1.56,.64,1)";
const RISE = "transform 400ms cubic-bezier(.16,1,.3,1), opacity 300ms ease";
const depth = (k: number) => { const d = Math.min(k, 3); return `translateY(${d * 14}px) scale(${1 - d * 0.06})`; };

export default function CardStack({ cards = DEMO_CARDS, loop = true }: { cards?: Card[]; loop?: boolean }) {
  const [order, setOrder] = useState(() => cards.map(c => c.id));
  const els = useRef(new Map<string, HTMLDivElement>());
  const drag = useRef<{ x0: number; y0: number; samples: [number, number][] } | null>(null);
  const busy = useRef(false);
  const reduced = useRef(false);

  useEffect(() => { reduced.current = matchMedia("(prefers-reduced-motion: reduce)").matches; }, []);

  useEffect(() => {
    order.forEach((id, k) => {
      const el = els.current.get(id);
      if (!el) return;
      el.style.zIndex = String(order.length - k);
      el.style.transition = RISE;
      el.style.transform = depth(k);
      el.style.opacity = k > 2 ? "0" : "1";
    });
  }, [order]);

  const dismiss = useCallback((dir: 1 | -1) => {
    const id = order[0];
    const el = id ? els.current.get(id) : undefined;
    if (!el || busy.current) return;
    busy.current = true;
    if (reduced.current) { el.style.transition = "opacity 200ms ease"; }
    else { el.style.transition = `transform ${OUT}, opacity ${OUT}`; el.style.transform = `translateX(${dir * 150}%) rotate(${dir * 24}deg)`; }
    el.style.opacity = "0";
    window.setTimeout(() => {
      el.style.transition = "none"; el.style.transform = depth(3); void el.offsetWidth;
      setOrder(o => (loop ? [...o.slice(1), id] : o.slice(1)));
      busy.current = false;
    }, reduced.current ? 200 : 450);
  }, [order, loop]);

  const back = useCallback(() => {
    if (!loop || busy.current || order.length < 2) return;
    const id = order[order.length - 1];
    const el = els.current.get(id);
    if (el && !reduced.current) { el.style.transition = "none"; el.style.transform = "translateX(-150%) rotate(-24deg)"; el.style.opacity = "0"; void el.offsetWidth; }
    setOrder(o => [o[o.length - 1], ...o.slice(0, -1)]);
  }, [order, loop]);

  const onDown = (e: PointerEvent<HTMLDivElement>, id: string) => {
    if (id !== order[0] || busy.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.style.transition = "none";
    drag.current = { x0: e.clientX, y0: e.clientY, samples: [[e.timeStamp, e.clientX]] };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    e.currentTarget.style.transform = `translate(${dx}px, ${dy * 0.2}px) rotate(${dx * 0.06}deg)`;
    d.samples.push([e.timeStamp, e.clientX]);
    while (d.samples.length > 2 && e.timeStamp - d.samples[0][0] > 80) d.samples.shift();
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    const el = e.currentTarget, dx = e.clientX - d.x0;
    const [t0, sx] = d.samples[0];
    const v = (e.clientX - sx) / Math.max(1, e.timeStamp - t0);
    if (Math.abs(dx) > el.offsetWidth * 0.3 || Math.abs(v) > 0.6) dismiss((Math.abs(dx) > 4 ? dx : v) >= 0 ? 1 : -1);
    else { el.style.transition = `transform ${SPRING}`; el.style.transform = depth(0); }
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); dismiss(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); back(); }
  };

  const top = cards.find(c => c.id === order[0]);
  return (
    <section onKeyDown={onKey} className="flex min-h-[80vh] flex-col items-center justify-center gap-12 bg-black px-4 py-16 text-white">
      <div role="region" aria-roledescription="card stack" aria-label="Highlights" tabIndex={0}
        className="relative aspect-[3/4] w-[min(22rem,80vw)] rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-white/60">
        {cards.filter(c => order.includes(c.id)).map(c => (
          <div key={c.id} ref={el => { if (el) els.current.set(c.id, el); else els.current.delete(c.id); }}
            onPointerDown={e => onDown(e, c.id)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
            aria-hidden={c.id !== order[0]}
            className="absolute inset-0 flex cursor-grab touch-pan-y select-none flex-col justify-end rounded-3xl p-7 shadow-2xl active:cursor-grabbing"
            style={{ background: `linear-gradient(135deg, hsl(${c.hue} 80% 60%), hsl(${c.hue + 40} 80% 45%))`, transformOrigin: "50% 100%" }}>
            <h3 className="text-2xl font-bold">{c.title}</h3>
            <p className="mt-2 text-white/80">{c.body}</p>
          </div>
        ))}
        {!order.length && (
          <button type="button" onClick={() => setOrder(cards.map(c => c.id))} className="absolute inset-0 m-auto h-12 w-40 rounded-full bg-white text-black">Start over</button>
        )}
      </div>
      <p aria-live="polite" className="sr-only">{top ? `${top.title}, card ${cards.indexOf(top) + 1} of ${cards.length}` : "No more cards"}</p>
      <div className="flex gap-3">
        <button data-prev type="button" onClick={back} disabled={!loop} aria-label="Previous card" className="h-12 w-12 rounded-full border border-white/25 disabled:opacity-30">←</button>
        <button data-next type="button" onClick={() => dismiss(1)} aria-label="Next card" className="h-12 w-12 rounded-full bg-white text-black">→</button>
      </div>
    </section>
  );
}
```

## Vanilla HTML/CSS/JS

Full single-file demo: `code/card-stack.html` (same behaviour, markup and `data-prev` / `data-next` buttons as the React version; cards are created from a `CARDS` array, pointer and key handlers live on the stack/wrapper).

```css
.stack{position:relative;width:min(22rem,80vw);aspect-ratio:3/4}
.card{position:absolute;inset:0;border-radius:1.5rem;transform-origin:50% 100%;touch-action:pan-y;user-select:none;cursor:grab}
```

## Accessibility & reduced motion

- `prefers-reduced-motion: reduce`: no rotation and no fly-out; the top card cross-fades away in 200ms and buttons/keys still work.
- The stack is `role="region"` with `aria-roledescription="card stack"`, focusable; ArrowRight = next, ArrowLeft = previous (keys are handled on the wrapper so they also work while a control button has focus).
- An `aria-live="polite"` line announces "<title>, card 2 of 5"; cards below the top are `aria-hidden`.
- Previous/next are real `<button>`s with labels — never make dragging the only way through the deck.

## Mobile & performance

- Touch-first: the same pointer code handles touch; `touch-action: pan-y` lets the page scroll vertically through the stack.
- Only `transform` and `opacity` animate; only 3 cards are visible, so paint stays cheap. Avoid heavy `box-shadow` blur on every card on low-end phones (keep it on the top card only if needed).
- In React, transforms are written to element styles through refs — never put the drag position in state (one re-render per pointermove is the usual cause of jank).

## Variants

- **fan** — instead of offsetting, depth k rotates `k·4deg` around `50% 100%` (alternate sign per depth for a hand-of-cards look).
- **vertical** — drag up to dismiss: swap the axis (`dy`, `translateY(-150%)`), keep `touch-action: none` on the top card only.
- **auto-cycle** — call `dismiss(1)` every 4s; pause while hovered, focused or dragging, and when off-screen (IntersectionObserver).
- **no-loop** — `loop={false}`: dismissed cards are removed and a "Start over" button appears at the end.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- card-stack
npm run shoot -- .preview/card-stack.html --out .shots/card-stack --sizes 1440x900,390x844 --scroll 0 --click "[data-next]" --press ArrowRight
```

Expect:
- scroll0: three cards visibly stacked — the ones behind are lower and smaller.
- click: the second card ("Design in motion") is on top.
- press: the third card ("Built to scale") is on top.
- 390px: stack fits the screen with no horizontal overflow; the shoot prints `no errors`.
