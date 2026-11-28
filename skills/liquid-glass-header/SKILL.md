---
name: liquid-glass-header
description: A fixed header that is transparent at the top of the page and turns into a liquid-glass bar after 40px of scroll — blurred, slightly refracting with a chromatic edge via an SVG displacement filter in Chromium, plain blur elsewhere — with a hamburger sheet on phones. Use for site headers on dark, image- or video-heavy pages.
disable-model-invocation: true
metadata:
  category: navigation
  aliases: [glass-header, frosted-nav, refracting-header]
  deps: [none]
  related: [gooey-button, conic-ring-button]
  sources: ["https://leonardo.ai (studied 2026-11)", "frontend-leonardo-ai skill"]
  motion-verified: true
  updated: 2026-11-28
---

# liquid-glass-header

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

The header floats over the page. A separate glass layer sits behind its content with opacity 0; once the page scrolls past 40px it fades to 1. In Chromium the layer's `backdrop-filter` chains an SVG filter: a generated displacement map (red horizontal + blue vertical gradients) bends what is behind the bar, three times with slightly different strengths for the R, G and B channels, which are then screened back together — a refracting edge with a faint rainbow split. Safari and Firefox ignore `url()` in `backdrop-filter`, so they get a plain 12px blur.

```text
 scrollY ≤ 40:   LOGO        Create  Industry  Business  Learn  Pricing      (Tutorial) [Log in]   transparent
 scrollY > 40:  ┌──────────────────────────────────────────────────────────────────────────────┐
                │ LOGO  …nav…                                         (Tutorial) [Log in]      │ ← glass: rgb(0 0 0/.1)
                └──────────────────────────────────────────────────────────────────────────────┘   + url(#glass) blur(12px)
 feImage(map) → feDisplacementMap −60 (R) / −48 (G) / −36 (B) → feBlend screen ×2
```

## When to use / when not

- Use: dark landing pages with imagery/video scrolling under the header, product sites wanting a premium feel.
- Avoid: light, text-heavy pages (refraction makes text behind it noisy — use a solid header), apps with dense headers.

## The numbers

| Property | Value | Source |
|---|---|---|
| glass layer | behind content, `rgb(0 0 0/.1)`, opacity via `--glass` 0 → 1 after 40px, `transition: opacity .5s` | (measured) |
| backdrop | Chromium `url(#glass) blur(12px)`; others `blur(12px)` | (measured) |
| map | black rect + red horizontal gradient (transparent → red, rx = radius) + blue vertical gradient (difference blend, 12%–88%) + inset grey `hsl(0 0% 50%/.75)` blurred 6px | (measured) |
| displacement | `feDisplacementMap` scale −60 (keep R), −48 (keep G), −36 (keep B), `feBlend screen` ×2 | (measured) |
| rebuild | regenerate the map whenever the bar resizes (ResizeObserver) | (measured) |
| padding | `.5rem .75rem` → `1.5rem 2rem` from 1280px | (measured) |
| nav | ~14px, weight 500, centred; small chevrons rotate on open | (measured) |
| phones | logo + one button + hamburger; menu opens a full-screen sheet | (measured) |

## Recipe

1. `header` (fixed, flex: logo · nav · actions) with a `div.glass` child (`position:absolute; inset:0; z-index:-1`).
2. On scroll (or in the page's rAF loop) set `--glass` to 1 when `scrollY > 40`, else 0.
3. In Chromium build the SVG filter once into a hidden `<svg>` and set `backdrop-filter: url(#id) blur(12px)` on the glass layer; rebuild the map on resize.
4. Below 1024px hide the nav, show a hamburger with `aria-expanded`; the sheet is a fixed full-screen panel with the links.

## React / Next.js + Tailwind

Full component: `code/LiquidGlassHeader.tsx` (filter builder in `useEffect` with cleanup, scroll listener, mobile sheet; props `links?: string[]`, `logo?: string`; renders demo content below so the glass is visible). The filter builder:

```ts
const map = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><defs>
  <linearGradient id="r" x1="100%" y1="0%" x2="0%" y2="0%"><stop offset="0%" stop-color="#0000"/><stop offset="100%" stop-color="red"/></linearGradient>
  <linearGradient id="b" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#0000"/><stop offset="12%" stop-color="#0000"/><stop offset="88%" stop-color="blue"/><stop offset="100%" stop-color="blue"/></linearGradient></defs>
  <rect width="${w}" height="${h}" fill="black"/><rect width="${w}" height="${h}" rx="${radius}" fill="url(#r)"/>
  <rect width="${w}" height="${h}" rx="${radius}" fill="url(#b)" style="mix-blend-mode:difference"/>
  <rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="${radius}" fill="hsl(0 0% 50% / .75)" style="filter:blur(6px)"/></svg>`;
const chan = (scale: number, m: string, name: string) =>
  `<feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G" result="d${name}"/>` +
  `<feColorMatrix in="d${name}" type="matrix" values="${m}" result="${name}"/>`;
```

## Vanilla HTML/CSS/JS

Full demo: `code/liquid-glass-header.html` (`liquidGlass(el, { radius, blur })`). Header CSS:

```css
.site-header{position:fixed;inset:0 0 auto;z-index:50;display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:.5rem .75rem}
.site-header__glass{position:absolute;inset:0;z-index:-1;background:rgb(0 0 0/.1);backdrop-filter:blur(12px);opacity:var(--glass,0);transition:opacity .5s}
@media (min-width:1280px){.site-header{padding:1.5rem 2rem}}
```

## Accessibility & reduced motion

- `<header>` with a labelled `<nav>`; the hamburger is a `<button>` with `aria-expanded` and `aria-controls`; the sheet traps focus while open and closes on Escape.
- The glass layer is decorative (`aria-hidden`); keep text contrast on the transparent state (add a subtle top gradient behind the header if the hero is bright).
- Reduced motion: no opacity transition (switch instantly); the filter itself is static and fine.

## Mobile & performance

- Below 1024px: logo, primary button, hamburger; full-screen sheet for links.
- The SVG filter is GPU work on every frame where content moves behind the bar; it is fine for a ~70px bar, but do not use it on large panels. Rebuild the map only on resize.
- Chromium only; feature-detect (`window.chrome`, not Firefox) and fall back to plain blur.

## Variants

- **pill** — inset the bar (`margin: .75rem; border-radius: 999px`) and pass the same radius to the map so the refraction follows the rounded edge.
- **hide-on-scroll** — translate the header up when scrolling down, back when scrolling up (`transform: translateY(-100%)`, `.3s`).

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- liquid-glass-header
npm run shoot -- .preview/liquid-glass-header.html --out .shots/liquid-glass-header --sizes 1440x900,390x844 --scroll 0,200
```

Expect:
- scroll0: the header is transparent over the content.
- scroll200: a glass bar with blurred (and in Chromium slightly refracted) colourful content behind it.
- 390: logo, one button and a hamburger; no horizontal overflow.
