---
name: masonry-prompt-cards
description: A gap-free masonry grid of rounded cards, each with an image at its natural ratio, the prompt or caption that made it in small grey text, and a neon model/category tag pinned bottom-left; cards rise in as they scroll into view. Use for AI-generation galleries, community showcases and inspiration feeds.
disable-model-invocation: true
metadata:
  category: layout
  aliases: [prompt-cards, masonry-gallery, pinterest-grid]
  deps: [none]
  related: [pill-tabs, scroll-reveal]
  sources: ["https://leonardo.ai (studied 2026-11)", "frontend-leonardo-ai skill"]
  motion-verified: true
  updated: 2026-11-28
---

# masonry-prompt-cards

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

Cards of different heights flow into columns with no gaps (CSS multi-column layout). Each card shows the image, then the prompt text, then a small bright tag naming the model or category. Usually paired with `pill-tabs` above it to switch the feed.

```text
 ┌──────┐ ┌──────┐ ┌──────┐
 │ img  │ │ img  │ │ img  │   columns: 3 (2 on phones), gap 1rem
 │ 1:1  │ │ 4:5  │ │ 16:9 │
 ├──────┤ │      │ ├──────┤
 │prompt│ ├──────┤ │prompt│   prompt: ~12px grey
 │[TAG] │ │prompt│ │[TAG] │   tag: neon green, black 700, radius .35rem
 └──────┘ │[TAG] │ └──────┘
 ┌──────┐ └──────┘ ┌──────┐
```

## When to use / when not

- Use: galleries of mixed-ratio images with a short caption each.
- Avoid: content that must read left-to-right in order (columns flow top-to-bottom), equal-size items (use a grid), very long captions.

## The numbers

| Property | Value | Source |
|---|---|---|
| layout | `columns: 3; column-gap: 1rem` (2 below 768px) | (measured) |
| card | `break-inside: avoid; margin-bottom: 1rem; border-radius: 1rem; background: #111; overflow: hidden` | (measured) |
| image | natural ratio, full card width | (measured) |
| prompt | ~12px, grey `#999`, 2–3 lines (`line-clamp: 3`) | (measured) |
| tag | neon green `#03e65b`, black text, weight 700, radius `.35rem`, bottom-left | (measured) |
| reveal | `up` preset (4rem), stagger 80ms by column (see `scroll-reveal`) | (measured) |

## Recipe

1. Container with `columns`; each card `break-inside: avoid` and a bottom margin (column gap only handles horizontal spacing).
2. Image with explicit `aspect-ratio` (or width/height attributes) so columns do not reflow while images load.
3. Prompt paragraph, then the tag as an inline-block pill.
4. Reveal each card with the `up` preset; stagger by `i % columns`.
5. When the feed changes (tabs), replace the cards and let them reveal again.

## React / Next.js + Tailwind

```tsx
"use client";
import { useEffect, useRef } from "react";

type Item = { prompt: string; tag: string; ratio: string; hue: number };
const DEMO: Item[] = [
  { prompt: "Neon koi swimming through a rainy night market, cinematic", tag: "Model A", ratio: "1/1", hue: 330 },
  { prompt: "Brutalist library carved into a cliff at golden hour", tag: "Model B", ratio: "4/5", hue: 30 },
  { prompt: "Paper-cut forest with layered depth and soft light", tag: "Model A", ratio: "16/9", hue: 140 },
  { prompt: "Retro-futurist astronaut portrait, film grain", tag: "Model C", ratio: "3/4", hue: 210 },
  { prompt: "Glass chess set on a mirror lake, macro", tag: "Model B", ratio: "1/1", hue: 190 },
  { prompt: "Isometric tiny bakery, warm morning, clay render", tag: "Model A", ratio: "4/5", hue: 45 },
  { prompt: "Storm over a field of sunflowers, oil painting", tag: "Model C", ratio: "16/9", hue: 260 },
  { prompt: "Cyberpunk alley reflected in a puddle", tag: "Model B", ratio: "3/4", hue: 290 },
  { prompt: "Minimal ceramic vase, studio light, beige backdrop", tag: "Model A", ratio: "1/1", hue: 20 },
];

export default function MasonryPromptCards({ items = DEMO }: { items?: Item[] }) {
  const grid = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = [...grid.current!.children] as HTMLElement[];
    cards.forEach(c => { c.style.opacity = "0"; c.style.transform = "translateY(4rem)"; });
    const io = new IntersectionObserver(es => es.forEach(e => {
      const el = e.target as HTMLElement;
      if (e.isIntersecting) { el.style.opacity = "1"; el.style.transform = "none"; }
      else if (e.boundingClientRect.top > 0) { el.style.opacity = "0"; el.style.transform = "translateY(4rem)"; }
    }), { rootMargin: "0px 0px -8% 0px" });
    requestAnimationFrame(() => cards.forEach(c => io.observe(c)));
    return () => io.disconnect();
  }, [items]);

  return (
    <section className="bg-black px-[4vw] py-16 text-white">
      <div ref={grid} className="columns-2 gap-4 md:columns-3">
        {items.map((it, i) => (
          <article key={i} className="mb-4 break-inside-avoid overflow-hidden rounded-2xl bg-[#111] transition-[opacity,transform] duration-[900ms,1100ms] ease-[cubic-bezier(.16,1,.3,1)]"
            style={{ transitionDelay: `${(i % 3) * 80}ms` }}>
            <div style={{ aspectRatio: it.ratio, background: `linear-gradient(135deg, hsl(${it.hue} 75% 55%), hsl(${it.hue + 50} 70% 30%))` }} />
            <div className="p-4">
              <p className="mb-3 line-clamp-3 text-xs text-[#999]">{it.prompt}</p>
              <span className="inline-block rounded-[.35rem] bg-[#03e65b] px-2 py-1 text-xs font-bold text-black">{it.tag}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
```

## Vanilla HTML/CSS/JS

Full demo: `code/masonry-prompt-cards.html`. Core:

```css
.masonry{columns:3;column-gap:1rem}
.card{break-inside:avoid;margin-bottom:1rem;border-radius:1rem;background:#111;overflow:hidden}
.card p{margin:0 0 .75rem;font-size:.75rem;color:#999;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.tag{display:inline-block;background:#03e65b;color:#000;font-weight:700;font-size:.75rem;border-radius:.35rem;padding:.25rem .5rem}
@media (max-width:767px){.masonry{columns:2}}
```

## Accessibility & reduced motion

- Each card is an `<article>`; give real images meaningful `alt` (the prompt is a good default).
- Reading order follows columns top-to-bottom; if order matters, use a grid instead.
- Reduced motion: cards are visible immediately, no rise.

## Mobile & performance

- Two columns below 768px; keep captions clamped so cards stay scannable.
- Set `aspect-ratio` (or width/height) on images to avoid layout shift; lazy-load below the fold.
- For very long feeds, paginate or virtualise; CSS columns re-balance the whole container when items are added.

## Variants

- **grid-masonry** — `display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: masonry` where supported (keeps left-to-right order), with the columns version as fallback via `@supports`.
- **hover-prompt** — hide the prompt and reveal it over the image on hover (keep it visible on touch).

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- masonry-prompt-cards
npm run shoot -- .preview/masonry-prompt-cards.html --out .shots/masonry-prompt-cards --sizes 1440x900,390x844 --scroll 0,600
```

Expect:
- 1440: three columns of mixed-height cards with no gaps; green tags bottom-left.
- 390: two columns.
- No console errors, no horizontal overflow.
