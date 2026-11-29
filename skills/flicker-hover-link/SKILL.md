---
name: flicker-hover-link
description: A link that, on hover or focus, flickers like a failing neon or CRT tube — its opacity blinks full, half, full, half, full within a third of a second — while a soft glow and a hairline underline switch on. Use for nav links, footer links and small CTAs on dark, technical or retro-futurist pages.
disable-model-invocation: true
metadata:
  category: interaction
  aliases: [neon-flicker-link, crt-blink-link, glitch-hover-link]
  deps: [none]
  related: [underline-fill-link, text-scramble, grain-overlay]
  sources: ["https://basement.studio (studied 2026-11)"]
  motion-verified: true
  updated: 2026-11-30
---

# flicker-hover-link

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

The link's colour is mixed from its base colour by a custom property `--o` (0–100). A keyframe animation steps `--o` between 100 and 50 — unregistered custom properties animate discretely, so the colour *snaps* rather than fades, which reads as an electric flicker. The animation waits 60ms, runs 300ms, and holds at 100. At the same time a `text-shadow` glow (30px, half-strength colour) and a `::before` underline (`max(.06em, 1px)`) appear.

```text
hover ─ 60ms ─┬ 20% ─ 40% ─ 60% ─ 80% ─ 100% ┬→ hold
--o:   100    │ 100   50   100    50   100    │  100     glow 0 0 30px · underline on
              └──────────── 300ms ───────────┘
```

## When to use / when not

- Use: header/footer nav, inline "contact" links, small labels and toggles on dark UIs with a technical or retro feel.
- Avoid: large blocks of text, primary buttons (too subtle), light themes without glow contrast, users who asked for less motion (see below).

## The numbers

| Property | Value | Source |
|---|---|---|
| duration | `--anim-duration: .3s` | (measured) |
| delay | `--anim-delay: calc(.3s / 5)` = 60ms | (measured) |
| keyframes | `20%, 60%, 100% { --o: 100 }` · `40%, 80% { --o: 50 }`, `linear forwards` | (measured) |
| colour | `color-mix(in srgb, <base> calc(var(--o) * 1%), transparent)` | (measured) |
| glow | `text-shadow: 0 0 30px color-mix(in srgb, <base> calc(var(--o) * .5%), transparent)` | (measured) |
| underline | `::before`, height `round(max(.06em, 1px), 1px)`, `bottom: −height`, opacity `0 → 1` in 60ms linear | (measured) |
| type | weight 600, `line-height: .89`, `height: .89em` inline-flex | (measured) |
| active | `:active { animation: none }` | (measured) |

## Recipe

1. `.flicker { --o: 100; color: color-mix(... var(--o) ...) }` — the base colour comes from a `--c` variable.
2. `:hover, :focus-visible { animation: flicker .3s .06s linear forwards; text-shadow: …; }`.
3. Keyframes animate `--o` (do **not** register it with `@property`, or it will fade smoothly instead of snapping).
4. Underline as `::before` with `opacity` transition 60ms linear.
5. Reduced motion: no animation, keep glow + underline.

## React / Next.js + Tailwind

```tsx
"use client";
import type { CSSProperties, ReactNode } from "react";

const CSS = `
.flk{--o:100;--c:#f5f5f5;position:relative;display:inline-flex;align-items:center;height:.89em;line-height:.89;font-weight:600;text-decoration:none;
  color:color-mix(in srgb,var(--c) calc(var(--o)*1%),transparent)}
.flk::before{content:"";position:absolute;left:0;width:100%;--u:max(.06em,1px);height:round(var(--u),1px);bottom:calc(round(var(--u),1px)*-1);
  background:currentColor;opacity:0;transition:opacity 60ms linear}
