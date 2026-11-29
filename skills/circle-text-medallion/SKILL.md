---
name: circle-text-medallion
description: Large dark circular medallions in a row — each with its title set along the top arc in serif italic, an outer ring of tiny text slowly rotating, a line-drawn symbol in the centre and a hairline double ring — that swell slightly on hover. Use for feature trios, service pillars, product modules or zodiac-like category pickers on crafted, mystical or luxury pages.
disable-model-invocation: true
metadata:
  category: text
  aliases: [text-on-circle, curved-title-badge, rotating-text-badge]
  deps: [none]
  related: [spinning-text-cylinder, iris-aperture-reveal, tombstone-card]
  sources: ["https://davincii.com (studied 2026-11)"]
  motion-verified: true
  updated: 2026-11-30
---

# circle-text-medallion

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

Each medallion is one SVG: a dark disc with two thin concentric rings, a title running along the upper arc (`<textPath>` on a semicircle, centred with `startOffset="50%"`), a full ring of small uppercase text that rotates once every 30 seconds, and a simple line symbol (star, sun, moon) at the centre. Three sit side by side, the outer two partly off-screen, so the row feels larger than the viewport. Hovering a medallion scales its disc to 1.1.

```text
     ╭─ · small ring text rotating 30s · ─╮
   ╭─      Intelligence Engine          ─╮     ← title on the top arc
  (   ◯ hairline ring       ✶ symbol      )
   ╰─                                   ─╯
     ╰──────────────────────────────────╯
 [ cut off ]     [ centre medallion ]     [ cut off ]
```

## When to use / when not

- Use: 3 (or 5) pillars, services or modules; category selectors; emblem-like section intros.
- Avoid: titles longer than ~22 characters (they wrap past the arc), small sizes (< 220px the ring text is illegible), plain corporate sites.

## The numbers

| Property | Value | Source |
|---|---|---|
| ring text spin | `animation: rotating 30s linear infinite` (`rotate(0) → rotate(1turn)`) | (measured) |
| hover | inner disc `transform: scale(1.1)`, `.4s cubic-bezier(.24,1,.36,1)` | (measured) |
| background sigil size | `calc(686 / 800 · 100lvh)` ≈ 86lvh at opacity `.2` | (measured) |
| medallion size | `min(46vw, 620px)`, row overlaps the viewport edges by ~15% | (estimated) |
| geometry (viewBox 400) | title arc r 150 · ring text r 182 · rings r 170 and 196 | (estimated) |
| type | title serif italic ~34/400 of the diameter; ring text 9/400 uppercase, letter-spacing .2em | (estimated) |
| colours | disc `#141414`, rings and text warm light `#d9d2c3` at 40–90% | (estimated) |

## Recipe

1. One SVG per medallion, `viewBox="0 0 400 400"`. In `<defs>` an upper-semicircle path for the title and a full-circle path for the ring text (unique ids per medallion).
2. Title: `<text text-anchor="middle"><textPath href="#arc" startOffset="50%">…</textPath></text>`.
3. Ring text in a `<g>` with `transform-origin: 200px 200px` and the 30s rotation keyframe.
4. Row: flex, centred, negative side margins so the outer medallions bleed off-screen; `overflow-x: clip` on the section.
5. Hover/focus on the medallion link scales the disc group (`transform-box: fill-box; transform-origin: center`).

## React / Next.js + Tailwind

