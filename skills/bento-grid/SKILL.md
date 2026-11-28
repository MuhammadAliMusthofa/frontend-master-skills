---
name: bento-grid
description: A tiled feature grid of rounded boxes in mixed sizes — one large feature tile, wide and tall tiles, small tiles — packed with no holes, collapsing to two columns on tablets and one on phones. Use for feature overviews, product highlights, "what's inside" sections and dashboards' marketing pages.
disable-model-invocation: true
metadata:
  category: layout
  aliases: [bento-box, feature-grid, tile-grid]
  deps: [none]
  related: [spotlight-card, scroll-reveal]
  sources: ["general knowledge"]
  motion-verified: false
  updated: 2026-11-28
---

# bento-grid

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

A 4-column CSS grid with a minimum row height. Tiles declare a size (`feature` 2×2, `wide` 2×1, `tall` 1×2, `small` 1×1) and `grid-auto-flow: dense` back-fills gaps, so the composition stays tight whatever the order. Tiles share a radius, padding, dark surface and hairline border, and lift slightly on hover.

```text
 ┌───────────────┬───────┬───────┐
 │               │ small │       │     columns: repeat(4, 1fr), rows: minmax(11rem, auto)
 │    feature    ├───────┤ tall  │     gap 1rem, dense flow
 │     2 × 2     │ small │ 1 × 2 │
 ├───────┬───────┴───────┼───────┤     ≤1024px → 2 columns · ≤640px → 1 column
 │ small │     wide 2×1  │ small │
 └───────┴───────────────┴───────┘
```

## When to use / when not

- Use: 5–9 features of different importance, product capabilities, "everything included" overviews.
- Avoid: sequential content (order gets shuffled by dense packing), lists of equal items (use a regular grid), more than ~10 tiles.

## The numbers

| Property | Value | Source |
|---|---|---|
| grid | `grid-template-columns: repeat(4, 1fr); grid-auto-rows: minmax(11rem, auto); grid-auto-flow: dense; gap: 1rem` | (estimated) |
| spans | feature `2 / 2`, wide `2 / 1`, tall `1 / 2`, small `1 / 1` (columns / rows) | (estimated) |
| tile | radius `1.5rem`, padding `1.5rem`, `background: #0f0f10`, `border: 1px solid rgb(255 255 255/.08)` | (estimated) |
| hover | border `.2` alpha + `translateY(-2px)` over `.3s` | (estimated) |
| tablet (≤1024px) | 2 columns; feature stays 2×2, wide 2×1 | (estimated) |
| phone (≤640px) | 1 column, every tile `span 1 / span 1`, rows auto | (estimated) |
| entrance | `scroll-reveal` `up`, stagger 60ms | (estimated) |

## Recipe

1. Grid container; each tile gets a size class/attribute mapping to `grid-column: span X; grid-row: span Y`.
2. Put the most important tile first (feature); dense flow handles the rest.
3. Tile content: title + short copy at the bottom, optional visual filling the top.
4. Breakpoints override the spans (tablet keeps 2-wide tiles; phone flattens all to one column).

## React / Next.js + Tailwind

```tsx
"use client";

type Size = "feature" | "wide" | "tall" | "small";
type Tile = { title: string; body: string; size: Size; hue: number };
const DEMO: Tile[] = [
  { title: "One canvas for everything", body: "Images, video and audio in the same workspace.", size: "feature", hue: 260 },
  { title: "Realtime", body: "Edit together, live.", size: "small", hue: 190 },
  { title: "Version history", body: "Every change, restorable.", size: "tall", hue: 330 },
  { title: "API", body: "Automate any step.", size: "small", hue: 40 },
  { title: "Brand kits", body: "Colours, fonts and logos applied everywhere.", size: "wide", hue: 140 },
  { title: "SSO", body: "Enterprise sign-in.", size: "small", hue: 220 },
  { title: "Exports", body: "Any format, any size.", size: "small", hue: 10 },
];
const SPAN: Record<Size, string> = {
  feature: "sm:col-span-2 sm:row-span-2",
  wide: "sm:col-span-2",
  tall: "lg:row-span-2",
  small: "",
};

export default function BentoGrid({ tiles = DEMO }: { tiles?: Tile[] }) {
  return (
    <section className="bg-black px-[4vw] py-24 text-white">
      <div className="mx-auto grid max-w-6xl grid-flow-dense auto-rows-[minmax(11rem,auto)] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map(t => (
          <article key={t.title}
            className={`group relative flex flex-col justify-end overflow-hidden rounded-3xl border border-white/8 bg-[#0f0f10] p-6 transition duration-300 hover:-translate-y-0.5 hover:border-white/20 ${SPAN[t.size]}`}>
            <div aria-hidden="true" className="absolute inset-0 opacity-60"
              style={{ background: `radial-gradient(circle at 80% 0%, hsl(${t.hue} 80% 50% / .45), transparent 60%)` }} />
            <h3 className="relative text-xl font-bold">{t.title}</h3>
            <p className="relative mt-1 text-sm text-white/60">{t.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
```

Tablet spans use `sm:` (2 columns, so `tall` only spans rows from `lg:`); phones get one column with no spans.

## Vanilla HTML/CSS/JS

Full demo: `code/bento-grid.html`. Core CSS:

```css
.bento{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:minmax(11rem,auto);grid-auto-flow:dense;gap:1rem}
.tile{position:relative;display:flex;flex-direction:column;justify-content:flex-end;padding:1.5rem;border-radius:1.5rem;background:#0f0f10;border:1px solid rgb(255 255 255/.08);overflow:hidden;transition:transform .3s,border-color .3s}
.tile:hover{transform:translateY(-2px);border-color:rgb(255 255 255/.2)}
.tile--feature{grid-column:span 2;grid-row:span 2}.tile--wide{grid-column:span 2}.tile--tall{grid-row:span 2}
@media (max-width:1024px){.bento{grid-template-columns:repeat(2,1fr)}.tile--tall{grid-row:span 1}}
@media (max-width:640px){.bento{grid-template-columns:1fr}.tile{grid-column:span 1!important;grid-row:span 1!important}}
```

## Accessibility & reduced motion

- Tiles are `<article>`s with headings; visual reordering by dense flow can differ from DOM order — keep the DOM order meaningful (most important first).
- Hover lift is subtle; under reduced motion drop the transform and keep the border change.
- If a whole tile is a link, wrap it in one `<a>` with a clear accessible name.

## Mobile & performance

- One column on phones; give tiles `min-height` rather than fixed heights so text never clips.
- Pure CSS layout; any visuals inside should be lazy-loaded.

## Variants

- **with-spotlight** — combine with `spotlight-card` (one pointer listener on the grid lights tile borders).
- **asymmetric-6** — a 6-column grid with feature `4×2` for wider screens.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- bento-grid
npm run shoot -- .preview/bento-grid.html --out .shots/bento-grid --sizes 1440x900,820x1180,390x844 --scroll 0
```

Expect:
- 1440: four columns, a 2×2 feature tile, no holes in the grid.
- 820: two columns.
- 390: a single column; no horizontal overflow; no console errors.
