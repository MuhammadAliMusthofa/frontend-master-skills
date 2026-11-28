---
name: fit-text
description: A single line of text — usually a giant wordmark — auto-sized so it spans its container exactly edge to edge at any width, recalculated on resize and after fonts load. Use for footer wordmarks, poster-style headings and card titles that must fill their box.
disable-model-invocation: true
metadata:
  category: text
  aliases: [fit-to-width, wordmark-fit, full-width-text]
  deps: [none]
  related: [velocity-marquee]
  sources: ["https://leonardo.ai (studied 2026-11)", "frontend-leonardo-ai skill"]
  motion-verified: true
  updated: 2026-11-28
---

# fit-text

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

Measure the text at a known font size, then scale the font size by the ratio of container width to text width. One measurement, no loops. Re-run whenever the container resizes or the web font finishes loading (the fallback font has a different width).

```text
 container ├──────────────────────────────────────────────┤
 at 100px  ├──── YOURBRAND ────┤                  measured width w
 result    ├──────────── Y O U R B R A N D ────────────────┤  fontSize = 100 · container / w · .995
```

## When to use / when not

- Use: footer brand wordmarks, hero words that should fill a column, tutorial/card titles in fixed boxes.
- Avoid: multi-line paragraphs, text that changes per keystroke, very long strings on phones (they become tiny — wrap instead).

## The numbers

| Property | Value | Source |
|---|---|---|
| method | set `font-size: 100px`, measure, then `100 · parent.clientWidth / el.getBoundingClientRect().width · .995` px | (measured) |
| triggers | load, `document.fonts.ready`, `ResizeObserver(parent)` | (measured) |
| element | `display: inline-block; white-space: nowrap; font: 900 1em/.8 <display>; font-stretch: 125%` | (measured) |
| safety factor | `.995` (sub-pixel rounding never overflows) | (measured) |

## Recipe

1. Parent block (the width to fill) > `span.fit` (inline-block, nowrap).
2. `fit()`: set 100px, read the span's width, set the scaled size.
3. Call on mount, after `document.fonts.ready`, and from a ResizeObserver on the parent.
4. Account for padding: use the parent's content width (`clientWidth` minus horizontal padding) if it has padding.

## React / Next.js + Tailwind

```tsx
"use client";
import { useEffect, useRef } from "react";

export default function FitText({ children = "YOURBRAND", color = "#6e60ee" }: { children?: string; color?: string }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const span = el.current!, parent = span.parentElement!;
    const fit = () => {
      const cs = getComputedStyle(parent);
      const inner = parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      span.style.fontSize = "100px";
      span.style.fontSize = `${(100 * inner / span.getBoundingClientRect().width) * 0.995}px`;
    };
    fit();
    document.fonts.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(parent);
    return () => ro.disconnect();
  }, [children]);
  return (
    <footer className="overflow-hidden bg-black px-[4vw] pb-8 pt-24">
      <span ref={el} aria-label={children}
        className="inline-block whitespace-nowrap font-black uppercase leading-[.8] [font-stretch:125%]"
        style={{ color, fontFamily: "Archivo, system-ui, sans-serif" }}>{children}</span>
    </footer>
  );
}
```

## Vanilla HTML/CSS/JS

Full demo: `code/fit-text.html`. Core:

```js
const fit = el => {
  const p = el.parentElement, cs = getComputedStyle(p);
  const inner = p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  el.style.fontSize = '100px';
  el.style.fontSize = `${100 * inner / el.getBoundingClientRect().width * 0.995}px`;
};
document.querySelectorAll('.fit').forEach(el => { fit(el); document.fonts.ready.then(() => fit(el)); new ResizeObserver(() => fit(el)).observe(el.parentElement); });
```

## Accessibility & reduced motion

- It is still real text: selectable, translatable, readable by screen readers. If letters are split into spans for styling, put the word in `aria-label`.
- No motion involved; nothing to reduce.
- Respect user zoom: the size follows container width, so browser zoom still works (the container shrinks in CSS px).

## Mobile & performance

- On phones the wordmark simply gets smaller; for long words consider two lines (`fit` each line separately).
- One measurement per resize; ResizeObserver avoids work on unrelated layout changes.

## Variants

- **css-only** — fixed text with container query units: `container-type: inline-size` on the parent, `font-size: calc(100cqw / N)` where N is tuned once for the font and string (no JS, no font-load correction).
- **per-line** — a stack of lines each fitted to the same width (poster headline).

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- fit-text
npm run shoot -- .preview/fit-text.html --out .shots/fit-text --sizes 1440x900,390x844 --scroll 0
```

Expect:
- The wordmark spans the container edge to edge (inside the side padding) at both sizes.
- No horizontal overflow; no console errors.