```tsx
"use client";
import { useId } from "react";

type Item = { title: string; ring: string; symbol: "star" | "sun" | "moon" };
const DEMO: Item[] = [
  { title: "Signal Engine", ring: "sensing · interpreting · adapting · ", symbol: "sun" },
  { title: "Intelligence Core", ring: "patterns · structure · direction · ", symbol: "star" },
  { title: "Insight Layer", ring: "clarity · focus · decisions · ", symbol: "moon" },
];

function Symbol({ kind }: { kind: Item["symbol"] }) {
  if (kind === "star") return <path d="M200 140 L212 188 L260 200 L212 212 L200 260 L188 212 L140 200 L188 188 Z" fill="none" stroke="currentColor" strokeWidth="1.5" />;
  if (kind === "sun") return <g fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="200" cy="200" r="26" />{Array.from({ length: 12 }, (_, i) => <line key={i} x1="200" y1="160" x2="200" y2="146" transform={`rotate(${i * 30} 200 200)`} />)}</g>;
  return <path d="M222 160 A44 44 0 1 0 222 240 A34 34 0 1 1 222 160 Z" fill="none" stroke="currentColor" strokeWidth="1.5" />;
}

function Medallion({ item }: { item: Item }) {
  const id = useId().replace(/:/g, "");
  return (
    <a href="#" className="ctm group block w-[min(46vw,620px)] shrink-0 max-md:w-[min(86vw,420px)] text-[#d9d2c3] outline-none" aria-label={item.title}>
      <svg viewBox="0 0 400 400" className="block w-full overflow-visible">
        <defs>
          <path id={`arc-${id}`} d="M50 200 A150 150 0 0 1 350 200" />
          <path id={`ring-${id}`} d="M200 18 A182 182 0 1 1 199.9 18" />
        </defs>
        <g className="origin-center transition-transform duration-[400ms] ease-[cubic-bezier(.24,1,.36,1)] [transform-box:fill-box] group-hover:scale-110 group-focus-visible:scale-110 motion-reduce:transition-none">
          <circle cx="200" cy="200" r="196" fill="#141414" stroke="currentColor" strokeOpacity=".45" />
          <circle cx="200" cy="200" r="170" fill="none" stroke="currentColor" strokeOpacity=".3" />
          <g className="ctm-spin" style={{ transformOrigin: "200px 200px" }}>
            <text fontSize="9" letterSpacing="3.6" fill="currentColor" fillOpacity=".55" className="uppercase">
              <textPath href={`#ring-${id}`}>{item.ring.repeat(4)}</textPath>
            </text>
          </g>
          <text fontSize="34" fontStyle="italic" fontFamily="Georgia, serif" textAnchor="middle" fill="currentColor">
            <textPath href={`#arc-${id}`} startOffset="50%">{item.title}</textPath>
          </text>
          <Symbol kind={item.symbol} />
        </g>
      </svg>
    </a>
  );
}

export default function CircleTextMedallion({ items = DEMO }: { items?: Item[] }) {
  return (
    <section className="overflow-x-clip bg-[#0e0e0e] py-24">
      <h2 className="mb-12 text-center font-serif text-[clamp(40px,7vw,96px)] font-light text-[#d9d2c3]">Intelligence <em>system</em></h2>
      <div className="flex justify-center gap-[2vw] md:[&>*:first-child]:-ml-[18vw] md:[&>*:last-child]:-mr-[18vw] max-md:flex-col max-md:items-center max-md:gap-8">
        {items.map(it => <Medallion key={it.title} item={it} />)}
      </div>
      <style>{`.ctm-spin{animation:ctm-rot 30s linear infinite}@keyframes ctm-rot{to{transform:rotate(1turn)}}@media (prefers-reduced-motion: reduce){.ctm-spin{animation:none}}`}</style>
    </section>
  );
}
```

## Vanilla HTML/CSS/JS

Full demo: `code/circle-text-medallion.html` (same SVG geometry, 30s ring spin, hover scale, bleeding row).

## Accessibility & reduced motion

- `prefers-reduced-motion: reduce`: the ring text stops; hover scale stays (it is user-initiated) but without transition.
- Each medallion is a link with `aria-label` = title; the decorative ring text is redundant — mark it `aria-hidden` or keep it short and meaningful.
- Curved text is harder to read: keep the real title also as visible text nearby or in the link label.

## Mobile & performance

- Below 768px: stack medallions vertically at `min(86vw, 420px)` with no bleed, or keep one centred and make the row a snap slider.
- Cost: pure SVG + one CSS rotation per medallion; no JS. Ensure ids are unique per instance (React `useId`).

## Variants

- **rotating-badge** — a single small medallion (96–140px) with only ring text + centre icon, spinning 30s: the classic "scroll down" badge.
- **counter-spin** — a second ring spinning the opposite way (`rotate(-1turn)`, the reference's `negativeRotating`).
- **carousel** — wrap the row in a horizontal slider; the centred medallion scales to 1, neighbours .85 (see `distance-scale-slider`).

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- circle-text-medallion
npm run shoot -- .preview/circle-text-medallion.html --out .shots/circle-text-medallion --sizes 1440x900,390x844 --scroll 0
npm run shoot -- .preview/circle-text-medallion.html --out .shots/circle-text-medallion-hover --sizes 1440x900 --scroll 0 --hover .ctm:nth-child(2)
```

Expect:
- Three dark medallions; the side ones cut by the viewport edges on desktop; stacked on phones.
- Each title follows the upper arc, centred; tiny ring text runs all the way round.
- Hover: the centre medallion swells slightly.
- No console errors, no horizontal overflow.
