---
name: style-leonardo
description: Build cinematic, dark, scroll-driven pages in the Leonardo.ai homepage look — 3D typographic tunnel hero, images flying through depth, concave stats prism, sticky scroll storytelling, gooey and light-ring buttons, liquid-glass header, heavy wide uppercase type with one neon accent at a time. Use when the user asks for a page "like Leonardo.ai", "Leonardo style", "gaya Leonardo", "seperti leonardo.ai", or an AI / generative / creative-tool landing page with bold black-and-neon scroll animation.
metadata:
  uses: [smooth-scroll, scroll-scrub-stage, scroll-reveal, typographic-tunnel, depth-warp-gallery, scale-in-media, focus-scale-rows, hex-prism-carousel, pill-tabs, masonry-prompt-cards, distance-scale-slider, tombstone-card, gooey-button, conic-ring-button, liquid-glass-header, typewriter-pill, fit-text, velocity-marquee]
  sources: ["https://leonardo.ai (studied 2026-11)"]
  updated: 2026-11-28
---

# style-leonardo

A whole-page look composed from frontend-master entries. Each section below names the entry that builds it — read `../<entry>/SKILL.md` (or call `/frontend-master:<entry>`) for its code and numbers. `assets/starter.html` is one integrated single-file page with every piece wired together; use it as the reference when combining sections. Build *original* pages that share the feel: never reuse Leonardo's name, logo, artwork, copy or proprietary fonts.

## Design DNA

1. **Pure black canvas, white text, one loud accent per moment.** Purple `#6e60ee` anchors the brand; neon green, yellow, hot pink and cyan appear one at a time as flat fields or giant type — never blended into gradients together.
2. **Type is the hero.** Ultra-heavy, very wide, uppercase display type with leading ~.8–.9, set huge (up to ~13rem). Body copy is a calm medium-weight sans. Two families only.
3. **Scroll is the timeline.** The first ~2.5 screens are one sticky stage scrubbed by scroll: a word tunnel flies into the camera, then images fly outward through 3D space. Nothing autoplays that the user did not scroll to.
4. **Real 3D, not fake parallax.** CSS `perspective` + `translate3d`/`rotateY`: tunnels, prisms, depth fly-throughs — sometimes with the camera *inside* the object (the concave stats prism).
5. **Tactile micro-interactions.** Buttons fill with a wobbling liquid blob from where the cursor entered; outlined buttons carry a conic light ring that faces the cursor; everything presses to `scale(.95)`.
6. **Fluid everything.** The root font size follows viewport width, so the layout scales like a poster; type tokens are `clamp()`ed.
7. **Rounded media, generous radius.** Media cards 1–2rem; pills fully round; case-study cards are tombstones (small top radius, huge bottom radius).

## Tokens

Full tables (all colours, type scale with line-heights, spacing, breakpoints, motion) are in `references/tokens.md`. The essentials:

| Group | Values |
|---|---|
| colour | bg `#000`, text `#fff`, body `#ededed`, muted `#999`; accents purple `#6e60ee`, green `#03e65b`, yellow `#ffc533`, hot pink `#ff3386`, cyan `#33d0ff`; glass `rgb(0 0 0/.1–.25)` + blur, borders `rgb(255 255 255/.1)` |
| fonts | display **Archivo** variable (`wdth 62..125`, weight 900, uppercase, `font-stretch: 125%`, condensed walls/numbers at `62%`); body **DM Sans** 500 |
| fluid root | `html{font-size:clamp(8px,5.626vw,25px)}` · `≥640px: 2.42vw` · `≥1160px: .9375vw` |
| type | `--text-14 clamp(8px,.77rem,22px)` · `--text-22 clamp(12px,1.2222rem,36px)` · `--text-46 clamp(24px,2.55rem,65px)` · `--text-90 clamp(32px,5rem,150px)` · `--text-130 clamp(50px,7.2222rem,240px)` |
| type steps | the fluid root makes rem *larger* on phones, so step roles down explicitly: section headlines `22 → 48 (≥640) → 130 (≥1160)`; feature headings `22 → 28 → 46`; body `12 → 14 → 22`; below 640px every button drops to `padding: .7rem 1.1rem` with a `--text-14` label, and the header logo/nav use fixed px. Skipping this is the usual cause of horizontal overflow on phones. |
| radius | media `1–2rem`, scatter images `.5rem`, pills `999px`, tombstone `1.5rem 1.5rem 20rem 20rem` |
| breakpoints | sm 640 · md 768 · lg 1024 (3D hero on) · xl 1160 · 2xl 1280 |
| easing | `--ease-out cubic-bezier(0,0,.2,1)` · `--ease-in-out cubic-bezier(.4,0,.2,1)` · `--ease-expo cubic-bezier(.16,1,.3,1)` |

