---
name: conic-ring-button
description: An outlined pill button whose 2px border is a conic-gradient light ring that rotates so its bright arcs face the cursor, wherever the cursor is on the page. Use for secondary CTAs on dark UIs that should feel lit and responsive without a fill.
disable-model-invocation: true
metadata:
  category: interaction
  aliases: [light-ring-button, border-glow-button, cursor-ring-border]
  deps: [none]
  related: [gooey-button]
  sources: ["https://leonardo.ai (studied 2026-11)", "frontend-leonardo-ai skill"]
  motion-verified: true
  updated: 2026-11-28
---

# conic-ring-button

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

A transparent button outlined by a masked pseudo-element: a 2px ring painted with a conic gradient that alternates bright and dim arcs. One page-wide pointer listener rotates each visible button's gradient start angle toward the cursor, so the bright arcs track it like light catching an edge.

```text
           cursor ●
               ╲  bright arc faces the cursor
       ╭━━━━━━━━━━━━━━━╮       angle = atan2(py − cy, px − cx) · 180/π + 90
       ┃   Learn more  ┃       conic-gradient(from var(--angle), .35 0°, .05 90°, .35 180°, .05 270°, .35 360°)
       ╰───────────────╯       mask: content-box exclude → only the 2px padding ring shows
```

## When to use / when not

- Use: secondary buttons next to a solid primary, outlined CTAs on dark sections, pill tags that should catch the eye.
- Avoid: light backgrounds (the white ring disappears — invert the colours), touch-only UIs (no cursor; the ring stays static, which is fine).

## The numbers

| Property | Value | Source |
|---|---|---|
| ring | `::before`, `inset: 0`, `padding: 2px`, `border-radius: inherit`, `pointer-events: none` | (measured) |
| gradient | `conic-gradient(from var(--angle, 180deg), rgb(255 255 255/.35) 0deg, rgb(255 255 255/.05) 90deg, rgb(255 255 255/.35) 180deg, rgb(255 255 255/.05) 270deg, rgb(255 255 255/.35) 360deg)` | (measured) |
| mask | `linear-gradient(#fff 0 0) content-box exclude, linear-gradient(#fff 0 0)` (+ `-webkit-mask-composite: xor`) | (measured) |
| angle | `atan2(py − cy, px − cx) · 180 / π + 90` | (measured) |
| listener | one rAF-throttled `pointermove` on `window` for all visible buttons | (measured) |
| press | `transition: transform .3s cubic-bezier(0,0,.2,1)`, `:active { transform: scale(.95) }` | (measured) |

## Recipe

1. Button: `position: relative`, transparent, white text, fully round; `::before` draws the masked ring.
2. One `pointermove` listener on `window`; store the pointer and schedule one rAF.
3. In the rAF: for each ring button in the viewport, compute its centre and set `--angle`.
4. Keep a list of visible buttons with an IntersectionObserver if there are many.

## React / Next.js + Tailwind

```tsx
"use client";
import { useEffect, useRef, type ReactNode } from "react";

const CSS = `
.crb{position:relative;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:999px;padding:1rem 1.5rem;
  background:transparent;color:#fff;font:500 1.125rem/1.2 system-ui,sans-serif;cursor:pointer;transition:transform .3s cubic-bezier(0,0,.2,1)}
.crb:active{transform:scale(.95)}
.crb:focus-visible{outline:2px solid #6e60ee;outline-offset:3px}
.crb::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:2px;pointer-events:none;
  background:conic-gradient(from var(--angle,180deg),rgb(255 255 255/.35) 0deg,rgb(255 255 255/.05) 90deg,rgb(255 255 255/.35) 180deg,rgb(255 255 255/.05) 270deg,rgb(255 255 255/.35) 360deg);
  -webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;
  mask:linear-gradient(#fff 0 0) content-box exclude,linear-gradient(#fff 0 0)}`;

export default function ConicRingButton({ children = "Learn more", onClick }: { children?: ReactNode; onClick?: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let px = 0, py = 0, queued = false;
    const onMove = (e: PointerEvent) => {
      px = e.clientX; py = e.clientY;
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const b = ref.current; if (!b) return;
        const r = b.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const ang = Math.atan2(py - (r.top + r.height / 2), px - (r.left + r.width / 2)) * 180 / Math.PI + 90;
        b.style.setProperty("--angle", `${ang.toFixed(1)}deg`);
      });
    };
    addEventListener("pointermove", onMove, { passive: true });
    return () => removeEventListener("pointermove", onMove);
  }, []);
  return (
    <button ref={ref} type="button" onClick={onClick} className="crb" data-ring>
      <style>{CSS}</style>{children}
    </button>
  );
}
```

In a page with many ring buttons, register one shared listener (as in the vanilla version) instead of one per component.

## Vanilla HTML/CSS/JS

Full demo: `code/conic-ring-button.html` — the same CSS as above plus one shared listener:

```js
let px = 0, py = 0, queued = false;
addEventListener('pointermove', e => {
  px = e.clientX; py = e.clientY;
  if (queued) return; queued = true;
  requestAnimationFrame(() => {
    queued = false;
    document.querySelectorAll('[data-ring]').forEach(b => {
      const r = b.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      b.style.setProperty('--angle', `${Math.atan2(py - (r.top + r.height / 2), px - (r.left + r.width / 2)) * 180 / Math.PI + 90}deg`);
    });
  });
}, { passive: true });
```

## Accessibility & reduced motion

- The ring is decorative; keep a clear `:focus-visible` outline (the ring alone is too faint as a focus indicator).
- Reduced motion: the ring stays at its default angle (no tracking).
- Label contrast is white on the page background — check it on any non-black section.

## Mobile & performance

- No pointer on touch screens: the ring sits at 180°, which still reads as a lit outline.
- One listener and at most one rAF per pointer move, writing one custom property per visible button.

## Variants

- **press-scale** — the `:active { scale(.95) }` press (with `.3s` ease-out) applies to every button style; keep it on.
- **registered-angle** — `@property --angle { syntax: '<angle>'; inherits: false; initial-value: 180deg }` plus `transition: --angle .3s` for smoother turning when the cursor jumps.
- **coloured** — swap the white stops for the accent (`#6e60ee` at .6 / .1 alpha).

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- conic-ring-button
npm run shoot -- .preview/conic-ring-button.html --out .shots/conic-ring-button --sizes 1440x900,390x844 --scroll 0 --hover "[data-ring]"
```

Expect:
- scroll0: outlined pill buttons with a visible 2px ring of bright and dim arcs.
- hover: the ring's arcs have turned (bright arcs at the sides facing the pointer).
- No console errors.
