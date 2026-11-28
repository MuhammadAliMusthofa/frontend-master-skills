---
name: parallax-layers
description: Stacked layers that move at different speeds as the page scrolls — background slower, foreground faster — computed from each layer's distance to the viewport centre and clamped, transform-only. Use for hero scenes, illustrated headers, floating decorative shapes and depth around product shots.
disable-model-invocation: true
metadata:
  category: scroll
  aliases: [parallax, depth-layers, scroll-parallax]
  deps: [none]
  related: [scroll-scrub-stage, smooth-scroll]
  sources: ["general knowledge"]
  motion-verified: false
  updated: 2026-11-28
---

# parallax-layers

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

Each layer has a speed. Every frame its offset is its centre's distance from the viewport centre multiplied by that speed, clamped so nothing flies away. Negative speeds lag behind the scroll (feel far away), positive speeds move ahead (feel close). Only layers near the viewport are updated.

```text
  viewport centre ─────────────┐
  layer centre ───┐            │      offset = (layerCentre − viewportCentre) · speed
                  └── d ───────┘      speed ∈ [−.3, .6]   clamp ±240px   translate3d(0, offset, 0)
  far  (−.3): drifts against the scroll      near (+.6): rushes past
```

## When to use / when not

- Use: hero illustrations made of layers, floating shapes around a headline, background textures behind sections.
- Avoid: text the user is reading (moving text is tiring), large numbers of layers on low-end devices, essential UI.

## The numbers

| Property | Value | Source |
|---|---|---|
| speed range | `data-speed` in `[−0.3, 0.6]` | (estimated) |
| offset | `(elementCentre − viewportCentre) · speed` | (estimated) |
| clamp | ±240px | (estimated) |
| transform | `translate3d(0, offset px, 0)` only | (estimated) |
| culling | update only layers within one viewport of the screen | (estimated) |
| layout | measure each layer's resting centre (`offsetTop` chain) on load/resize; never read transformed rects per frame | (estimated) |

## Recipe

1. Mark layers with `data-speed`; position them with normal CSS (absolute inside a relative scene is typical).
2. On measure: store each layer's resting page-centre `y0` (its rect top + scrollY − current offset + height/2).
3. Per frame: `d = y0 − (scrollY + innerHeight/2)`; skip if `|d| > 1.5 · innerHeight`; `offset = clamp(d · speed, −240, 240)`; write the transform.
4. Under reduced motion do nothing (layers sit at rest).

## React / Next.js + Tailwind

Full component: `code/ParallaxLayers.tsx` (prop `layers?: { label, speed, hue }[]`; demo hero with 4 floating layers and a static headline). Per frame:

```ts
for (const L of layers) {
  const d = L.y0 - (scrollY + innerHeight / 2);
  if (Math.abs(d) > innerHeight * 1.5) continue;
  const off = Math.max(-240, Math.min(240, d * L.speed));
  L.el.style.transform = `translate3d(0,${off}px,0)`;
}
```

## Vanilla HTML/CSS/JS

Full demo: `code/parallax-layers.html` (`[data-speed]` layers in a 160vh scene). Core:

```js
const layers = [...document.querySelectorAll('[data-speed]')].map(el => ({ el, speed: +el.dataset.speed, y0: 0 }));
const measure = () => layers.forEach(L => { L.el.style.transform = ''; const r = L.el.getBoundingClientRect(); L.y0 = r.top + scrollY + r.height / 2; });
```

## Accessibility & reduced motion

- Reduced motion: no parallax at all (vestibular trigger).
- Decorative layers are `aria-hidden`; real content stays static.
- Keep offsets clamped so layers never cover interactive elements.

## Mobile & performance

- Fine on phones if layers are few (≤ 6) and transform-only; skip on very low-end devices by checking `navigator.hardwareConcurrency <= 4` if needed.
- Promote moving layers with `will-change: transform` only while the scene is near the viewport.
- Pairs well with `smooth-scroll` (Lenis) for buttery motion; run it in the same rAF loop.

## Variants

- **pointer-parallax** — layers also move `± depth · 20px` with the pointer, eased with `lerp .08`, only for `(pointer: fine)`.
- **css-scroll-timeline** — `animation-timeline: view()` with a `translateY` keyframe per layer where supported (Chromium), no JS.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- parallax-layers
npm run shoot -- .preview/parallax-layers.html --out .shots/parallax-layers --sizes 1440x900,390x844 --scroll 0,400
```

Expect:
- The coloured layers sit in different relative positions between scroll0 and scroll400 (some lag, some lead), while the sticky headline stays put at 40vh.
- No console errors, no horizontal overflow.
