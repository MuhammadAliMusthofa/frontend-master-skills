---
name: typographic-tunnel
description: A hero framed by four walls of giant words receding to a vanishing point in real CSS 3D; on scroll the whole tunnel rushes toward the camera, twists 45° and fades, revealing what is behind. Use for bold, cinematic landing-page heroes where type is the visual.
disable-model-invocation: true
metadata:
  category: scroll
  aliases: [word-tunnel, 3d-text-tunnel, type-tunnel-hero]
  deps: [none]
  related: [scroll-scrub-stage, depth-warp-gallery]
  sources: ["https://leonardo.ai (studied 2026-11)", "frontend-leonardo-ai skill"]
  motion-verified: true
  updated: 2026-11-28
---

# typographic-tunnel

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

Four planes of huge uppercase words — top, bottom, left, right — are rotated 90° into the screen so they form a corridor that fades into darkness. The headline and buttons sit at the end of the corridor. It lives in a 300dvh sticky stage: over the first third of the scroll, the corridor flies toward the camera, rotates 45°, grows and fades out.

```text
        ┌────────── YOUR BRAND ──────────┐   top wall: rotateX(-90deg), origin 50% 0
        │ \                            / │
  YOUR  │   \     HEADLINE + CTAs    /   │  YOUR     left: rotateY(90deg)  origin 0 50%
  IDEAS │   /                        \   │  TOOLS    right: rotateY(-90deg) origin 100% 50%
        │ /                            \ │
        └──────── YOURS TO CREATE ───────┘   bottom: rotateX(90deg), origin 50% 100%
 scroll p 0 → .333:  translate3d(0,0,0→500px) rotate(0→45deg) scale(1→1.6), opacity 1→0
```

## When to use / when not

- Use: product or brand heroes with a strong 2–4 word message, creative/AI tools, launches.
- Avoid: long or translated headlines (walls need short words), content-heavy first screens, and phones (use the static wordmark).

## The numbers

| Property | Value | Source |
|---|---|---|
| hero | `height: 300dvh; margin-bottom: -35vh` (next section overlaps the tail) | (measured) |
| perspective | `1000px` on `.tunnel` (the wrapper that also owns opacity) | (measured) |
| wall depth | `1800px` | (measured) |
| side walls | `font-size: 40vh; font-stretch: 62%`, padding `0 4vh` | (measured) |
| top / bottom | `21vw` / `17vw`, `font-stretch: 125%` | (measured) |
| type | weight 900, line-height .78, uppercase, accent `#6e60ee` | (measured) |
| depth fog | masks: sides `#000 30% → transparent 90%`; top/bottom `#000 25% → transparent 80%` | (measured) |
| fly-in | `w = clamp(p / .333)` → `translate3d(0,0,500w px) rotate(45w deg) scale(1 + .6w)`; opacity `1 − w` (scrollY 0→600 at a 900px viewport) | (measured) |
| scale note | reference used one SVG plane with scale 1→2.5; real 3D walls need only 1→1.6 | (measured) |

## Recipe

1. `section.hero > .stage (sticky) > .tunnel (perspective + opacity) > .walls (preserve-3d + transform) > 4 × .wall`.
2. Each wall is absolutely positioned on one edge and rotated 90° around that edge so its front face points into the corridor; `backface-visibility: hidden` is safe.
3. Measure the hero once (resize / fonts ready) and in the rAF loop map scroll progress `p` to `w = clamp(p / .333)`.
4. Write the transform to `.walls` and the opacity to `.tunnel` — never the other way round (see Gotcha).
5. Static mode (≤1023px or reduced motion): hide the tunnel, show the words as a stacked wordmark, unpin the stage.

**Gotcha — opacity flattens 3D:** `opacity < 1`, `filter`, `mask`, `will-change: opacity` or `overflow: hidden` on `.walls` (or anything between it and the walls) makes Chrome flatten the 3D chain and the 90°-rotated walls collapse to zero width. Masks on the leaf walls themselves are fine.

