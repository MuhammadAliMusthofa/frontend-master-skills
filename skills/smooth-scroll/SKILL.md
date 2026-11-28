---
name: smooth-scroll
description: Inertia-smoothed page scrolling with Lenis that still scrolls the real window, so sticky sections and scrollY-driven effects keep working. Use as the base layer for any scroll-animated page, or when wheel scrolling should feel weighted and fluid.
disable-model-invocation: true
metadata:
  category: scroll
  aliases: [lenis, smooth-scrolling, inertia-scroll]
  deps: [lenis]
  related: [scroll-scrub-stage]
  sources: ["https://leonardo.ai (studied 2026-11)", "frontend-leonardo-ai skill"]
  motion-verified: true
  updated: 2026-11-28
---

# smooth-scroll

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

Lenis intercepts wheel/trackpad input and eases the window toward the target position every frame, so scrolling glides instead of jumping. Unlike old "smooth scroll" wrappers it does not fake scrolling with a transformed container: `window.scrollY`, `position: sticky`, IntersectionObserver and anchor links all behave normally.

```text
wheel delta ──► target y ──► each rAF: y += (target − y) · 0.1 ──► window.scrollTo(y)
                                     └─► one shared loop also runs every scroll effect
```

## When to use / when not

- Use: pages with scrubbed/pinned scroll effects (they look smoother), long editorial or landing pages.
- Avoid: app UIs with many inner scroll containers, pages where users need precise native scrolling (docs, tables), and always under reduced motion.

## The numbers

| Property | Value | Source |
|---|---|---|
| smoothing | `lerp: 0.1` (10% of the remaining distance per frame) | (measured) |
| input | `smoothWheel: true`; touch stays native | (measured) |
| loop | one `requestAnimationFrame` calling `lenis.raf(time)` | (measured) |
| velocity | `lenis.velocity` (px/frame) feeds velocity effects like `velocity-marquee` | (measured) |
| required CSS | `html.lenis, html.lenis body {height:auto}` · `.lenis.lenis-smooth {scroll-behavior:auto !important}` · `.lenis.lenis-stopped {overflow:hidden}` | (measured) |

## Recipe

1. Create Lenis once for the whole page (`new Lenis({ lerp: 0.1, smoothWheel: true })`), only when reduced motion is off.
2. Drive it from the page's single rAF loop (`lenis.raf(t)`), then run every scroll updater in the same frame with `scrollY` and `lenis.velocity`.
3. Add the Lenis CSS (inline it if the CDN stylesheet is blocked).
4. Route in-page anchor clicks through `lenis.scrollTo(target, { offset })` so they glide too.
5. Destroy it on unmount / page teardown.

## React / Next.js + Tailwind

```tsx
"use client";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import { useEffect, useState, type ReactNode } from "react";

export default function SmoothScroll({ children }: { children?: ReactNode }) {
  const [reduced, setReduced] = useState(false);
  useEffect(() => { setReduced(matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  const content = children ?? <Demo />;
  if (reduced) return <>{content}</>;
  // Mount once, high in the tree (e.g. app/layout.tsx via a client wrapper). Read it elsewhere with useLenis().
  return <ReactLenis root options={{ lerp: 0.1, smoothWheel: true }}>{content}</ReactLenis>;
}

function Demo() {
  const [on, setOn] = useState(false);
  useEffect(() => { const id = setTimeout(() => setOn(document.documentElement.classList.contains("lenis")), 300); return () => clearTimeout(id); }, []);
  return (
    <main className="bg-black text-white">
      <p className="fixed right-4 top-4 z-10 rounded-full bg-white px-3 py-1 text-sm font-semibold text-black">lenis: {on ? "on" : "off"}</p>
      {[1, 2, 3, 4, 5, 6].map(n => (
        <section key={n} className="flex h-[60vh] items-center justify-center border-b border-white/10 text-[18vw] font-black"
          style={{ background: `linear-gradient(180deg, hsl(${250 + n * 15} 60% 12%), #000)` }}>{n}</section>
      ))}
    </main>
  );
}
```

## Vanilla HTML/CSS/JS

Full demo: `code/smooth-scroll.html`. The essential part:

```js
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lenis = !reduced && window.Lenis ? new Lenis({ lerp: 0.1, smoothWheel: true }) : null;
const updaters = [];                         // fn(scrollY, time, velocity)
let lastY = -1;
function frame(t) {
  lenis && lenis.raf(t);
  const y = scrollY, v = lenis ? lenis.velocity : y - (lastY < 0 ? y : lastY);
  for (const fn of updaters) fn(y, t, v);
  lastY = y; requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
```

## Accessibility & reduced motion

- Under `prefers-reduced-motion: reduce` do not create Lenis at all — native scrolling only.
- Keyboard scrolling (space, arrows, page keys) and find-in-page keep working because the real window scrolls.
- Anchor links: keep `href="#id"` so they work without JS; enhance with `lenis.scrollTo`.

## Mobile & performance

- Touch input stays native by default (Lenis `syncTouch` off) — do not turn touch smoothing on; it fights momentum scrolling.
- Only one rAF loop per page; never also run GSAP's ticker and a separate loop (see the gsap variant).
- Lenis itself is ~3 kB gzip; the cost is whatever runs in the shared loop.

## Variants

- **gsap-bridge** — with GSAP ScrollTrigger: `lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);` and do not start your own rAF.
- **nested** — `root={false}` on `<ReactLenis>` (or `new Lenis({ wrapper, content })`) to smooth one scroll container instead of the page.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- smooth-scroll
npm run shoot -- .preview/smooth-scroll.html --out .shots/smooth-scroll --sizes 1440x900,390x844 --scroll 0,1200
```

Expect:
- The badge reads `lenis: on` (the `lenis` class is on `<html>`).
- scroll1200 shows a later numbered section than scroll0.
- No console errors, no horizontal overflow.
