---
name: hex-prism-carousel
description: A concave hexagonal drum carousel in real CSS 3D — the camera sits inside the prism, so faces curve away on both sides — carrying giant coloured stats or slides; drag to spin, arrows step, autoplay rotates it. Use for key-number sections, feature highlights or any 4–6 item showcase that should feel spatial.
disable-model-invocation: true
metadata:
  category: component
  aliases: [concave-prism, 3d-stats-carousel, drum-carousel]
  deps: [none]
  related: [distance-scale-slider, card-stack]
  sources: ["https://leonardo.ai (studied 2026-11)", "frontend-leonardo-ai skill"]
  motion-verified: true
  updated: 2026-11-28
---

# hex-prism-carousel

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

Six faces arranged as a hexagonal prism, but seen from the inside: each face is pushed out by the prism's apothem and turned an extra 180°, and the perspective is shorter than the apothem, so the viewer stands inside the drum. The centred face reads normally; the faces to its left and right curve away into the edges. Rotating the prism by 60° brings the next face to the centre.

```text
            top view (camera inside)
        ╲ face 5 ╱‾‾ face 0 ‾‾╲ face 1 ╱
         ╲      ╱   (centred)  ╲      ╱        apothem = w / (2·tan(π/6)) = .866w
          ╲    ╱       👁        ╲    ╱         perspective (40vw) < apothem (43.3vw)
           face 4 ‾‾ face 3 ‾‾ face 2           face k centred at rotateY(180° − k·60°)
```

## When to use / when not

- Use: 3–6 big numbers or short statements, product feature highlights, "by the numbers" sections.
- Avoid: long text per face, more than 6 items, content that must be read side by side.

## The numbers

| Property | Value | Source |
|---|---|---|
| root | `perspective: 40vw; height: min(62vw, 100vh); overflow: hidden; touch-action: pan-y; cursor: grab` | (measured) |
| prism | `--w: 50vw; transform-style: preserve-3d; transform: rotateY(var(--rot))` | (measured) |
| snap transition | `transform 1.1s cubic-bezier(.16,1,.3,1)`; none while dragging | (measured) |
| face | `rotateY(i·60deg) translateZ(calc(var(--w)·.866)) rotateY(180deg); backface-visibility: hidden` | (measured) |
| centring | start `rot = 180`; face k centred at `180 − k·60`; snap `round((rot − 180)/60)·60 + 180` | (measured) |
| drag | `rot = startRot + dx · (60 / (innerWidth · .35))` | (measured) |
| autoplay | one step (−60°) every 3.5s, paused while dragging | (measured) |
| stat type | number `900 24vw/.8`, `font-stretch: 62%`; label `3.4vw`; one accent per face | (measured) |
| phones | `--w: 80vw; perspective: 55vw` (apothem 69vw > 55vw keeps the camera inside) | (measured) |

## Recipe

1. `.hex` (perspective, pointer handlers) > `.prism` (preserve-3d, `--rot`) > 6 × `.side` (`--i`), plus prev/next buttons outside the prism.
2. Four items on six faces: repeat the first two (mark repeats `aria-hidden`).
3. Pointer down (not on a button): capture, remember x and rot, add `.is-dragging` (no transition), stop autoplay. Move: update rot. Up: remove `.is-dragging`, snap, restart autoplay.
4. Arrows: `rot -= dir · 60`, restart autoplay.
5. Announce the centred face in a live region: `k = mod((180 − rot)/60, 6)`.

## React / Next.js + Tailwind

Full component: `code/HexPrismCarousel.tsx` (scoped CSS, pointer drag, autoplay, live region; prop `stats?: { value, label, color }[]`). The motion core:

```ts
let rot = 180;
const set = (v: number) => prism.style.setProperty("--rot", `${v}deg`);
const snap = () => set(rot = Math.round((rot - 180) / 60) * 60 + 180);
// pointermove while dragging:
rot = startRot + (e.clientX - startX) * (60 / (innerWidth * 0.35)); set(rot);
```

## Vanilla HTML/CSS/JS

Full demo: `code/hex-prism-carousel.html`. The prism CSS:

```css
.hex{position:relative;height:min(62vw,100vh);perspective:40vw;overflow:hidden;display:flex;align-items:center;justify-content:center;touch-action:pan-y;cursor:grab}
.hex__prism{--w:50vw;position:relative;width:var(--w);height:100%;transform-style:preserve-3d;transform:rotateY(var(--rot,180deg));transition:transform 1.1s cubic-bezier(.16,1,.3,1)}
.hex__prism.is-dragging{transition:none}
.hex__side{position:absolute;inset:0;display:grid;place-items:center;backface-visibility:hidden;pointer-events:none;
  transform:rotateY(calc(var(--i)*60deg)) translateZ(calc(var(--w)*.866)) rotateY(180deg)}
@media (max-width:767px){.hex{height:95vw;perspective:55vw}.hex__prism{--w:80vw}}
```

## Accessibility & reduced motion

- The root is `role="region"` with `aria-roledescription="carousel"`; prev/next are labelled `<button>`s; a polite live region announces "40 Countries — 2 of 4".
- Reduced motion: no autoplay and no snap transition (faces jump).
- Pause autoplay on hover and keyboard focus; never require dragging.

## Mobile & performance

- Phones: wider faces (80vw) with a deeper perspective (55vw) so the camera stays inside; arrows move to the bottom edge.
- No `opacity`, `filter`, `overflow` or `mask` inside the preserve-3d chain (it flattens the drum); the root's `overflow: hidden` is outside the chain and safe.
- Stop autoplay when the section is off-screen (IntersectionObserver).

## Variants

- **pentagon / octagon** — any n: face angle `360/n`, apothem `w / (2·tan(π/n))`; keep perspective below the apothem.
- **convex** — drop the extra `rotateY(180deg)` and set perspective above the apothem to look at the drum from outside.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- hex-prism-carousel
npm run shoot -- .preview/hex-prism-carousel.html --out .shots/hex-prism-carousel --sizes 1440x900,390x844 --scroll 0 --click "[data-next]"
```

Expect:
- scroll0: three faces visible — the centred stat reads normally (not mirrored), its neighbours curve away at the edges.
- click: the next stat is centred.
- No console errors, no horizontal overflow at 390.