## React / Next.js + Tailwind

Full component: `code/TypographicTunnel.tsx` (self-contained: scoped CSS string, own rAF loop, media-query static mode; props `words?: { top, left, right, bottom }`, `accent?: string`). Load Archivo with `next/font/google` (`Archivo({ subsets: ["latin"], axes: ["wdth"] })`) and pass its family to the `.tt-wall` rule. The scroll update:

```ts
const p = clamp((scrollY - top) / (h - innerHeight));
const w = clamp(p / 0.333);
walls.current!.style.transform = `translate3d(0,0,${500 * w}px) rotate(${45 * w}deg) scale(${1 + 0.6 * w})`;
tunnel.current!.style.opacity = String(1 - w);   // opacity on the perspective wrapper, never on the 3D chain
```

## Vanilla HTML/CSS/JS

Full demo: `code/typographic-tunnel.html`. The walls:

```css
.tunnel{position:absolute;inset:0;perspective:1000px;will-change:opacity}
.walls{position:absolute;inset:0;transform-style:preserve-3d;will-change:transform}
.wall{--depth:1800px;position:absolute;display:flex;flex-direction:column;justify-content:center;color:var(--accent);
  font:900 1em/.78 Archivo,system-ui,sans-serif;text-transform:uppercase;white-space:nowrap;backface-visibility:hidden}
.wall--left,.wall--right{top:0;width:var(--depth);height:100%;font-stretch:62%;font-size:40vh;padding:0 4vh}
.wall--left{left:0;transform-origin:0 50%;transform:rotateY(90deg);align-items:flex-start;mask-image:linear-gradient(90deg,#000 30%,transparent 90%)}
.wall--right{right:0;transform-origin:100% 50%;transform:rotateY(-90deg);align-items:flex-end;mask-image:linear-gradient(270deg,#000 30%,transparent 90%)}
.wall--top,.wall--bottom{left:0;width:100%;height:var(--depth);font-stretch:125%;font-size:21vw;align-items:center}
.wall--top{top:0;transform-origin:50% 0;transform:rotateX(-90deg);justify-content:flex-start;mask-image:linear-gradient(180deg,#000 25%,transparent 80%)}
.wall--bottom{bottom:0;transform-origin:50% 100%;transform:rotateX(90deg);justify-content:flex-end;font-size:17vw;mask-image:linear-gradient(0deg,#000 25%,transparent 80%)}
```

## Accessibility & reduced motion

- The walls are decorative (`aria-hidden="true"`); the real headline is a normal `<h1>` in the content layer.
- Reduced motion → static mode: no tunnel, stacked wordmark, unpinned stage.
- Keep the headline contrast high against the dark centre; the walls fade to black behind it.

## Mobile & performance

- Below 1024px the static wordmark replaces the tunnel (walls at 40vh type do not fit a phone, and pinning feels stuck).
- One transform and one opacity per frame — cheap. Cache the hero's layout; never measure in the loop.
- Use a variable font with a `wdth` axis (Archivo) so `font-stretch` works; without it the walls get much wider.

## Variants

- **svg-plane** — the reference's approach: one pre-warped SVG of all four walls on a single plane, `scale 1→2.5`; lighter DOM, not editable text.
- **with-warp** — chain `depth-warp-gallery` on the same stage from `p .18`, so images stream out as the tunnel leaves.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- typographic-tunnel
npm run shoot -- .preview/typographic-tunnel.html --out .shots/typographic-tunnel --sizes 1440x900,390x844 --scroll 0,150,600
```

Expect:
- scroll0: four purple walls frame the headline (not blank — if blank, something on the 3D chain has opacity/filter/mask).
- scroll150: walls twisting toward the camera and fading.
- scroll600: tunnel gone; headline and buttons remain.
- 390: stacked wordmark above the headline, no horizontal overflow.
