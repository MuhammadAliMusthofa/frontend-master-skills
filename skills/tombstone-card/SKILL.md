---
name: tombstone-card
description: Arch-shaped glass cards — small top radius, huge bottom radius — with a centred logo, bold title, short grey copy and a small button, shown three in a row and sliding in from the right with stagger. Use for case studies, customer stories, pricing tiers or feature trios that need a distinctive silhouette.
disable-model-invocation: true
metadata:
  category: component
  aliases: [round-box, arch-card, rounded-bottom-card]
  deps: [none]
  related: [scroll-reveal]
  sources: ["https://leonardo.ai (studied 2026-11)", "frontend-leonardo-ai skill"]
  motion-verified: true
  updated: 2026-11-28
---

# tombstone-card

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

A card whose bottom corners are so rounded that the base becomes a semicircle, like an upside-down arch or a tombstone. A dark vertical gradient, a hairline border and a light backdrop blur make it read as glass on black. Content is centred: logo, title, two lines of copy, a small button.

```text
   ┌──────────────────┐   top radius 1.5rem
   │      LOGO        │
   │  Cutting costs   │   title ~28px bold
   │   by 50%         │
   │  two lines of    │   grey copy
   │  supporting copy │
   │  [See case study]│
    ╲                ╱
      ╲___________╱       bottom radius 20rem (15rem phones, 17.5rem tablets)
```

## When to use / when not

- Use: 3 case studies or testimonials, plan tiers, a trio of values or features.
- Avoid: long content (the arch eats the bottom area), more than 4 in a row, light themes without adapting the gradient.

## The numbers

| Property | Value | Source |
|---|---|---|
| radius | `1.5rem 1.5rem 20rem 20rem` desktop; bottom `15rem` below 768px, `17.5rem` from 768px, `20rem` from 1024px | (measured) |
| padding / gap | `3rem 2rem 4rem` / `1rem`, centred column | (measured) |
| surface | `linear-gradient(180deg, #0a0a0a 0%, #252525a6 100%)`, `border: 1px solid rgb(255 255 255/.1)`, `backdrop-filter: blur(4px)` | (measured) |
| title | ~28px, bold | (measured) |
| entrance | three in a row, `right` reveal preset (`translateX(12.5rem)`), stagger 80ms | (measured) |
| phones | horizontal free scroller of cards | (measured) |
| section headline | huge (~130px design size) with `<strong>` in neon green `#03e65b` | (measured) |

## Recipe

1. Section headline, then a row (grid of 3) of `<article>` cards.
2. Card: flex column, centred, the radius/surface above; logo mark, `<h3>`, `<p>`, small secondary button.
3. Reveal each card with the `right` preset and `--i` stagger (see `scroll-reveal`); clip the section horizontally so the offset does not overflow.
4. Phones: turn the row into a horizontal scroller with snap.

## React / Next.js + Tailwind

```tsx
"use client";
import { useEffect, useRef } from "react";

type Card = { logo: string; title: string; body: string; cta: string };
const DEMO: Card[] = [
  { logo: "NORTHWIND", title: "Cutting production costs by 50%", body: "How a retail team moved its seasonal shoots to a two-day turnaround.", cta: "See case study" },
  { logo: "VELOCE", title: "Self-expression at scale", body: "Personalised visuals for two million riders, generated on demand.", cta: "See case study" },
  { logo: "springly", title: "Streamlining motion assets", body: "One pipeline for every social format, from storyboard to final cut.", cta: "See case study" },
];

export default function TombstoneCard({ cards = DEMO }: { cards?: Card[] }) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = [...row.current!.children] as HTMLElement[];
    els.forEach(el => { el.style.opacity = "0"; el.style.transform = "translateX(12.5rem)"; });
    const io = new IntersectionObserver(es => es.forEach(e => {
      const el = e.target as HTMLElement;
      if (e.isIntersecting) { el.style.opacity = "1"; el.style.transform = "none"; }
      else if (e.boundingClientRect.top > 0) { el.style.opacity = "0"; el.style.transform = "translateX(12.5rem)"; }
    }), { rootMargin: "0px 0px -8% 0px" });
    requestAnimationFrame(() => els.forEach(el => io.observe(el)));
    return () => io.disconnect();
  }, [cards]);

  return (
    <section className="overflow-x-clip bg-black px-[4vw] py-24 text-white">
      <h2 className="mb-12 text-center text-[clamp(2.5rem,7vw,8rem)] font-black uppercase leading-[.9]">Stories that <strong className="text-[#03e65b]">ship</strong></h2>
      <div ref={row} className="-mx-[4vw] flex snap-x gap-4 overflow-x-auto px-[4vw] [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
        {cards.map((c, i) => (
          <article key={c.title} style={{ transitionDelay: `${i * 80}ms` }}
            className="flex w-[80vw] flex-none snap-center flex-col items-center gap-4 rounded-[1.5rem_1.5rem_15rem_15rem] border border-white/10 bg-[linear-gradient(180deg,#0a0a0a_0%,#252525a6_100%)] px-8 pb-16 pt-12 text-center backdrop-blur-[4px] transition-[opacity,transform] duration-[900ms,1100ms] ease-[cubic-bezier(.16,1,.3,1)] md:w-auto md:rounded-[1.5rem_1.5rem_17.5rem_17.5rem] lg:rounded-[1.5rem_1.5rem_20rem_20rem]">
            <div className="text-lg font-black tracking-widest">{c.logo}</div>
            <h3 className="text-[1.75rem] font-bold leading-tight">{c.title}</h3>
            <p className="text-[#999]">{c.body}</p>
            <a href="#" className="rounded-full border-2 border-white/35 px-5 py-2 text-sm font-medium">{c.cta}</a>
          </article>
        ))}
      </div>
    </section>
  );
}
```

## Vanilla HTML/CSS/JS

Full demo: `code/tombstone-card.html`. Core:

```css
.round-box{display:flex;flex-direction:column;align-items:center;text-align:center;gap:1rem;padding:3rem 2rem 4rem;
  border-radius:1.5rem 1.5rem 15rem 15rem;border:1px solid rgb(255 255 255/.1);
  background:linear-gradient(180deg,#0a0a0a 0%,#252525a6 100%);backdrop-filter:blur(4px)}
@media (min-width:768px){.round-box{border-radius:1.5rem 1.5rem 17.5rem 17.5rem}}
@media (min-width:1024px){.round-box{border-radius:1.5rem 1.5rem 20rem 20rem}}
```

## Accessibility & reduced motion

- Each card is an `<article>` with a real heading; the logo mark needs `alt`/text.
- Make the button text specific ("Read the Northwind story") or add `aria-label`, since three identical "See case study" links are ambiguous.
- Reduced motion: cards visible immediately, no slide.

## Mobile & performance

- Below 768px the row becomes a snap scroller of 80vw cards; the arch radius drops to 15rem so it never clips content.
- `backdrop-filter: blur(4px)` is cheap at this size; drop it on very low-end targets (the gradient alone reads fine).

## Variants

- **pricing** — put the price as the title and a feature list in the copy area; highlight the middle card with an accent border.
- **image-top** — an image in the top area clipped by the same radius (`overflow: hidden` on the card).

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- tombstone-card
npm run shoot -- .preview/tombstone-card.html --out .shots/tombstone-card --sizes 1440x900,390x844 --scroll 0,700
```

Expect:
- 1440: three arch-shaped cards with large rounded bottoms, revealed by scroll700.
- 390: cards in a horizontal scroller; no page-level horizontal overflow.
- No console errors.
