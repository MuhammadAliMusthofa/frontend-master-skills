---
name: spotlight-card
description: A grid of dark cards lit by a soft radial spotlight that follows the cursor, with the light also catching the 1px borders of neighbouring cards so the whole grid glows around the pointer. Use for feature grids, pricing tiers, integration lists and bento layouts on dark UIs.
disable-model-invocation: true
metadata:
  category: interaction
  aliases: [glow-card, mouse-spotlight, border-glow-card]
  deps: [none]
  related: [tilt-card]
  sources: ["general knowledge"]
  motion-verified: false
  updated: 2026-11-28
---

# spotlight-card

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

One `pointermove` listener on the grid writes the pointer position, relative to each card, into that card's `--x` / `--y`. Each card paints a faint radial fill at that point, and a masked 1px border layer paints a brighter version of the same gradient — so cards near the pointer get lit edges even if the pointer is not over them.

```text
 ┌────────┐ ┌────────┐ ┌────────┐
 │        │ │  ◉     │ │        │   fill:   radial 400px at (--x,--y), white .10 → 0 at 40%
 │       ░┤ ├░░░░    │ ├░       │   border: same gradient at .45 on a 1px masked ring
 └────────┘ └────────┘ └────────┘   glow fades in .4s while the pointer is over the grid
```

## When to use / when not

- Use: feature or integration grids, pricing cards, bento tiles, dashboards' marketing pages.
- Avoid: light themes without re-tuning (use a dark tint instead of white), single isolated cards (use `tilt-card`), touch devices (static).

## The numbers

| Property | Value | Source |
|---|---|---|
| fill | `radial-gradient(400px circle at var(--x) var(--y), rgb(255 255 255/.10), transparent 40%)` | (estimated) |
| border light | same gradient at `.45` alpha on a 1px masked `::before` ring | (estimated) |
| card | `background: #0b0b0b; border: 1px solid rgb(255 255 255/.08); border-radius: 1rem` | (estimated) |
| fade | glow layers `opacity 0 → 1` over `.4s` while the grid is hovered | (estimated) |
| listener | one `pointermove` on the grid sets `--x/--y` (px) on every card | (estimated) |

## Recipe

1. Grid container > cards. Each card has a `::before` (border ring, masked to 1px) and an `::after` (fill), both using `--x/--y`.
2. `pointermove` on the grid: for every card, `--x = clientX − rect.left`, `--y = clientY − rect.top`.
3. Toggle a class on the grid on enter/leave to fade the glow in and out.

## React / Next.js + Tailwind

Full component: `code/SpotlightCard.tsx` (renders a 3×2 grid; prop `items?: { title, body }[]`). The listener:

```ts
const move = (e: PointerEvent) => {
  for (const card of grid.current!.children as HTMLCollectionOf<HTMLElement>) {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--x", `${e.clientX - r.left}px`);
    card.style.setProperty("--y", `${e.clientY - r.top}px`);
  }
};
```

## Vanilla HTML/CSS/JS

Full demo: `code/spotlight-card.html`. Core CSS:

```css
.spot{position:relative;border-radius:1rem;background:#0b0b0b;border:1px solid rgb(255 255 255/.08);padding:2rem}
.spot::before,.spot::after{content:"";position:absolute;inset:-1px;border-radius:inherit;opacity:0;transition:opacity .4s;pointer-events:none}
.spot::before{padding:1px;background:radial-gradient(400px circle at var(--x) var(--y),rgb(255 255 255/.45),transparent 40%);
  -webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#fff 0 0) content-box exclude,linear-gradient(#fff 0 0)}
.spot::after{background:radial-gradient(400px circle at var(--x) var(--y),rgb(255 255 255/.10),transparent 40%)}
.grid.is-lit .spot::before,.grid.is-lit .spot::after{opacity:1}
```

## Accessibility & reduced motion

- Purely visual; keep card text contrast high without the glow.
- Reduced motion: keep the effect (it follows the pointer, it does not animate on its own) or drop the fade transition.
- Add a `:focus-within` state (static glow at the centre) so keyboard users get the same emphasis.

## Mobile & performance

- On touch, no glow (no hover); cards remain plain.
- One listener; per move it reads N rects and writes 2 custom properties per card — fine for ≤ 30 cards. For big grids, rAF-throttle the handler.

## Variants

- **accent** — tint the gradients with the brand colour (`rgb(110 96 238/.5)` for the border).
- **inside-only** — drop the border ring for a softer look.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- spotlight-card
npm run shoot -- .preview/spotlight-card.html --out .shots/spotlight-card --sizes 1440x900,390x844 --scroll 0 --hover "[data-spotlight] > :nth-child(2)"
```

Expect:
- scroll0: a grid of dark cards with faint borders.
- hover: a soft glow centred on card 2, and brighter border light on card 2 and the edges of its neighbours.
- No console errors, no horizontal overflow.
