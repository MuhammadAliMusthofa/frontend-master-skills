---
name: depth-warp-gallery
description: Fifteen rounded images stream out from the centre toward the viewer in every direction through real CSS 3D depth, growing and fading, looping while you scroll — like flying through a field of pictures. Use for hero sequences, portfolio or generative-gallery intros.
disable-model-invocation: true
metadata:
  category: scroll
  aliases: [image-fly-through, 3d-scatter-gallery, warp-images]
  deps: [none]
  related: [typographic-tunnel, scroll-scrub-stage]
  sources: ["https://leonardo.ai (studied 2026-11)", "frontend-leonardo-ai skill"]
  motion-verified: true
  updated: 2026-11-28
---

# depth-warp-gallery

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

Every image starts small at the centre of a pinned stage and travels outward along its own direction (spread by the golden angle) while moving toward the camera on z and scaling up. Each image has a phase offset, so at any scroll position some are just appearing, some are mid-flight and some are leaving. Progress is scrubbed by scroll and wraps, giving 1.25 loops across the stage.

```text
         ·  ▫        ▢
    ▫      \  |  /       ▢        each item i:
  ▢ ── ── ─  ●  ─ ── ── ▫         direction a = i · 2.39996 (golden angle)
    ▢      /  |  \     ▫          t = fract(phase + local)  (0 → 1, wraps)
         ▫    ▢     ·             translate3d(cos a·t·dist vw, sin a·t·dist·.6 vh, t·zMax px) scale(.55 → sMax)
```

## When to use / when not

- Use: after a hero headline (chained with `typographic-tunnel`), gallery/portfolio intros, "look at everything people made" moments.
- Avoid: when the images must be inspected (they fly past), very few images (< 8 looks sparse), phones (use the grid).

## The numbers

| Property | Value | Source |
|---|---|---|
| container | absolute over the stage, `perspective: 1000px` | (measured) |
| items | 15; widths `[120,160,180,200][i % 4]` px, ratio 3:4, radius `.5rem`, inner image `scale(1.03)` | (measured) |
| direction | `a = i · 2.39996` (golden angle, no clumps) | (measured) |
| phase | `fract(i · .618)` | (measured) |
| travel | `dist = 55 + (i % 5) · 9` (vw on x, ×.6 vh on y) | (measured) |
| depth | `zMax = 300 + (i % 4) · 190` px — must stay below the perspective (1000px) | (measured) |
| scale | `lerp(.55, sMax, t)`, `sMax = 1 + (i % 4) · .95`; sampled reference range ~.56 → ~3.9 | (measured) |
| item opacity | `smooth(0, .12, t) · (1 − smooth(.72, 1, t))` — invisible at the wrap point | (measured) |
| container opacity | `smooth(.2, .45, p) · (1 − smooth(.86, 1, p))` | (measured) |
| loop | `local = clamp((p − .18) / .82) · 1.25` | (measured) |

## Recipe

1. Stage: 300dvh section, sticky 100dvh child (see `scroll-scrub-stage`); the scatter layer is `position:absolute; inset:0; perspective:1000px`.
2. Each item: outer element centred (`left/top:50%; translate:-50% -50%`), inner element gets the transform + opacity.
3. Precompute per-item constants (`a`, `phase`, `dist`, `zMax`, `sMax`) once.
4. Per frame: container opacity from `p`; then for each item `t = fract(phase + local)` and write transform + opacity to the inner element.
5. Static mode: show the first six items as a 3-column grid, no transforms.

## React / Next.js + Tailwind

Full component: `code/DepthWarpGallery.tsx` (self-contained 300dvh stage, scoped CSS, own rAF loop, media-query static mode; prop `count?: number`, demo tiles are gradients — swap in `<img>`/`next/image` with `fill` inside `.dw-inner`). Per-frame core:

```ts
scatter.current!.style.opacity = String(smooth(0.2, 0.45, p) * (1 - smooth(0.86, 1, p)));
const local = clamp((p - 0.18) / 0.82) * 1.25;
items.forEach((it, i) => {
  const t = fract(it.phase + local), el = inners.current[i]!;
  el.style.transform = `translate3d(${Math.cos(it.a) * t * it.dist}vw,${Math.sin(it.a) * t * it.dist * 0.6}vh,${t * it.zMax}px) scale(${lerp(0.55, it.sMax, t)})`;
  el.style.opacity = String(smooth(0, 0.12, t) * (1 - smooth(0.72, 1, t)));
});
```

## Vanilla HTML/CSS/JS

Full demo: `code/depth-warp-gallery.html`. Layer CSS:

```css
.scatter{position:absolute;inset:0;perspective:1000px;opacity:0;pointer-events:none}
.scatter__item{position:absolute;left:50%;top:50%;width:var(--w);aspect-ratio:3/4;translate:-50% -50%}
.scatter__inner{position:absolute;inset:0;border-radius:.5rem;overflow:hidden;will-change:transform,opacity;backface-visibility:hidden}
```

## Accessibility & reduced motion

- The layer is decorative (`aria-hidden="true"`, empty `alt`); if the images matter, list them elsewhere on the page.
- Reduced motion → static grid of six images, no flight.

## Mobile & performance

- Below 1024px: static 3-column grid of the first six images.
- 15 transforms + 15 opacities per frame is fine; keep images small (≤ 400px wide), lazy-loaded, and `decoding="async"`.
- Never let `zMax` reach the perspective distance — items pass the camera and blow up to full screen.

## Variants

- **more-cycles** — raise the `1.25` multiplier for a faster, denser stream.
- **with-tunnel** — run on the same stage as `typographic-tunnel` (tunnel on p 0→.333, warp from p .18) for the full cinematic hero.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- depth-warp-gallery
npm run shoot -- .preview/depth-warp-gallery.html --out .shots/depth-warp-gallery --sizes 1440x900,390x844 --scroll 0,800,1400
```

Expect:
- scroll0: no tiles yet (the layer fades in from p .2).
- scroll800 and scroll1400: tiles spread at different sizes and depths; none fills the viewport.
- 390: a 3-column grid of six tiles, no horizontal overflow.