.flk:hover,.flk:focus-visible{animation:flk .3s 60ms linear forwards;text-shadow:0 0 30px color-mix(in srgb,var(--c) calc(var(--o)*.5%),transparent);outline:none}
.flk:hover::before,.flk:focus-visible::before{opacity:1}
.flk:active{animation:none}
@keyframes flk{20%,60%,100%{--o:100}40%,80%{--o:50}}
@media (prefers-reduced-motion: reduce){.flk:hover,.flk:focus-visible{animation:none}}`;

export function FlickerLink({ href = "#", children = "Contact us", color }: { href?: string; children?: ReactNode; color?: string }) {
  return <a href={href} className="flk" style={color ? ({ "--c": color } as CSSProperties) : undefined}>{children}</a>;
}

export default function FlickerHoverLink() {
  return (
    <main className="grid min-h-screen place-items-center bg-black font-sans">
      <style>{CSS}</style>
      <nav className="flex flex-wrap items-center justify-center gap-8 text-[15px]">
        <FlickerLink href="#home">Home</FlickerLink>
        <FlickerLink href="#services">Services</FlickerLink>
        <FlickerLink href="#lab">Lab</FlickerLink>
        <FlickerLink href="#contact" color="#ff4d00">Contact us</FlickerLink>
      </nav>
    </main>
  );
}
```

## Vanilla HTML/CSS/JS

```html
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>flicker-hover-link</title>
<style>
  html,body{margin:0;min-height:100%;background:#000;font-family:system-ui,sans-serif}
  body{min-height:100vh;display:grid;place-items:center}
  nav{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:2rem;font-size:15px}
  .flk{--o:100;--c:#f5f5f5;position:relative;display:inline-flex;align-items:center;height:.89em;line-height:.89;font-weight:600;text-decoration:none;
    color:color-mix(in srgb,var(--c) calc(var(--o)*1%),transparent)}
  .flk::before{content:"";position:absolute;left:0;width:100%;--u:max(.06em,1px);height:round(var(--u),1px);bottom:calc(round(var(--u),1px)*-1);
    background:currentColor;opacity:0;transition:opacity 60ms linear}
  .flk:hover,.flk:focus-visible{animation:flk .3s 60ms linear forwards;text-shadow:0 0 30px color-mix(in srgb,var(--c) calc(var(--o)*.5%),transparent);outline:none}
  .flk:hover::before,.flk:focus-visible::before{opacity:1}
  .flk:active{animation:none}
  .accent{--c:#ff4d00}
  @keyframes flk{20%,60%,100%{--o:100}40%,80%{--o:50}}
  @media (prefers-reduced-motion: reduce){.flk:hover,.flk:focus-visible{animation:none}}
</style></head>
<body>
  <nav>
    <a class="flk" href="#home">Home</a>
    <a class="flk" href="#services">Services</a>
    <a class="flk" href="#lab">Lab</a>
    <a class="flk accent" href="#contact">Contact us</a>
  </nav>
</body>
</html>
```

## Accessibility & reduced motion

- `prefers-reduced-motion: reduce`: no flicker; glow and underline still mark hover/focus.
- Flicker is 2 dips in 300ms (~3.3Hz for one burst) and only on user action — below the 3-flashes-per-second photosensitivity threshold for a single burst; do not loop it.
- `:focus-visible` triggers the same state and the underline replaces the outline; keep the underline contrast ≥ 3:1.

## Mobile & performance

- Touch: hover fires on tap — the flicker plays once as tap feedback, which is fine.
- Cost: CSS only. `color-mix()` and `round()` need current browsers; fallback: plain `opacity` keyframes (`.actionable-opacity` variant below).

## Variants

- **opacity** — animate `opacity: calc(var(--o) * .01)` instead of colour, for icons and images (the reference's `actionable-opacity`).
- **no-underline** — drop `::before` for nav items with another active indicator.
- **machine** — orange `#ff4d00` on black plus a `machine-flicker` entrance (`opacity 0 → .55 → 1`) for a "machine mode" theme.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- flicker-hover-link
npm run shoot -- .preview/flicker-hover-link.html --out .shots/flicker-hover-link --sizes 1440x900,390x844 --scroll 0
npm run shoot -- .preview/flicker-hover-link.html --out .shots/flicker-hover-link-hover --sizes 1440x900 --scroll 0 --hover .accent --wait 600
```

Expect:
- Rest: four links in a row, no underline.
- Hover (after the flicker settles): the accent link at full colour with an orange glow and a thin underline.
- No console errors, no horizontal overflow.
