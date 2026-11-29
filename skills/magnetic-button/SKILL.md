---
name: magnetic-button
description: A button that is pulled toward the cursor when the cursor comes near — the button drifts a little, its label a little further — and springs back with a slight overshoot when the cursor leaves. Use for hero CTAs, social icons and any call to action that should feel playful and physical.
disable-model-invocation: true
metadata:
  category: interaction
  aliases: [magnet-button, cursor-pull-button, magnetic-hover]
  deps: [none]
  related: [gooey-button, cursor-follower]
  sources: ["general knowledge", "https://dennissnellenberg.com (studied 2026-11)"]
  motion-verified: false
  updated: 2026-11-30
---

# magnetic-button

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

Inside an activation zone slightly larger than the button, the button translates toward the pointer by a fraction of the offset and the label moves an extra fraction on top, giving a layered, magnetic feel. Movement eases each frame; on leave the button springs home with a small overshoot.

```text
        ·  ← pointer (inside the zone: rect + 40px)
       ↗
  ╭─────────────╮        button  translate = offset · .35   (clamped to 24px)
  │  Let's talk │ ──►    label   translate = offset · .15 extra
  ╰─────────────╯        follow  lerp .15 / frame;  leave → .7s cubic-bezier(.22,1.4,.36,1)
```

## When to use / when not

- Use: one or two hero CTAs, round icon buttons, footer social links.
- Avoid: dense button groups (neighbours fight), form controls, touch devices (skipped automatically).

## The numbers

| Property | Value | Source |
|---|---|---|
| activation zone | button rect expanded by 40px on every side | (estimated) |
| button pull | `offset · .35`, clamped to ±24px | (estimated) |
| label pull | extra `offset · .15` on the label | (estimated) |
| follow | `lerp .15` per frame toward the target | (estimated) |
| release | `transition: transform .7s cubic-bezier(.22,1.4,.36,1)` (overshoot) | (estimated) |
| enable when | `(hover: hover) and (pointer: fine)` and no reduced motion | (estimated) |

## Recipe

1. Wrapper (`display: inline-block`) > `button` > `span` label.
2. One `pointermove` listener on `window`: if the pointer is inside the expanded rect, set the target offset; otherwise target 0.
3. A rAF loop eases current → target and writes `translate` to the button and the label; stop the loop when both settle at 0.
4. When the pointer leaves the zone, switch to the CSS spring transition for the return.

## React / Next.js + Tailwind

Full component: `code/MagneticButton.tsx` (props `children?`, `strength?: number` (default .35), `onClick?`; includes an invisible `data-magnet-probe` element in the demo for screenshots). Per frame:

```ts
const r = btn.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
const inside = px > r.left - 40 && px < r.right + 40 && py > r.top - 40 && py < r.bottom + 40;
const tx = inside ? Math.max(-24, Math.min(24, (px - cx) * strength)) : 0;
const ty = inside ? Math.max(-24, Math.min(24, (py - cy) * strength)) : 0;
x += (tx - x) * 0.15; y += (ty - y) * 0.15;
btn.style.translate = `${x}px ${y}px`;
label.style.translate = `${x * 0.43}px ${y * 0.43}px`;   // .15 / .35 of the button's travel on top
```

## Vanilla HTML/CSS/JS

Full demo: `code/magnetic-button.html` (`magnetic(el, strength)` for every `[data-magnetic]`). Core CSS:

```css
.magnetic{display:inline-flex;border:0;border-radius:999px;padding:1.1rem 1.8rem;background:#fff;color:#000;font-weight:600;cursor:pointer}
.magnetic.is-home{transition:translate .7s cubic-bezier(.22,1.4,.36,1)}
.magnetic.is-home>span{transition:translate .7s cubic-bezier(.22,1.4,.36,1)}
.magnetic>span{display:inline-block}
```

## Accessibility & reduced motion

- It is a normal `<button>`/`<a>`; the motion never moves it far enough to change what is under the pointer (clamped to 24px).
- Reduced motion, touch and coarse pointers: no pull at all.
- Keep the focus ring on the button itself (it travels with it).

## Mobile & performance

- Disabled on touch (`(hover: none)` / `(pointer: coarse)`).
- One shared `pointermove` listener; the rAF runs only while the button is displaced.

## Variants

- **icon** — a 3.5rem round icon button with `strength .5` for a stronger pull.
- **with-gooey** — combine with `gooey-button` (pull on the wrapper, blob inside).
- **circle-fill** — round or pill magnetic buttons with `overflow: hidden` and an oval fill (`width 150%; height 200%; top −50%; left −25%; border-radius 50%`) resting at `translateY(−76%)`. Enter: `startAt y 76%` → `0%`, `.6s` power2.inOut (≈ `cubic-bezier(.45,0,.55,1)`), label colour → white in `.3s` power3.in. Leave: fill → `−76%` (exits upward) `.6s`, label back after `.3s` delay. Pull `strength 100` (offset ÷ width × 100 px), release `1.5s` elastic.out on both button and label; disabled ≤ 540px. *(measured)*

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- magnetic-button
npm run shoot -- .preview/magnetic-button.html --out .shots/magnetic-button --sizes 1440x900,390x844 --scroll 0 --hover "[data-magnet-probe]"
```

Expect:
- scroll0: the button sits centred at rest.
- hover (pointer on the probe near the button's top-left, inside the zone): the button is displaced up and to the left toward it.
- No console errors.
