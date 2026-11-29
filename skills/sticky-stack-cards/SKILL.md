---
name: sticky-stack-cards
description: A column of wide project cards that each stick at the same offset under a pinned section heading, so while scrolling every new card slides up and covers the previous one, building a stack. CSS position sticky only. Use for featured projects, case studies, service breakdowns and pricing plans on desktop.
disable-model-invocation: true
metadata:
  category: scroll
  aliases: [stacking-cards, sticky-cards, card-stack-scroll]
  deps: [none]
  related: [card-stack, scroll-card-deal, focus-scale-rows]
  sources: ["https://basement.studio (studied 2026-11)"]
  motion-verified: true
  updated: 2026-11-30
---

# sticky-stack-cards

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

The section heading sticks at the top of the viewport. Below it, every card is `position: sticky` with the same `top` (just under the heading) and an opaque background. Cards are siblings in normal flow, so as you scroll, card 2 rides up until it reaches that top line and lies over card 1, card 3 over card 2, and so on. No JavaScript: the stacking is pure document order and sticky positioning. Each card is a wide media panel on the left and text (title, blurb, tags) on the right.

```text
 ┌ Featured Projects ───────────────── (sticky top 0)
 ├──────────────────────────────────── top 9.2rem
 │ ┌────────────────────┐  Title  blurb
 │ │      media         │  tags         ← card k (sticky top 9.2rem, 487px)
 │ └────────────────────┘
 │   card k+1 slides up from below and covers card k
```

## When to use / when not

- Use: 3–6 featured projects or services that deserve a full screen each; long-form "chapters".
- Avoid: phones (the reference turns it off below `lg`), cards taller than the viewport minus the top offset, transparent card backgrounds (layers show through).

## The numbers

| Property | Value | Source |
|---|---|---|
| heading | `position: sticky; top: 0` (≥ 1024px) | (measured) |
| card offset | `top: 9.2rem` (147.2px) ≥ 1024px; `6.7rem` below | (measured) |
| card height | 487px; heading block 635px incl. first card | (measured) |
| breakpoint | sticky only at `lg` (≥ 1024px); static list below | (measured) |
| layout | 12-col grid, card `col-span-full`; media ≈ 2/3, text ≈ 1/3 with title right-aligned | (measured) |
| card bg | opaque page colour (black), 1px dark borders around media | (measured) |
| type | 14–16px body, ~32px titles, heading ~72px, sans | (estimated) |

## Recipe

1. Section → sticky heading (`top: 0`, opaque background, z-index above cards) → list of cards.
2. Each card: `position: sticky; top: <heading height>`, opaque background, fixed height ≤ `100vh − top`.
3. Leave normal gaps between cards; the last card needs some space after it so the stack is seen before the section ends.
4. Below the breakpoint drop `position: sticky` — cards become a plain list.

## React / Next.js + Tailwind

```tsx
"use client";
type Card = { title: string; blurb: string; tags: string[]; hue: number };
const DEMO: Card[] = [
  { title: "Launch Week", blurb: "A high-performance event site built for speed, precision and impact.", tags: ["Websites & Features", "Marketing"], hue: 260 },
  { title: "Daybreak", blurb: "A story-driven launch that sold out inventory in hours.", tags: ["Websites & Features"], hue: 25 },
  { title: "Studio Supreme", blurb: "Crafted visuals bridging art, technology and culture.", tags: ["Websites & Features"], hue: 200 },
  { title: "Mega Store", blurb: "A storefront built for millions — fast and wildly engaging.", tags: ["E-commerce"], hue: 320 },
];

export default function StickyStackCards({ cards = DEMO, heading = "Featured Projects" }: { cards?: Card[]; heading?: string }) {
  return (
    <section className="bg-black px-[2vw] pb-[40vh] font-sans text-white">
      <div className="h-[40vh]" />
      <h2 className="z-20 bg-black pb-6 pt-[3rem] text-[clamp(40px,5vw,76px)] font-semibold leading-none tracking-tight lg:sticky lg:top-0">{heading}</h2>
      <div className="flex flex-col gap-4">
        {cards.map(c => (
          <article key={c.title} className="z-10 grid grid-cols-12 gap-4 bg-black lg:sticky lg:top-[9.2rem] lg:h-[487px]">
            <div className="col-span-12 min-h-[260px] border border-white/15 lg:col-span-8" style={{ background: `radial-gradient(circle at 30% 40%, hsl(${c.hue} 80% 65%), hsl(${c.hue + 40} 50% 12%) 70%)` }} />
            <div className="col-span-12 flex flex-col justify-between gap-6 py-2 lg:col-span-4">
              <div className="grid grid-cols-2 gap-4">
                <p className="text-sm leading-snug text-white/80">{c.blurb}</p>
                <h3 className="text-right text-[clamp(22px,2.2vw,32px)] font-semibold leading-none">{c.title}</h3>
              </div>
              <ul className="flex flex-wrap gap-2 text-xs">{c.tags.map(t => <li key={t} className="bg-white/10 px-1.5 py-0.5">{t}</li>)}</ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
```

