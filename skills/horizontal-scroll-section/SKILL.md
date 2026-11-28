---
name: horizontal-scroll-section
description: A pinned section where vertical scrolling moves a row of panels sideways, with a progress bar, falling back to a native swipeable snap row on phones and under reduced motion. Use for process steps, case-study galleries, timelines and product tours.
disable-model-invocation: true
metadata:
  category: scroll
  aliases: [horizontal-scroll, sideways-scroll, pinned-horizontal-gallery]
  deps: [none]
  related: [scroll-scrub-stage]
  sources: ["general knowledge"]
  motion-verified: false
  updated: 2026-11-28
---

# horizontal-scroll-section

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

A `scroll-scrub-stage` whose height is set so that one pixel of vertical scroll moves the track one pixel sideways: wrapper height = how far the track must travel + one viewport. While the stage is pinned, the track translates left by `p × (trackWidth − viewportWidth)`.

```text
 wrapper height = (trackWidth − innerWidth) + innerHeight          (set in JS on measure)
 ┌─────────── sticky stage 100dvh ───────────┐
 │ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌───── │──►  x = −p · (trackWidth − innerWidth)
 │ │  1   │ │  2   │ │  3   │ │  4   │ │  5   │
 │ └──────┘ └──────┘ └──────┘ └──────┘ └───── │
 │ ▬▬▬▬▬▬▬▬▬▬▬▬──────────────────────────────  │  progress bar scaleX(p)
 └────────────────────────────────────────────┘
```

## When to use / when not

- Use: 4–8 panels that form a sequence (steps, timeline, gallery), a product tour.
- Avoid: content users need to compare across panels, phones (native swipe is better), very long tracks (users lose track of the page).

## The numbers

| Property | Value | Source |
|---|---|---|
| wrapper height | `trackWidth − innerWidth + innerHeight` px, set on load/resize/fonts ready | (estimated) |
| stage | `position: sticky; top: 0; height: 100dvh; overflow: hidden` | (estimated) |
| translate | `translate3d(−p · (trackWidth − innerWidth) px, 0, 0)` | (estimated) |
| panels | `width: 70vw`, `gap: 2rem`, track `padding-inline: 8vw` | (estimated) |
| progress | bar `transform: scaleX(p)` | (estimated) |
| static (≤1023px or reduced motion) | wrapper `height: auto`; track `overflow-x: auto; scroll-snap-type: x mandatory`; panels `85vw`, `scroll-snap-align: center` | (estimated) |

## Recipe

1. `section.wrapper > div.stage (sticky) > div.track (flex)` + progress bar.
2. On measure: `travel = track.scrollWidth − innerWidth`; `wrapper.style.height = travel + innerHeight + 'px'`; cache the wrapper's top.
3. Per frame: `p = clamp((scrollY − top) / travel)`; translate the track, scale the bar.
4. Static mode: clear the height, stop translating, let the track scroll natively.

## React / Next.js + Tailwind

Full component: `code/HorizontalScrollSection.tsx` (prop `panels?: { title, hue }[]`; media-query static mode). Core:

```ts
const measure = () => {
  travel = track.scrollWidth - innerWidth;
  wrap.style.height = mq.matches ? "" : `${travel + innerHeight}px`;
  top = wrap.getBoundingClientRect().top + scrollY;
};
const frame = () => {
  raf = requestAnimationFrame(frame);
  if (mq.matches) return;
  const p = Math.min(1, Math.max(0, (scrollY - top) / travel));
  track.style.transform = `translate3d(${-p * travel}px,0,0)`;
  bar.style.transform = `scaleX(${p})`;
};
```

## Vanilla HTML/CSS/JS

Full demo: `code/horizontal-scroll-section.html`. Core CSS:

```css
.hs{position:relative}
.hs__stage{position:sticky;top:0;height:100dvh;overflow:hidden;display:flex;align-items:center}
.hs__track{display:flex;gap:2rem;padding:0 8vw;will-change:transform}
.hs__panel{flex:0 0 70vw;height:70vh;border-radius:2rem}
.hs__bar{position:absolute;left:0;bottom:0;height:4px;width:100%;background:#fff;transform-origin:0 50%;transform:scaleX(0)}
@media (max-width:1023px),(prefers-reduced-motion:reduce){
  .hs{height:auto!important}.hs__stage{position:static;height:auto;display:block;padding:4rem 0}
  .hs__track{overflow-x:auto;scroll-snap-type:x mandatory;transform:none!important}.hs__panel{flex-basis:85vw;scroll-snap-align:center}.hs__bar{display:none}
}
```

## Accessibility & reduced motion

- Content is a normal row of panels in DOM order; keyboard users reach it by tabbing through panel links.
- Reduced motion uses the static, natively scrollable row (no hijacked direction).
- Announce the section with a heading; avoid trapping focus inside the pinned area.

## Mobile & performance

- Phones: native horizontal swipe with snap — never pin a horizontal track on touch.
- One transform per frame; measure only on load, resize and font load.

## Variants

- **parallax-panels** — inner images inside panels translate at `.2×` the track speed for depth.
- **gsap** — `gsap.to(track, { x: () => -(track.scrollWidth - innerWidth), ease: "none", scrollTrigger: { trigger: wrap, pin: true, scrub: true, end: () => "+=" + (track.scrollWidth - innerWidth) } })`; deps `[gsap]`.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- horizontal-scroll-section
npm run shoot -- .preview/horizontal-scroll-section.html --out .shots/horizontal-scroll-section --sizes 1440x900,390x844 --scroll 0,900,1800
```

Expect:
- 1440: panels shift left as scroll increases; the progress bar grows.
- 390: a native horizontal row (first panel visible, next one peeking); no page-level horizontal overflow; no console errors.
