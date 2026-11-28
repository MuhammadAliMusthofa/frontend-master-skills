---
name: grain-overlay
description: A fixed full-screen film-grain texture made from an SVG noise tile, blended over the page at low opacity and optionally jittering, to give flat gradients and dark UIs a tactile, analogue feel. Use for hero gradients, editorial pages, dark landing pages and anything that looks too digitally clean.
disable-model-invocation: true
metadata:
  category: background
  aliases: [noise-overlay, film-grain, noise-texture]
  deps: [none]
  related: [parallax-layers]
  sources: ["general knowledge"]
  motion-verified: false
  updated: 2026-11-28
---

# grain-overlay

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

An inline SVG `feTurbulence` filter renders a 200×200 noise tile, used as a repeating background on a fixed layer three times larger than the viewport. The layer sits on top of everything with `pointer-events: none`, low opacity and `mix-blend-mode: overlay`. An optional stepped animation shifts the layer by a few percent eight times a second, so the grain shimmers like film.

```text
 ┌──────────────── viewport ────────────────┐   overlay: position fixed, inset −100%, 300% × 300%
 │ ░▒░░▒░▒░░░▒░░▒ grain over the content ░▒ │   SVG fractalNoise baseFrequency .8, 4 octaves, stitched
 │ ░░▒░ gradient hero, cards, text ░▒░░▒░░▒ │   opacity .08 (dark) / .05 (light), mix-blend-mode overlay
 └──────────────────────────────────────────┘   jitter: steps(8) over 1s, ±5% translate
```

## When to use / when not

- Use: big flat gradients (removes banding), dark minimal pages, editorial/analogue aesthetics.
- Avoid: dense data UIs, small text on busy images (reduces legibility), pages already heavy on GPU effects (drop the jitter).

## The numbers

| Property | Value | Source |
|---|---|---|
| noise | `feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="4" stitchTiles="stitch"` on a 200×200 tile (data URI) | (estimated) |
| layer | `position: fixed; inset: -100%; width: 300%; height: 300%` (room to jitter) | (estimated) |
| opacity | `.08` on dark backgrounds, `.05` on light | (estimated) |
| blend | `mix-blend-mode: overlay` | (estimated) |
| jitter | `animation: grain 1s steps(8) infinite`, keyframes translating within ±5% | (estimated) |
| stacking | `pointer-events: none; z-index: 9999; aria-hidden="true"` | (estimated) |

## Recipe

1. Build the noise SVG as a data URI (`<svg viewBox="0 0 200 200"><filter id="n"><feTurbulence …/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`).
2. A fixed wrapper (`inset: 0; overflow: hidden; pointer-events: none`) holds the oversized grain layer with the tile as a repeating background.
3. Animate the layer's `transform` with a stepped keyframe for jitter; skip it under reduced motion.

## React / Next.js + Tailwind

```tsx
"use client";

const NOISE = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="4" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>'
)}")`;

const CSS = `@keyframes grain{0%,100%{transform:translate(0,0)}12%{transform:translate(-5%,-3%)}25%{transform:translate(3%,-5%)}37%{transform:translate(-3%,5%)}50%{transform:translate(5%,2%)}62%{transform:translate(-4%,1%)}75%{transform:translate(2%,4%)}87%{transform:translate(-1%,-4%)}}
.grain-layer{animation:grain 1s steps(8) infinite}
@media (prefers-reduced-motion:reduce){.grain-layer{animation:none}}`;

export default function GrainOverlay({ opacity = 0.08, demo = true }: { opacity?: number; demo?: boolean }) {
  return (
    <>
      <style>{CSS}</style>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
        <div className="grain-layer absolute -inset-full h-[300%] w-[300%] mix-blend-overlay" style={{ backgroundImage: NOISE, backgroundSize: "200px 200px", opacity }} />
      </div>
      {demo && (
        <section className="grid min-h-screen place-items-center px-6 text-center text-white"
          style={{ background: "linear-gradient(135deg, #1b0f3a, #6e60ee 45%, #ff3386)" }}>
          <h2 className="text-[clamp(2.5rem,8vw,7rem)] font-black uppercase leading-none">Analogue warmth</h2>
        </section>
      )}
    </>
  );
}
```

## Vanilla HTML/CSS/JS

Full demo: `code/grain-overlay.html` (CSS only; the noise tile is an inline data URI). Core CSS:

```css
.grain{position:fixed;inset:0;z-index:9999;overflow:hidden;pointer-events:none}
.grain::before{content:"";position:absolute;inset:-100%;width:300%;height:300%;opacity:.08;mix-blend-mode:overlay;
  background:url("data:image/svg+xml,…feTurbulence…") 0 0/200px 200px;animation:grain 1s steps(8) infinite}
@media (prefers-reduced-motion:reduce){.grain::before{animation:none}}
```

## Accessibility & reduced motion

- Purely decorative: `aria-hidden`, `pointer-events: none`, never blocks clicks or selection.
- Reduced motion: static grain (no jitter) — keep the texture, drop the shimmer.
- Check text contrast with the grain on; keep opacity ≤ .1 over text.

## Mobile & performance

- The fixed layer composites cheaply; the jitter is a transform-only animation. On low-end devices or pages with heavy scroll effects, drop the animation and keep static grain.
- The SVG tile is rasterised once by the browser; keep `baseFrequency` and tile size modest.

## Variants

- **static** — no animation (best default for performance-sensitive pages).
- **coloured** — add a `feColorMatrix` to tint the noise (e.g. warm sepia) before using it.
- **section-only** — `position: absolute` inside one section instead of fixed over the page.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- grain-overlay
npm run shoot -- .preview/grain-overlay.html --out .shots/grain-overlay --sizes 1440x900,390x844 --scroll 0
```

Expect:
- Fine grain visible over the gradient (zoom into a flat area to see it).
- No horizontal overflow (the oversized layer is clipped by its fixed wrapper); no console errors.
