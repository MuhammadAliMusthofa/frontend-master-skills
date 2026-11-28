---
name: text-scramble
description: Text that resolves out of random glyphs — each character flickers through symbols on its own short timeline before settling on the real letter — triggered when it scrolls into view and replayed on hover. Use for techy headlines, labels, nav items and loading states.
disable-model-invocation: true
metadata:
  category: text
  aliases: [decode-text, glitch-text, shuffle-text]
  deps: [none]
  related: [split-text-reveal, typewriter-pill]
  sources: ["general knowledge"]
  motion-verified: false
  updated: 2026-11-28
---

# text-scramble

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

Every character gets a random start time in the first 40% of the run and a random duration. Before its start it shows nothing new; between start and end it shows random glyphs that re-roll often; after its end it shows the final letter. Spaces never scramble. Because the timelines overlap randomly, the word appears to "decode" from left-ish to right-ish with a lively flicker.

```text
 t=0      ......            per char i:
 t=200ms  D$S1G% V#C?B_     start = rand(0, .4)·D
 t=500ms  DESI*N VOC#BU     end   = start + rand(.3, .6)·D     (D ≈ 800ms)
 t=800ms  DESIGN VOCABULARY between: random glyph, re-rolled with p = .28 per frame, at opacity .5
```

## When to use / when not

- Use: short headlines and labels (≤ 30 chars), section eyebrows, hover on nav links, "decrypting" moments.
- Avoid: body copy, long headings (noisy), anything read by screen readers mid-animation without the aria handling below.

## The numbers

| Property | Value | Source |
|---|---|---|
| charset | `ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!<>-_\/[]{}=+*^?#` | (estimated) |
| total duration D | ≈ 800ms | (estimated) |
| start | `rand(0, .4) · D` per character | (estimated) |
| end | `start + rand(.3, .6) · D` | (estimated) |
| re-roll | probability .28 per frame while scrambling | (estimated) |
| in-progress style | glyph at `opacity: .5` | (estimated) |
| triggers | once on enter (IntersectionObserver threshold .6), again on hover | (estimated) |
| width | monospace or `font-variant-numeric: tabular-nums` to avoid jitter | (estimated) |

## Recipe

1. Keep the final text in `aria-label` on the element; render the animated characters in an `aria-hidden` span.
2. On trigger, build a queue `{ to, start, end, char }` per character (spaces: start = end = 0).
3. Each rAF: for every item, before `end` show a dim random glyph (re-rolled with p = .28 only once `start` has passed, so early characters sit still), after `end` show `to`; spaces stay spaces. Every slot always holds one glyph, so the width never changes.
4. Stop when all items are done; ignore triggers while running.

## React / Next.js + Tailwind

```tsx
"use client";
import { useEffect, useRef, useState } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!<>-_\\/[]{}=+*^?#";
const rnd = () => CHARS[Math.floor(Math.random() * CHARS.length)];

export default function TextScramble({ text = "DESIGN VOCABULARY", duration = 800 }: { text?: string; duration?: number }) {
  const el = useRef<HTMLHeadingElement>(null);
  const [out, setOut] = useState<{ ch: string; dim: boolean }[]>(() => [...text].map(ch => ({ ch, dim: false })));
  const running = useRef(false);

  const run = () => {
    if (running.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    running.current = true;
    const q = [...text].map(to => { const start = to === " " ? 0 : Math.random() * 0.4 * duration; return { to, start, end: to === " " ? 0 : start + (0.3 + Math.random() * 0.3) * duration, ch: rnd() }; });
    const t0 = performance.now();
    const frame = (now: number) => {
      const t = now - t0;
      let done = 0;
      setOut(q.map(it => {
        if (t >= it.end) { done++; return { ch: it.to, dim: false }; }
        if (it.to === " ") return { ch: " ", dim: false };
        if (t >= it.start && Math.random() < 0.28) it.ch = rnd();
        return { ch: it.ch, dim: true };
      }));
      if (done < q.length) requestAnimationFrame(frame); else running.current = false;
    };
    requestAnimationFrame(frame);
  };

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { run(); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(el.current!);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <section className="grid min-h-[60vh] place-items-center bg-black px-6 text-white">
      <h2 ref={el} aria-label={text} onPointerEnter={run}
        className="cursor-default whitespace-pre font-mono text-[clamp(1.75rem,6vw,5rem)] font-bold tracking-tight">
        <span aria-hidden="true">{out.map((o, i) => <span key={i} className={o.dim ? "opacity-50" : ""}>{o.ch}</span>)}</span>
      </h2>
    </section>
  );
}
```

## Vanilla HTML/CSS/JS

Full demo: `code/text-scramble.html` (`scramble(el)` on every `[data-scramble]`; final text from the element's text content). Core loop:

```js
const t = now - t0; let html = '', done = 0;
for (const it of q) {
  if (t >= it.end) { html += it.to; done++; }
  else if (it.to === ' ') html += ' ';
  else { if (t >= it.start && Math.random() < 0.28) it.ch = rnd(); html += `<span class="dim">${it.ch}</span>`; }
}
inner.innerHTML = html;
if (done < q.length) requestAnimationFrame(frame); else running = false;
```

## Accessibility & reduced motion

- The element carries `aria-label` with the final text; the flickering characters are `aria-hidden`.
- Reduced motion: no scramble, final text shown immediately; hover does nothing.
- Avoid flicker faster than ~30 glyph changes per second across large areas (the .28 re-roll keeps it below).

## Mobile & performance

- Works the same on touch (enter trigger only, no hover).
- Use `textContent`/escaped glyphs: the charset contains `<` and `>` — escape them when building HTML (the demo maps them to entities).
- One rAF per running instance for < 1s; negligible cost.

## Variants

- **binary** — charset `01` for a "data" look.
- **left-to-right** — `start = i / n · .4 · D` instead of random for a strict sweep.
- **on-change** — scramble from the old string to a new one (pad the shorter string) for rotating headlines.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- text-scramble
npm run shoot -- .preview/text-scramble.html --out .shots/text-scramble --sizes 1440x900,390x844 --scroll 0 --hover "[data-scramble]" --wait 150
npm run shoot -- .preview/text-scramble.html --out .shots/text-scramble-done --sizes 1440x900 --scroll 0 --wait 1500
```

Expect:
- text-scramble scroll0: the final text (the on-enter decode has finished); hover (150ms after the pointer enters): a replay mid-decode — some final letters plus dim random glyphs.
- text-scramble-done (wait 1500): the full final text "DESIGN VOCABULARY".
- No console errors, no horizontal overflow at 390.
