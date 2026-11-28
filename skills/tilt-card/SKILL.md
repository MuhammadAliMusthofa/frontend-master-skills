---
name: tilt-card
description: A card that tilts in 3D toward the cursor, with a moving glare highlight and an inner layer that floats above the surface, easing back flat when the cursor leaves. Use for product cards, feature tiles, pricing cards and collectible-style showcases.
disable-model-invocation: true
metadata:
  category: interaction
  aliases: [3d-tilt, parallax-tilt-card, hover-tilt]
  deps: [none]
  related: [spotlight-card, card-stack]
  sources: ["general knowledge"]
  motion-verified: false
  updated: 2026-11-28
---

# tilt-card

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

The pointer position inside the card maps to rotation on two axes: pointer near the top-left corner tips that corner away from you. A radial glare follows the pointer, and the card's content layer sits `40px` toward the viewer so it parallaxes against the surface. Everything eases; leaving the card resets it smoothly.

```text
 pointer → nx, ny ∈ [−1, 1]            rotateX = −ny · 12deg
   ╭──────────────╮  ← tipped            rotateY =  nx · 12deg
  ╱  ✦ glare       ╲                    scale 1.03 while hovered, follow lerp .1
 │   content        │ translateZ(40px)   glare: radial-gradient at pointer, white .22 → 0 at 60%
  ╲                ╱                    reset .6s cubic-bezier(.16,1,.3,1)
   ╰──────────────╯
```

## When to use / when not

- Use: a row of 2–4 showcase cards, a featured product, a membership/pass card.
- Avoid: cards full of small text (tilting hurts readability), long grids (motion overload), touch devices (static).

## The numbers

| Property | Value | Source |
|---|---|---|
| perspective | `900px` on the wrapper | (estimated) |
| max tilt | 12deg on each axis | (estimated) |
| hover scale | `1.03` | (estimated) |
| follow | `lerp .1` per frame | (estimated) |
| depth layer | content `translateZ(40px)` inside `transform-style: preserve-3d` | (estimated) |
| glare | `radial-gradient(circle at var(--gx) var(--gy), rgb(255 255 255/.22), transparent 60%)`, `mix-blend-mode: overlay` | (estimated) |
| shadow | `0 calc(20px + ny·10px) 40px rgb(0 0 0/.4)` | (estimated) |
| reset | `.6s cubic-bezier(.16,1,.3,1)` | (estimated) |

## Recipe

1. Wrapper (perspective, receives pointer events) > card (`preserve-3d`, transform, radius) > [face background, glare layer, content with `translateZ(40px)`].
2. On `pointermove` over the wrapper compute `nx, ny` from the pointer's position in the card; set targets.
3. A rAF eases current → target and writes `rotateX/rotateY/scale`, the glare position and the shadow; stop when settled.
4. On `pointerleave` set targets to 0 and let it ease (or switch to the reset transition).

**Gotcha:** like any 3D chain, `overflow: hidden`, `opacity < 1` or `filter` on the card flattens the depth layer. Clip the radius on the face background layer, not the card.

## React / Next.js + Tailwind

Full component: `code/TiltCard.tsx` (props `title?`, `hue?`; demo includes a `data-tilt-demo-corner` probe in the top-left). Per frame:

```ts
rx += (tx - rx) * 0.1; ry += (ty - ry) * 0.1; s += (ts - s) * 0.1;
card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`;
card.style.setProperty("--gx", `${gx}%`); card.style.setProperty("--gy", `${gy}%`);
// targets on pointermove: tx = -ny * 12, ty = nx * 12, ts = 1.03; on leave: 0, 0, 1
```

## Vanilla HTML/CSS/JS

Full demo: `code/tilt-card.html` (`tilt(wrapper)` for every `[data-tilt]`). Core CSS:

```css
.tilt{perspective:900px;display:inline-block}
.tilt__card{position:relative;width:min(20rem,80vw);aspect-ratio:3/4;transform-style:preserve-3d;box-shadow:0 20px 40px rgb(0 0 0/.4);border-radius:1.25rem}
.tilt__face{position:absolute;inset:0;border-radius:inherit;overflow:hidden}
.tilt__glare{position:absolute;inset:0;border-radius:inherit;background:radial-gradient(circle at var(--gx,50%) var(--gy,50%),rgb(255 255 255/.22),transparent 60%);mix-blend-mode:overlay;pointer-events:none}
.tilt__content{position:absolute;inset:auto 1.5rem 1.5rem;transform:translateZ(40px)}
```

## Accessibility & reduced motion

- Decorative motion only; content stays readable at every angle within 12°.
- Reduced motion, touch and coarse pointers: no tilt, no glare movement (a static subtle glare is fine).
- If the card is a link, keep the whole card focusable with a visible focus ring.

## Mobile & performance

- Static on touch devices.
- Transform-only updates in a rAF that stops when settled; one listener per card wrapper.

## Variants

- **gyro** — on phones, map `DeviceOrientationEvent` beta/gamma to the same tilt (requires a permission prompt on iOS).
- **holo** — add a rainbow `conic-gradient` layer with `mix-blend-mode: color-dodge` that shifts with the glare for a holographic card.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- tilt-card
npm run shoot -- .preview/tilt-card.html --out .shots/tilt-card --sizes 1440x900,390x844 --scroll 0 --hover "[data-tilt-demo-corner]"
```

Expect:
- scroll0: a flat card with its title.
- hover (pointer at the top-left corner probe): the card is tilted with the top-left tipped away and the glare toward that corner.
- No console errors.
