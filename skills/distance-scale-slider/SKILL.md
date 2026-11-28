---
name: distance-scale-slider
description: A native horizontal snap slider where each card scales and dims by its distance from the slider's centre, so the centred card is crisp and full size; supports mouse drag, arrow buttons and optional distance-faded pagination bullets. Use for team/artist/testimonial carousels and story sliders.
disable-model-invocation: true
metadata:
  category: component
  aliases: [center-focus-slider, snap-slider, coverflow-lite]
  deps: [none]
  related: [hex-prism-carousel, card-stack]
  sources: ["https://leonardo.ai (studied 2026-11)", "frontend-leonardo-ai skill"]
  motion-verified: true
  updated: 2026-11-28
---

# distance-scale-slider

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

A plain `overflow-x: auto` scroller with scroll-snap (so touch, trackpad and keyboard scrolling all work natively), padded so the first and last cards can sit in the centre. On every scroll frame each card's scale and opacity are set from how far its centre is from the scroller's centre. Mouse users can drag; everyone gets arrow buttons.

```text
   ┌────┐   ┌──────┐   ┌────┐
   │.85 │   │  1.0 │   │.85 │      t = clamp(|cardCentre − scrollerCentre| / cardWidth)
   │.45 │   │  1.0 │   │.45 │      scale = lerp(1, .85, t)   opacity = lerp(1, .45, t)
   └────┘   └──────┘   └────┘
  (‹)          name           (›)   bullets (< 1280px): 1 · .7 · .5 · .35 by distance
```

## When to use / when not

- Use: people/artist/testimonial cards, story or case-study sliders, any 5–20 items browsed one at a time.
- Avoid: items that must be compared side by side (use a grid), fewer than 4 items.

## The numbers

| Property | Value | Source |
|---|---|---|
| scroller | `overflow-x: auto; scroll-snap-type: x mandatory`; `padding-inline: calc(50% − cardWidth/2)` | (measured) |
| card | `22vw` wide (70vw below 768px), radius `1rem`, `scroll-snap-align: center` | (measured) |
| media | image ratio 4:5 | (measured) |
| text | name in the display face, rotating accent colour; role in grey | (measured) |
| distance | `t = clamp(|cardCentre − scrollerCentre| / cardWidth)` | (measured) |
| scale / opacity | `lerp(1, .85, t)` / `lerp(1, .45, t)` | (measured) |
| drag | mouse only (touch scrolls natively); snap disabled while dragging, re-enabled on release | (measured) |
| bullets | below 1280px; opacity by distance 0 → 1, 1 → .7, 2 → .5, 3+ → .35; active widens to a pill; `width .75s, opacity .75s` | (measured) |

## Recipe

1. Scroller (`role="region"`, `aria-roledescription="carousel"`, focusable) with cards; side padding so the ends can centre.
2. On `scroll` (rAF-throttled) and on resize: compute each card's `t`, write `scale` and `opacity`.
3. Mouse drag: on `pointerdown` with `pointerType === "mouse"`, turn snap off, track `dx`, set `scrollLeft`; on release turn snap back on (the browser snaps to the nearest card).
4. Arrows: `scrollBy({ left: ±(cardWidth + gap), behavior: "smooth" })`.

## React / Next.js + Tailwind

Full component: `code/DistanceScaleSlider.tsx` (scroll-driven scale/opacity, mouse drag, arrows with `data-prev`/`data-next`; prop `people?: { name, role, hue }[]`). The distance update:

```ts
const update = () => {
  const s = scroller.current!, mid = s.scrollLeft + s.clientWidth / 2;
  cards.current.forEach(c => {
    if (!c) return;
    const t = Math.min(1, Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) / c.offsetWidth);
    c.style.transform = `scale(${1 - 0.15 * t})`;
    c.style.opacity = String(1 - 0.55 * t);
  });
};
```

## Vanilla HTML/CSS/JS

Full demo: `code/distance-scale-slider.html`. Core CSS:

```css
.slider{display:flex;gap:1.5rem;overflow-x:auto;scroll-snap-type:x mandatory;padding:2rem calc(50% - 11vw);scrollbar-width:none}
.slider.is-dragging{scroll-snap-type:none;cursor:grabbing}
.person{flex:0 0 22vw;scroll-snap-align:center;transform-origin:50% 50%}
.person .img{aspect-ratio:4/5;border-radius:1rem}
@media (max-width:767px){.slider{padding-inline:calc(50% - 35vw)}.person{flex-basis:70vw}}
```

## Accessibility & reduced motion

- Native scrolling means keyboard (arrow keys on the focused scroller), touch and screen readers work without extra code; arrows are labelled `<button>`s.
- Dimmed cards remain readable on focus: when a card receives focus, scroll it into the centre.
- Reduced motion: keep the scale/opacity (it is position, not animation) but use `behavior: "auto"` for arrow scrolling.

## Mobile & performance

- 70vw cards on phones; touch uses native momentum and snap (no JS drag).
- Reading `offsetLeft`/`offsetWidth` is cheap for a few dozen cards; write only `transform` and `opacity`.
- Lazy-load card images; use `content-visibility: auto` for long sliders.

## Variants

- **pagination-bullets** — one bullet per card under the slider (below 1280px): opacity from `data-distance` to the active card (1 / .7 / .5 / .35), active bullet `width: 1.5rem` pill, `transition: width .75s, opacity .75s`.
- **no-dim** — scale only, opacity fixed at 1, for lighter themes where dimming looks muddy.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- distance-scale-slider
npm run shoot -- .preview/distance-scale-slider.html --out .shots/distance-scale-slider --sizes 1440x900,390x844 --scroll 0 --click "[data-next]"
```

Expect:
- scroll0: the first card is centred at full size; its neighbours are smaller and dimmer.
- click: the second card is centred.
- No console errors, no page-level horizontal overflow.
