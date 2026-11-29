---
name: curved-section-edge
description: The bottom of a section bulges down into the next one as a soft oval curve, and the bulge flattens to a straight line as the next section (usually the footer) scrolls into view. Use between a light content area and a dark footer or contact section, or between any two contrasting sections that should feel like layered sheets.
disable-model-invocation: true
metadata:
  category: scroll
  aliases: [rounded-section-divider, curve-divider, bulge-edge]
  deps: [none]
  related: [curtain-preloader, scroll-scrub-stage, parallax-layers]
  sources: ["https://dennissnellenberg.com (studied 2026-11)"]
  motion-verified: true
  updated: 2026-11-30
---

# curved-section-edge

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

Right after the upper section sits a 10vh-tall strip in the lower section's colour. Inside it hangs a huge oval in the upper section's colour — 150% wide and 7.5× the strip's height, positioned so only its bottom arc shows — so the upper section appears to droop over the next one in a gentle curve. Scrubbed by scroll, the curve shrinks to nothing as the lower section travels from "top touches the viewport bottom" to "bottom touches the viewport bottom", ending as a clean straight seam.

```text
 light section ─────────────────────────────
  ╲                                       ╱   ← oval bottom arc, 10vh deep
    ╲_________________________________ ╱
 dark footer            p 0 → 1  ⇒  bulge scaleY 1 → 0 (flat)
```

## When to use / when not

- Use: content → footer, content → contact, light → dark section changes, the bottom of a hero over the next section.
- Avoid: many curves on one page (keep 1–2), sections with images touching the seam, layouts where the lower section is shorter than ~60vh (the scrub range becomes tiny).

## The numbers

| Property | Value | Source |
|---|---|---|
| strip | `height: 10vh; overflow: hidden; position: relative` | (measured) |
| oval | `width: 150%; height: 750%; left: 50%; border-radius: 50%; transform: translate(-50%, -86.666%)` | (measured) |
| scrub range | trigger = lower section, `start: "0% 100%"`, `end: "100% 100%"`, `scrub: 0`, linear | (measured) |
| animated value | strip height `10vh → 0` | (measured) |
| here | same visual via `scaleY(1 → 0)` on an inner layer (origin top) — no layout shift | (estimated equivalence) |
| extra | footer arrow `rotate(15deg) → 0` over the same range | (measured) |

## Recipe

