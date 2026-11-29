---
name: velocity-marquee
description: An endless horizontal ticker of logos or words with faded edges that drifts at a calm base speed and surges when the page is scrolled, then settles back. Use for client-logo strips, "trusted by" rows, ticker headlines and section dividers.
disable-model-invocation: true
metadata:
  category: motion
  aliases: [logo-marquee, infinite-marquee, ticker]
  deps: [none]
  related: [smooth-scroll, fit-text]
  sources: ["https://leonardo.ai (studied 2026-11)", "frontend-leonardo-ai skill", "https://dennissnellenberg.com (studied 2026-11)"]
  motion-verified: true
  updated: 2026-11-30
---

# velocity-marquee

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

The content is repeated until it is wider than two screens, plus one hidden clone, and both tracks are moved left every frame by `base + scroll velocity`. When the first copy has moved its full width the offset wraps, so the loop is seamless. A horizontal gradient mask fades both edges into the background.

```text
 ░░▒▒▓▓ NORTHWIND   VELOCE   springly   ORBITAL   NORTHWIND ▓▓▒▒░░    mask fade 10rem each side
        ◄────────── x -= .6 + min(|velocity| · .25, 12) px/frame ─────────
        wrap: if (x ≤ −w) x += w      (w = width of one copy)
```

## When to use / when not

- Use: logo strips, "as seen in", keyword tickers between sections.
- Avoid: content users must read or click reliably (it moves), more than one marquee per viewport, very short content (looks repetitive).

## The numbers

| Property | Value | Source |
|---|---|---|
| mask | `linear-gradient(90deg, transparent, #000 var(--fade), #000 calc(100% − var(--fade)), transparent)`, `--fade: 10rem` | (measured) |
| copies | duplicate until > 2 viewports wide, then one `aria-hidden` clone | (measured) |
| speed | `x −= .6 + min(|velocity| · .25, 12)` px per frame | (measured) |
| wrap | `if (x ≤ −w) x += w`; `translate3d(x px, 0, 0)` on track and clone | (measured) |
| items | logos ~32px tall (`h-8`), gap 15rem desktop (6rem phones) | (measured) |
| velocity | `lenis.velocity` if Lenis is running, else the `scrollY` delta per frame | (measured) |

## Recipe

1. `.marquee` (flex, overflow hidden, mask) > `.track` + `.track[aria-hidden]` clone.
2. Fill the track with item copies until its width exceeds `2 × innerWidth`; measure `w` (one track's width).
3. In the rAF loop: compute velocity (scroll delta), update `x`, wrap, write the transform to both tracks.
4. Pause on hover/focus; stop entirely under reduced motion.

## React / Next.js + Tailwind

```tsx
"use client";
import { useEffect, useRef } from "react";

const DEMO = ["NORTHWIND", "VELOCE", "springly", "ORBITAL", "KITE&CO", "MERIDIAN"];

export default function VelocityMarquee({ items = DEMO }: { items?: string[] }) {
  const track = useRef<HTMLDivElement>(null);
  const clone = useRef<HTMLDivElement>(null);
  const reps = 4; // enough copies for > 2 viewports at these sizes; raise for short lists

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = 0, w = 0, lastY = scrollY, raf = 0, paused = false;
    const measure = () => { w = track.current!.offsetWidth; };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const v = scrollY - lastY; lastY = scrollY;
      if (paused) return;
      x -= 0.6 + Math.min(Math.abs(v) * 0.25, 12);
      if (x <= -w) x += w;
      const t = `translate3d(${x}px,0,0)`;
      track.current!.style.transform = t; clone.current!.style.transform = t;
    };
    const root = track.current!.parentElement!;
    const pause = () => { paused = true; }, resume = () => { paused = false; };
    root.addEventListener("mouseenter", pause); root.addEventListener("mouseleave", resume);
    root.addEventListener("focusin", pause); root.addEventListener("focusout", resume);
    measure(); document.fonts.ready.then(measure); addEventListener("resize", measure);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf); removeEventListener("resize", measure);
      root.removeEventListener("mouseenter", pause); root.removeEventListener("mouseleave", resume);
      root.removeEventListener("focusin", pause); root.removeEventListener("focusout", resume);
    };
  }, [items]);

  const row = (hidden: boolean, ref: React.RefObject<HTMLDivElement | null>) => (
    <div ref={ref} aria-hidden={hidden} className="flex flex-none items-center gap-24 pr-24 will-change-transform md:gap-60 md:pr-60">
      {Array.from({ length: reps }).flatMap((_, r) => items.map((it, i) => (
        <span key={`${r}-${i}`} className="whitespace-nowrap text-3xl font-black uppercase text-white/80">{it}</span>
      )))}
    </div>
  );
  return (
    <section aria-label="Trusted by" className="bg-black py-16">
      <div className="flex overflow-hidden [--fade:10rem] [mask-image:linear-gradient(90deg,transparent,#000_var(--fade),#000_calc(100%-var(--fade)),transparent)]">
        {row(false, track)}
        {row(true, clone)}
      </div>
    </section>
  );
}
```

## Vanilla HTML/CSS/JS

Full demo: `code/velocity-marquee.html` (fills copies to > 2 viewports at runtime). Core:

```css
.marquee{--fade:10rem;display:flex;overflow:hidden;
  mask-image:linear-gradient(90deg,transparent,#000 var(--fade),#000 calc(100% - var(--fade)),transparent)}
.track{display:flex;flex:none;align-items:center;gap:15rem;padding-right:15rem;will-change:transform}
@media (max-width:767px){.track{gap:6rem;padding-right:6rem}}
```

## Accessibility & reduced motion

- Wrap in a labelled `<section>`; the clone is `aria-hidden`; real logos need `alt` text in the first copy only.
- Pause on hover and keyboard focus (WCAG 2.2.2: moving content must be pausable).
- Reduced motion: no animation — show one static, masked row.

## Mobile & performance

- Smaller gaps (6rem) on phones; the track is clipped, so it never causes page overflow.
- One transform per frame on two elements; measure widths only on load, font load and resize.
- Use SVG logos sized by height; avoid large raster images in long tracks.

## Variants

- **css-only** — no velocity: `@keyframes marquee { to { transform: translateX(-50%) } }` on a track holding two copies, `30s linear infinite`.
- **reverse-row** — a second row moving right (`x += …`) for a woven look.
- **lenis-velocity** — read `lenis.velocity` from the page's `smooth-scroll` instance instead of the scroll delta.
- **scroll-direction** — the row keeps a constant speed but reverses whenever the page's scroll direction changes: a looping timeline (track + clone, `xPercent` 0 → −100, `ease: none`) whose `timeScale` is tweened to `+1` / `−1` on each direction flip (GSAP `gsap.to(tl, { timeScale: dir })`, or lerp a `dir` multiplier on the per-frame `x` step without GSAP). Giant single-line name 18s per loop, secondary row 10s in reverse. *(measured)*

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- velocity-marquee
npm run shoot -- .preview/velocity-marquee.html --out .shots/velocity-marquee --sizes 1440x900,390x844 --scroll 0,150
```

Expect:
- A row of brand words with both edges fading to black.
- The row is shifted between the two shots.
- No page-level horizontal overflow; no console errors.