```html
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=DM+Sans:opsz,wght@9..40,400..700&display=swap" rel="stylesheet">
```

Tailwind v4: copy the `@theme` block from `references/tokens.md`.

## Page recipe

A full page in this style runs top to bottom like this (smaller asks take only the sections they need):

| # | Section | Entries | Notes |
|---|---|---|---|
| 1 | Header | `liquid-glass-header` + `gooey-button` (primary "Log in") + `conic-ring-button` (secondary "Tutorial") | transparent → glass after 40px |
| 2 | Hero | `scroll-scrub-stage` (300dvh, `margin-bottom:-35vh`) + `typographic-tunnel` (p 0 → .333) + `depth-warp-gallery` (p .18 → 1) | headline + two CTAs in the centre; one stage, one progress value |
| 3 | Showreel | `scale-in-media` | arrows on the edges, "Unmute"/"Pause" chip |
| 4 | Stats | `hex-prism-carousel` | four stats on six faces, giant coloured numbers |
| 5 | Feature rows ×2–4 | `focus-scale-rows` (skewed-banner variant) + `typewriter-pill` over each media | a different accent per row |
| 6 | "Built for makers" | huge `--text-130` headline + `pill-tabs` + `masonry-prompt-cards` | tabs swap the masonry feed |
| 7 | Stories | `distance-scale-slider` | names in the display face, rotating accents |
| 8 | Case studies | `tombstone-card` + `scroll-reveal` (`right`) | headline with `<strong>` in green |
| 9 | Logos | `velocity-marquee` | faded edges, surges on scroll |
| 10 | Footer | `fit-text` wordmark in purple | four link columns above it |
| — | Everywhere | `smooth-scroll` (Lenis once), `scroll-reveal` (`up` for text, `scale` for buttons/cards, `right` for rows) | |

## Integration rules

- **One engine.** Create Lenis once (`smooth-scroll`) and run a single `requestAnimationFrame` loop that calls every section's updater with `scrollY` (and Lenis velocity for the marquee). Each entry's demo has its own loop — merge them when composing a page.
- **Cached layout.** Measure pinned sections on load, resize and `document.fonts.ready`; per frame read only `scrollY` (see `scroll-scrub-stage`).
- **Static mode.** `matchMedia('(max-width: 1023px), (prefers-reduced-motion: reduce)')` toggles `html.is-static`: the tunnel becomes a stacked wordmark, the warp becomes a 3-column grid, stages unpin, autoplay stops. Every scrubbed updater returns early in static mode.
- **React / Next.js.** Mount Lenis in a client layout component; let sections subscribe to the shared loop (a `useFrame` hook) and write styles to refs, never React state per frame.
- **Weight.** Lazy-load everything below the hero, `content-visibility: auto` on long sections, pause videos/typewriters/marquees off-screen.

## Gotchas

- **Opacity flattens 3D.** `opacity < 1`, `filter`, `mask`, `will-change: opacity` or `overflow: hidden` inside a `preserve-3d` chain flattens it and 90°-rotated planes vanish. Perspective and the animated opacity go on the outer wrapper; masks on leaf planes are fine.
- **Concave prism maths.** Apothem `w / (2·tan(π/n))` (≈ .866w for 6); perspective smaller than the apothem and each face turned an extra 180° puts the camera inside. Face k is centred at `rotateY(180° − k·60°)`.
- **Never read layout in the loop** for off-screen sections; cache it.
- **Lenis + sticky works natively** (Lenis scrolls the real window). Add the Lenis CSS; disable Lenis under reduced motion.
- **Liquid glass is Chromium-only.** Keep plain `blur(12px)` as the fallback; regenerate the displacement map when the bar resizes.
- **Fluid root changes every rem.** Phones get a large root (~5.6vw), so step type roles down on small screens instead of relying on rem alone.
- **Heavy media.** Lazy-load below the hero; pause off-screen video and timers.

Verify a composed page by scrolling it at 1440×900 and 390×844 (positions 0, 300, 600, 1100, 1800, 2600, 3600) and check:
- y=0 tunnel walls frame the headline; ~1/6 of the hero walls twist and fade; ~2/3 images stream outward.
- Showreel grows; the prism shows three curved faces with a readable centre.
- The centred feature row is full size, neighbours smaller and dimmer; prompt pills type.
- The tab indicator sits under the active tab; masonry has no gaps; the footer wordmark spans the width.
- 390px: no horizontal overflow, header fits, hero static (wordmark → headline → image grid).
- Console clean; reduced motion → no scrubbed 3D, no autoplay.
