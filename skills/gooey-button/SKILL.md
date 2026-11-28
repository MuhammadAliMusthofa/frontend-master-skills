---
name: gooey-button
description: A pill button that fills with a wobbling liquid blob growing from the exact point where the pointer entered and retracting toward where it left, drawn on a small canvas behind the label; presses to 95%. Use for primary and secondary CTAs that should feel tactile and alive.
disable-model-invocation: true
metadata:
  category: interaction
  aliases: [liquid-fill-button, blob-hover-button]
  deps: [none]
  related: [conic-ring-button, magnetic-button]
  sources: ["https://leonardo.ai (studied 2026-11)", "frontend-leonardo-ai skill"]
  motion-verified: true
  updated: 2026-11-28
---

# gooey-button

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

A canvas slightly larger than the button sits under its label. When the pointer enters, a circle starts at the entry point and grows toward the button's diagonal while its outline wobbles with two sine waves, so it reads as liquid; its centre drifts after the pointer. On leave it shrinks toward the exit point. On secondary (outlined) buttons the label flips to black just after the fill arrives.

```text
 enter here ↘                    filled                       leave ↗ retracts there
 ╭──────────────────╮      ╭──────────────────╮      ╭──────────────────╮
 │◖ Get started     │  →   │██ Get started ███│  →   │ Get started    ◗│
 ╰──────────────────╯      ╰──────────────────╯      ╰──────────────────╯
 r += (target − r)·.12   centre += (pointer − centre)·.2   outline r·(1 + .07 sin(3a+6t) + .04 sin(5a−4t))
```

## When to use / when not

- Use: main CTAs, header buttons, any button that deserves a little delight.
- Avoid: dense toolbars, form submit buttons inside long forms (keep those plain), touch-only contexts (no hover — the effect is skipped).

## The numbers

| Property | Value | Source |
|---|---|---|
| canvas | `calc(100% + 2px)` at `top/left: −1px`, `pointer-events: none`, under the label; DPR capped at 2; ResizeObserver | (measured) |
| radius ease | `r += (target − r) · .12` per frame | (measured) |
| centre ease | `x/y += (pointer − x/y) · .2` per frame, `t += 1/60` | (measured) |
| outline | 56 points, `r · (1 + .07·sin(3a + 6t) + .04·sin(5a − 4t))` | (measured) |
| enter / leave | enter: start at the local entry point, `target = hypot(w, h) · 1.05`; leave: `target = 0` toward the exit point | (measured) |
| focus | keyboard focus grows the blob from the centre | (measured) |
| stop | cancel rAF once `|target − r| < .5` | (measured) |
| button | fully round, weight 500, padding `1rem 1.5rem` (lg) / `.5rem 1.25rem` (sm) | (measured) |
| colours | primary: white bg, black text, light-tint blob; secondary: transparent, white text, white blob, label → black | (measured) |
| label | `transition: color .4s cubic-bezier(0,0,.2,1) .15s` | (measured) |
| press | `:active { transform: scale(.95) }` over `.3s` | (measured) |

## Recipe

1. Button (`position: relative; isolation: isolate; overflow: hidden`) > `canvas` + `span` label (z-index 1).
2. Size the canvas from the button rect × DPR; resize with ResizeObserver.
3. Pointer handlers set the target radius and pointer target; `kick()` starts one rAF that draws the wobbly path and stops itself when settled.
4. Add `is-hover` on enter/focus to flip the label colour (secondary).
5. Skip the canvas entirely when `(hover: none)` or reduced motion; fall back to a plain background fade.

## React / Next.js + Tailwind

Full component: `code/GooeyButton.tsx` (`<button>` by default, `href` renders `<a>`; props `variant?: "primary" | "secondary"`, `size?: "lg" | "sm"`, `onClick`, `children`). The draw loop:

```ts
st.t += 1 / 60; st.r += (st.target - st.r) * 0.12; st.x += (st.tx - st.x) * 0.2; st.y += (st.ty - st.y) * 0.2;
ctx.beginPath();
for (let i = 0, n = 56; i <= n; i++) {
  const a = (i / n) * Math.PI * 2, rr = st.r * (1 + 0.07 * Math.sin(a * 3 + st.t * 6) + 0.04 * Math.sin(a * 5 - st.t * 4));
  const px = st.x + Math.cos(a) * rr, py = st.y + Math.sin(a) * rr;
  i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
}
ctx.fill();
st.raf = Math.abs(st.target - st.r) > 0.5 ? requestAnimationFrame(draw) : 0;
```

## Vanilla HTML/CSS/JS

Full demo: `code/gooey-button.html` (`gooey(btn, fill)` attaches the effect to every `[data-gooey]`). Button CSS:

```css
.btn{position:relative;isolation:isolate;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;
  padding:1rem 1.5rem;font-weight:500;transition:transform .3s cubic-bezier(0,0,.2,1)}
.btn:active{transform:scale(.95)}
.btn>canvas{position:absolute;top:-1px;left:-1px;width:calc(100% + 2px);height:calc(100% + 2px);pointer-events:none}
.btn>span{position:relative;z-index:1;transition:color .4s cubic-bezier(0,0,.2,1) .15s}
.btn--secondary.is-hover>span{color:#000}
```

## Accessibility & reduced motion

- Use a real `<button>` (or `<a>` for navigation); the canvas is `aria-hidden`.
- Keyboard focus triggers the fill from the centre and keeps a visible `:focus-visible` outline.
- Reduced motion or `(hover: none)`: no canvas animation — a `.2s` background-colour fade instead; press scale stays.
- Check label contrast in both states (secondary flips white → black on a white blob).

## Mobile & performance

- Touch devices: skip the canvas (no hover); keep `:active` scale for feedback.
- One small canvas per button and a rAF only while animating — near-zero idle cost. For many buttons, attach lazily on first `pointerenter`.

## Variants

- **with-ring** — combine with `conic-ring-button` on the secondary variant (ring above the blob, `z-index: 2`).
- **brand-fill** — fill with the brand colour and flip the label to white.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- gooey-button
npm run shoot -- .preview/gooey-button.html --out .shots/gooey-button --sizes 1440x900,390x844 --scroll 0 --hover "[data-gooey]"
```

Expect:
- scroll0: primary (white) and secondary (outlined) buttons at rest.
- hover: the first button is filled by the tinted blob (the wobbly edge may still be visible near the corners).
- No console errors.
