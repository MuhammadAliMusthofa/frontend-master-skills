---
name: focus-scale-rows
description: Full-screen feature rows (copy left, rounded media right) that scale up to full size and opacity as they reach the viewport centre and shrink and dim as they leave, with an optional giant tilted colour banner drifting across the media. Use for "what we do" feature sequences and service sections.
disable-model-invocation: true
metadata:
  category: scroll
  aliases: [synchronized-feature-rows, center-focus-sections, feature-rows]
  deps: [none]
  related: [scale-in-media, typewriter-pill]
  sources: ["https://leonardo.ai (studied 2026-11)", "frontend-leonardo-ai skill"]
  motion-verified: true
  updated: 2026-11-28
---

# focus-scale-rows

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

Each feature gets a full screen: headline, copy and buttons on the left third, a big rounded media card on the right. Every row's scale and opacity follow its distance from the viewport centre — the row in focus is crisp and full size, its neighbours are slightly smaller and nearly black — so scrolling feels like moving a spotlight down the page. The skewed-banner variant lays a huge tilted band of colour with one word across the media, sliding sideways as the row passes.

```text
          row above:  scale .91  opacity ≈ .08
 ┌───────────────────────────────────────────────┐
 │ HEADLINE          ┌──────────────────────────┐│  ← row at centre: scale 1, opacity 1
 │ copy (34%)        │   media (radius 2rem)     ││
 │ [CTA] [CTA]       │ ╲ IMAGES ╲ banner −9° ───────► drifts translateX(−d·18%)
 │                   └──────────────────────────┘│
 └───────────────────────────────────────────────┘
          row below:  scale .91  opacity ≈ .08
```

## When to use / when not

- Use: 2–4 key features or services, each with one strong visual.
- Avoid: more than ~5 rows (fatiguing), dense comparison content, phones (rows stack statically).

## The numbers

| Property | Value | Source |
|---|---|---|
| distance | `d = (rect.top + rect.height/2 − innerHeight/2) / innerHeight` (signed) | (measured) |
| scale | `1 − .1 · clamp(|d|)` (≈ .91 → 1 → .91 as a row passes) | (measured) |
| opacity | `1 − smooth(.3, .85, |d|)` (≈ .08 → 1 → .08) | (measured) |
| skip | rows more than 200px off-screen are not updated | (measured) |
| row | `min-height: 100vh; display: flex; align-items: center; gap: 4rem`; copy column 34% | (measured) |
| media | radius `2rem`; image Ken Burns `14s ease-in-out infinite alternate` | (measured) |
| banner | sibling of the clipped frame; `left: −12%; right: −6%; top: 58%`; `rotate(−9deg) translateX(−d · 18%)`; black text, line-height .82 | (measured) |
| accents | one per row: `#ff3386`, `#ffc533`, `#03e65b`, `#33d0ff` | (measured) |

## Recipe

1. Each row: `section > .inner (scale + opacity) > [copy, media]`; media = clipped `.frame` + sibling `.banner` (so the band can overhang the card).
2. One rAF loop over all rows: skip far-away rows; compute `d`; set `--s`, `--o` on `.inner` and `--bx` on the banner.
3. Clip the section horizontally (`overflow-x: clip`) so the overhanging banner never causes page overflow.
4. Static mode (≤1023px, reduced motion): no scale/opacity, copy above media, banner static.

## React / Next.js + Tailwind

Full component: `code/FocusScaleRows.tsx` (scoped CSS, one rAF for all rows, media-query static mode; prop `rows?: { title, body, banner, color }[]`, demo media are animated gradients). Per-frame core:

```ts
rows.forEach(({ sec, inner, banner }) => {
  const r = sec.getBoundingClientRect();
  if (r.bottom < -200 || r.top > innerHeight + 200) return;
  const d = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
  inner.style.setProperty("--s", String(1 - 0.1 * clamp(Math.abs(d))));
  inner.style.setProperty("--o", String(1 - smooth(0.3, 0.85, Math.abs(d))));
  banner.style.setProperty("--bx", `${-d * 18}%`);
});
```

## Vanilla HTML/CSS/JS

Full demo: `code/focus-scale-rows.html`. Core CSS:

```css
.feature{overflow-x:clip}
.feature__inner{min-height:100vh;display:flex;align-items:center;gap:4rem;padding:0 4vw;transform:scale(var(--s,1));opacity:var(--o,1)}
.feature__copy{flex:0 0 34%}
.feature__media{position:relative;flex:1;height:70vh}
.feature__frame{position:absolute;inset:0;border-radius:2rem;overflow:hidden}
.feature__banner{position:absolute;left:-12%;right:-6%;top:58%;background:var(--c);color:#000;line-height:.82;white-space:nowrap;overflow:hidden;transform:rotate(-9deg) translateX(var(--bx,0%))}
```

## Accessibility & reduced motion

- Reduced motion → static layout: full opacity, no scale, banner fixed.
- Dimmed rows are still in the DOM and readable when focused; do not dim below the point where a keyboard-focused button disappears — keep the focused row's `--o` at 1 (`:focus-within` override).
- The banner word is decorative (`aria-hidden`); the real heading is in the copy column.

## Mobile & performance

- ≤1023px: rows stack (copy then media at 60vh), no per-frame work.
- Per frame: one rect read per visible row plus three custom properties — cheap. Use `content-visibility: auto` on rows far down a long page.
- Ken Burns runs on a compositor-only `transform`; pause it off-screen if there are many rows.

## Variants

- **skewed-banner** — the tilted colour band with a word (on by default in the demo); remove the `.banner` element for a cleaner row.
- **alternate** — mirror every other row (media left, copy right) with `flex-direction: row-reverse`.
- **with-typewriter** — put a `typewriter-pill` over the media.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- focus-scale-rows
npm run shoot -- .preview/focus-scale-rows.html --out .shots/focus-scale-rows --sizes 1440x900,390x844 --scroll 0,450,900
```

Expect:
- The row centred in the viewport is full size and bright; partly visible neighbours are smaller and dark.
- The banner overhangs the card edges and sits at a different horizontal offset between shots.
- 390: rows stacked, full opacity, no horizontal overflow.