1. Markup between the two sections: `<div class="edge"><div class="edge-bulge"><div class="edge-oval"></div></div></div>`.
2. `.edge` = 10vh strip in the *lower* colour; `.edge-bulge` fills it, `transform-origin: top`; `.edge-oval` uses the measured oval in the *upper* colour.
3. On scroll (rAF-throttled): `p = clamp((innerHeight − lower.top) / lower.height, 0, 1)`; `bulge.style.transform = scaleY(1 − p)`.
4. Anything else that should follow the same range (an arrow's rotation) reads the same `p`.

## React / Next.js + Tailwind

```tsx
"use client";
import { useEffect, useRef } from "react";

type Props = { upper?: string; lower?: string };

export default function CurvedSectionEdge({ upper = "#f2f1ee", lower = "#1c1d20" }: Props) {
  const bulge = useRef<HTMLDivElement>(null);
  const footer = useRef<HTMLElement>(null);
  const arrow = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const f = footer.current, b = bulge.current; if (!f || !b) return;
      const r = f.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / r.height));
      b.style.transform = `scaleY(${1 - p})`;
      if (arrow.current) arrow.current.style.transform = `rotate(${15 * (1 - p)}deg)`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="font-sans">
      <section className="grid min-h-[130vh] place-items-center px-8" style={{ background: upper, color: lower }}>
        <h2 className="text-[clamp(40px,7vw,96px)] font-medium leading-none">Selected work</h2>
      </section>
      <div aria-hidden className="relative h-[10vh] overflow-hidden" style={{ background: lower }}>
        <div ref={bulge} className="absolute inset-0 origin-top will-change-transform">
          <div className="absolute left-1/2 h-[750%] w-[150%] rounded-[50%]" style={{ background: upper, transform: "translate(-50%, -86.666%)" }} />
        </div>
      </div>
      <footer ref={footer} className="flex min-h-[90vh] flex-col justify-center gap-6 px-8 text-white" style={{ background: lower }}>
        <span ref={arrow} className="inline-block w-fit text-5xl">↘</span>
        <h2 className="text-[clamp(44px,8vw,120px)] font-medium leading-none">Let&apos;s work together</h2>
      </footer>
    </div>
  );
}
```

## Vanilla HTML/CSS/JS

```html
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>curved-section-edge</title>
<style>
  :root{--upper:#f2f1ee;--lower:#1c1d20}
  html,body{margin:0;font-family:system-ui,sans-serif}
  .upper{min-height:130vh;display:grid;place-items:center;padding:0 2rem;background:var(--upper);color:var(--lower)}
  h2{margin:0;font-weight:500;line-height:1;font-size:clamp(40px,7vw,96px)}
  .edge{position:relative;height:10vh;overflow:hidden;background:var(--lower)}
  .edge-bulge{position:absolute;inset:0;transform-origin:top;will-change:transform}
  .edge-oval{position:absolute;left:50%;width:150%;height:750%;border-radius:50%;background:var(--upper);transform:translate(-50%,-86.666%)}
  footer{min-height:90vh;display:flex;flex-direction:column;justify-content:center;gap:1.5rem;padding:0 2rem;background:var(--lower);color:#fff}
  .arrow{display:inline-block;width:fit-content;font-size:48px}
  footer h2{font-size:clamp(44px,8vw,120px)}
</style></head>
<body>
  <section class="upper"><h2>Selected work</h2></section>
  <div class="edge" aria-hidden="true"><div class="edge-bulge" id="bulge"><div class="edge-oval"></div></div></div>
  <footer id="footer"><span class="arrow" id="arrow">↘</span><h2>Let's work together</h2></footer>
<script>
  const bulge = document.getElementById('bulge'), footer = document.getElementById('footer'), arrow = document.getElementById('arrow');
  let raf = 0;
  function update() {
    raf = 0;
    const r = footer.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight - r.top) / r.height));
    bulge.style.transform = `scaleY(${1 - p})`;
    arrow.style.transform = `rotate(${15 * (1 - p)}deg)`;
  }
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  addEventListener('resize', update);
  update();
</script>
</body>
</html>
```

## Accessibility & reduced motion

- `prefers-reduced-motion: reduce`: the curve is scroll-linked, not autonomous — acceptable to keep; if you want it static, skip the listener and leave either the curve or a flat seam.
- The strip is decorative (`aria-hidden`) and contains no content.
- Check that nothing important in the lower section sits in its top 10vh (the curve covers it at the start).

## Mobile & performance

- Below 768px: keep 10vh (the oval scales with width); on very short landscape phones use 6vh.
- Cost: one transform write per frame, rAF-throttled; `scaleY` instead of `height` avoids re-layout on every scroll tick.

## Variants

- **height** — animate the strip's `height: 10vh → 0` exactly like the reference (simpler, but shifts the layout below while scrolling — fine when the lower section is the last one).
- **top-edge** — mirror the strip (`transform: scaleY(-1)`) above a section so the lower section bulges up into the upper one.
- **static** — no scrub; a permanent curved seam.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- curved-section-edge
npm run shoot -- .preview/curved-section-edge.html --out .shots/curved-section-edge --sizes 1440x900,390x844 --scroll 500,900,1300
```

Expect:
- scroll 500: light section ending in a deep curved bulge over the dark strip.
- scroll 900: the bulge visibly shallower.
- scroll 1300: the seam flat or nearly flat; arrow upright.
- No console errors, no horizontal overflow (the 150% oval is clipped).