## Vanilla HTML/CSS/JS

```html
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>sticky-stack-cards</title>
<style>
  html,body{margin:0;background:#000;color:#fff;font-family:system-ui,sans-serif}
  section{padding:40vh 2vw}
  h2{margin:0;padding:3rem 0 1.5rem;background:#000;font-size:clamp(40px,5vw,76px);font-weight:600;line-height:1;letter-spacing:-.02em;position:relative;z-index:2}
  .cards{display:flex;flex-direction:column;gap:1rem}
  .card{display:grid;grid-template-columns:repeat(12,1fr);gap:1rem;background:#000;position:relative;z-index:1}
  .media{grid-column:span 12;min-height:260px;border:1px solid rgba(255,255,255,.15)}
  .text{grid-column:span 12;display:flex;flex-direction:column;justify-content:space-between;gap:1.5rem;padding:.5rem 0}
  .row{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
  .row p{margin:0;font-size:14px;line-height:1.4;color:rgba(255,255,255,.8)}
  .row h3{margin:0;text-align:right;font-size:clamp(22px,2.2vw,32px);line-height:1}
  .tags{display:flex;flex-wrap:wrap;gap:.5rem;margin:0;padding:0;list-style:none;font-size:12px}
  .tags li{background:rgba(255,255,255,.1);padding:.125rem .375rem}
  @media (min-width:1024px){
    h2{position:sticky;top:0}
    .card{position:sticky;top:9.2rem;height:487px}
    .media{grid-column:span 8}.text{grid-column:span 4}
  }
</style></head>
<body>
  <section>
    <h2>Featured Projects</h2>
    <div class="cards" id="cards"></div>
  </section>
<script>
  const cards = [
    ['Launch Week', 'A high-performance event site built for speed, precision and impact.', 260],
    ['Daybreak', 'A story-driven launch that sold out inventory in hours.', 25],
    ['Studio Supreme', 'Crafted visuals bridging art, technology and culture.', 200],
    ['Mega Store', 'A storefront built for millions — fast and wildly engaging.', 320],
  ];
  document.getElementById('cards').innerHTML = cards.map(([t, b, h]) => `
    <article class="card">
      <div class="media" style="background:radial-gradient(circle at 30% 40%,hsl(${h} 80% 65%),hsl(${h + 40} 50% 12%) 70%)"></div>
      <div class="text"><div class="row"><p>${b}</p><h3>${t}</h3></div><ul class="tags"><li>Websites &amp; Features</li></ul></div>
    </article>`).join('');
</script>
</body>
</html>
```

## Accessibility & reduced motion

- `prefers-reduced-motion: reduce`: nothing animates on its own — sticky stacking is scroll-linked and safe to keep.
- Covered cards are still in the DOM and focusable; when keyboard focus moves into a card, the browser scrolls it into view (it is the topmost at that scroll position) — verify Tab order lands visibly.
- Headings per card (`h3`) keep the outline navigable.

## Mobile & performance

- Below 1024px: no sticky; cards are a plain stacked list with media on top.
- Cost: zero JS, compositor-friendly. Avoid `overflow: hidden` on any ancestor of the cards (breaks sticky); give the section enough bottom padding to see the final stack.

## Variants

- **peek** — give card k `top: calc(9.2rem + k · 2.5rem)` so each covered card leaves its title strip visible (index-tab look).
- **scale-back** — with a scroll listener, scale covered cards to `.94` and dim to `.6` as the next card arrives.
- **headline-only** — cards are giant single-line titles with a background colour each, for service lists.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- sticky-stack-cards
npm run shoot -- .preview/sticky-stack-cards.html --out .shots/sticky-stack-cards --sizes 1440x900,390x844 --scroll 0,900,1500,2100
```

Expect:
- Desktop scroll 900+: heading pinned at the top, one card pinned under it, the next card sliding up over it.
- Desktop scroll 2100: the last card on top of the stack.
- Phone: a normal vertical list, nothing pinned.
- No console errors, no horizontal overflow.
