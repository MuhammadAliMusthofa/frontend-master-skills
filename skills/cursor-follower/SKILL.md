---
name: cursor-follower
description: A custom cursor made of a small dot that tracks the pointer exactly and a larger ring that trails it with easing, changing shape over links (grows and inverts colours) and text (becomes a bar), and shrinking on press. Use for creative portfolios, agency sites and playful product pages on desktop.
disable-model-invocation: true
metadata:
  category: interaction
  aliases: [custom-cursor, cursor-ring, blob-cursor]
  deps: [none]
  related: [magnetic-button]
  sources: ["general knowledge"]
  motion-verified: false
  updated: 2026-11-28
---

# cursor-follower

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

Two fixed elements above everything: an 8px dot placed exactly at the pointer every frame, and a 40px ring that eases toward the pointer so it lags slightly. Hover targets change the ring: over links it grows and inverts what is under it (`mix-blend-mode: difference`), over text it becomes a thin I-beam bar. The native cursor stays visible by default.

```text
      ◯  ← ring 40px, lerp .18 (trails)          [data-cursor="link"] → ring scale 1.6, white, difference blend
       •  ← dot 8px, exact                         [data-cursor="text"] → ring becomes 2 × 28px bar
                                                   mousedown → ring scale .8;  leaving the window → fade out .3s
```

## When to use / when not

- Use: portfolio and agency sites, interactive showcases, playful landing pages — desktop only.
- Avoid: apps, forms, documentation, e-commerce checkouts (it slows precise pointing), and any touch device.

## The numbers

| Property | Value | Source |
|---|---|---|
| dot | 8px, follows exactly (transform every frame) | (estimated) |
| ring | 40px, `1.5px` white border, `lerp .18` per frame | (estimated) |
| link state | ring `scale(1.6)`, white fill, `mix-blend-mode: difference` | (estimated) |
| text state | ring → `2px × 28px` bar | (estimated) |
| press | ring `scale(.8)` | (estimated) |
| leave window | both fade to 0 over `.3s` | (estimated) |
| layer | `position: fixed; pointer-events: none; z-index: 9999` | (estimated) |
| enable when | `(hover: hover) and (pointer: fine)` | (estimated) |

## Recipe

1. Two fixed, `aria-hidden` elements; place them with `transform: translate3d(x, y, 0) translate(-50%, -50%)`.
2. `pointermove` stores the target; a rAF writes the dot at the target and eases the ring toward it.
3. `pointerover` / `pointerout` read the nearest `[data-cursor]` ancestor and set a state class on the ring (`is-link`, `is-text`).
4. `pointerdown` / `pointerup` toggle `is-down`; `pointerleave` on the document fades both out.

## React / Next.js + Tailwind

Full component: `code/CursorFollower.tsx` (prop `hideNative?: boolean`; renders the cursor plus a small demo area with link and text targets). Core loop:

```ts
const frame = () => {
  rx += (px - rx) * 0.18; ry += (py - ry) * 0.18;
  dot.style.transform = `translate3d(${px}px,${py}px,0) translate(-50%,-50%)`;
  ring.style.transform = `translate3d(${rx}px,${ry}px,0) translate(-50%,-50%)`;
  raf = requestAnimationFrame(frame);
};
```

## Vanilla HTML/CSS/JS

Full demo: `code/cursor-follower.html`. Core CSS:

```css
.cursor-dot,.cursor-ring{position:fixed;left:0;top:0;pointer-events:none;z-index:9999;border-radius:50%;opacity:0;transition:opacity .3s}
.cursor-dot{width:8px;height:8px;background:#fff}
.cursor-ring{width:40px;height:40px;border:1.5px solid #fff}
.cursor-ring>i{position:absolute;inset:0;border-radius:inherit;transition:transform .25s,background .25s,border-radius .25s,width .25s,height .25s}
.is-visible{opacity:1}
.cursor-ring.is-link{mix-blend-mode:difference}.cursor-ring.is-link>i{transform:scale(1.6);background:#fff}
.cursor-ring.is-text{width:2px;height:28px;border-radius:1px;border:0;background:#fff}
.cursor-ring.is-down>i{transform:scale(.8)}
```

## Accessibility & reduced motion

- Decorative (`aria-hidden`); never hide the native cursor by default — `hideNative` is opt-in and should only hide it inside a specific area.
- Reduced motion: the ring snaps to the pointer (no trailing) or is not rendered.
- Keyboard users are unaffected; keep normal focus styles.

## Mobile & performance

- Not rendered on touch / coarse pointers.
- One rAF while the pointer is in the window; transforms only. Pause the loop when the pointer leaves the document.

## Variants

- **blob** — replace the ring with a filled blob (`filter: blur(20px)` + brand colour, `mix-blend-mode: screen`) for a soft spotlight cursor.
- **label** — show a short label inside an enlarged ring over `[data-cursor-label="View"]` cards.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- cursor-follower
npm run shoot -- .preview/cursor-follower.html --out .shots/cursor-follower --sizes 1440x900 --scroll 0 --hover "[data-cursor=link]"
```

Expect:
- hover: an enlarged, colour-inverting ring over the link, with the dot at its centre.
- No console errors.
