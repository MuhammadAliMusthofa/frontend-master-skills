---
name: scroll-card-deal
description: A pinned stage with a big title in the middle onto which tall tarot-style cards are dealt one by one as the user scrolls — each flies up from below the fold, settles with a slight tilt and lands a little lower-right than the last, building a fanned pile. Use for case studies, portfolio highlights, chapters or collectible features told one at a time.
disable-model-invocation: true
metadata:
  category: scroll
  aliases: [card-deal, dealt-cards, scroll-card-pile]
  deps: [none]
  related: [card-stack, scroll-scrub-stage, sticky-stack-cards]
  sources: ["https://davincii.com (studied 2026-11)"]
  motion-verified: false
  updated: 2026-11-30
---

# scroll-card-deal

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

A tall section holds a sticky full-screen stage. Behind, a large serif title sits centred. Scroll progress is split into one segment per card; within its segment a card travels from below the viewport (tilted more) to its resting spot on the pile (tilted less), easing out. Each resting spot is offset down-right from the previous one, so earlier cards peek out above-left of later ones and the title disappears behind the growing pile.

```text
p:   0 ─────── 1/n ─────── 2/n ─────── … 1
     card 0 flies   card 1 flies   …
rest(k) = translate(k·28px − c, k·22px − c) rotate(r[k])     start = translate(x, 110vh) rotate(r[k] + 10°)
            ┌────┐
           ┌┤ ┌────┐            big centred title behind
           ││ │ ┌────┐
           └┤ │ │ 03 │
```

## When to use / when not

- Use: 3–8 case studies or chapters, product "drops", feature cards that deserve a beat each.
- Avoid: more than ~8 cards (the pile gets meaningless), content that must be compared side by side, pages without enough scroll budget.

## The numbers

| Property | Value | Source |
|---|---|---|
| card size | 311 × 436px (≈ 5:7), `min(311px, 62vw)` on phones | (measured card artwork; estimated phone rule) |
| scroll budget | `100vh + n · 35vh` section height, stage `position: sticky; top: 0; height: 100lvh` | (estimated) |
| segment | card k progress = `clamp(p · n − k, 0, 1)`, eased `1 − (1 − t)^3` | (estimated) |
| start | `translateY(110vh)`, rotation `r[k] + 10deg` | (estimated) |
| pile offset | `+28px` x, `+22px` y per card, pile centred | (estimated) |
| tilt | `r = [-4, 3, -2, 4, -3, 2, -1, 3]` deg | (estimated) |
| card look | dark panel, thin inner border inset 10px, label top, round medallion, serif title bottom, `0 30px 60px rgba(0,0,0,.5)` shadow | (estimated) |

## Recipe

1. Section height `100vh + n·35vh`; inside it a sticky 100lvh stage with the title and an absolutely centred card layer.
2. On scroll (rAF-throttled) compute `p = −rect.top / (rect.height − innerHeight)` clamped 0–1.
3. For each card: `t = ease(clamp(p·n − k))`; `y = lerp(110vh, rest.y, t)`, `rot = lerp(r+10, r, t)`; write `transform` only.
4. Cards later in the DOM sit on top. Reduced motion or no JS: no tall section, cards shown in a wrapping row.

## React / Next.js + Tailwind

```tsx
"use client";
import { useEffect, useRef, useState } from "react";

const TILT = [-4, 3, -2, 4, -3, 2, -1, 3];
const DEMO = ["Northwind", "Halo Labs", "Avalon", "Quartz", "Meridian"];
type Props = { titles?: string[]; heading?: string };

export default function ScrollCardDeal({ titles = DEMO, heading = "From vision to reality" }: Props) {
  const section = useRef<HTMLElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const [still, setStill] = useState(false);
  const n = titles.length;

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setStill(true); return; }
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = section.current; if (!el) return;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      cards.current.forEach((c, k) => {
        if (!c) return;
        const raw = Math.min(1, Math.max(0, p * n - k));
        const t = 1 - (1 - raw) ** 3;
        const s = innerWidth < 768 ? 0.5 : 1;
        const restX = (k - (n - 1) / 2) * 28 * s, restY = (k - (n - 1) / 2) * 22 * s;
        const y = innerHeight * 1.1 * (1 - t) + restY * t;
        const rot = TILT[k % TILT.length] + 10 * (1 - t);
        c.style.transform = `translate(-50%, -50%) translate(${restX}px, ${y}px) rotate(${rot}deg)`;
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, [n]);

  const card = (title: string, k: number) => (
    <div className="h-full rounded-md bg-[#151515] p-[10px] text-[#d8d2c4] shadow-[0_30px_60px_rgba(0,0,0,.5)]">
      <div className="flex h-full flex-col items-center justify-between rounded-sm border border-[#d8d2c4]/30 px-4 py-5">
        <span className="text-xs tracking-wide">Case {String(k + 1).padStart(2, "0")}</span>
        <span className="aspect-square w-3/4 rounded-full" style={{ background: `radial-gradient(circle at 35% 30%, hsl(${30 + k * 50} 60% 70%), hsl(${k * 50} 40% 18%) 70%)` }} />
        <span className="font-serif text-2xl">{title}</span>
      </div>
    </div>
  );

  if (still)
    return (
      <section className="bg-[#0f0f0f] px-6 py-24 text-center">
        <h2 className="mb-12 font-serif text-5xl text-[#d8d2c4]">{heading}</h2>
        <div className="flex flex-wrap justify-center gap-6">{titles.map((t, k) => <div key={t} className="aspect-[311/436] w-[min(311px,62vw)]">{card(t, k)}</div>)}</div>
      </section>
    );

  return (
    <div className="bg-[#0f0f0f]">
      <div className="grid h-[60vh] place-items-center text-[#d8d2c4]/60">Scroll</div>
      <section ref={section} style={{ height: `${100 + n * 35}vh` }}>
        <div className="sticky top-0 h-[100lvh] overflow-hidden">
          <h2 className="absolute inset-0 grid place-items-center px-6 text-center font-serif text-[clamp(40px,7vw,96px)] font-light leading-none text-[#d8d2c4]">{heading}</h2>
          {titles.map((t, k) => (
            <div key={t} ref={el => { cards.current[k] = el; }} className="absolute left-1/2 top-1/2 aspect-[311/436] w-[min(311px,62vw)] will-change-transform" style={{ transform: "translate(-50%, -50%) translateY(110vh)" }}>
              {card(t, k)}
            </div>
          ))}
        </div>
      </section>
      <div className="grid h-[60vh] place-items-center text-[#d8d2c4]/60">End</div>
    </div>
  );
}
```

## Vanilla HTML/CSS/JS

Full demo: `code/scroll-card-deal.html` (same structure and maths as the React block: sticky stage, per-card segment, cubic ease-out, reduced-motion wrapping row).

## Accessibility & reduced motion

- `prefers-reduced-motion: reduce`: no tall section and no flight; cards render in a wrapping row under the title.
- Cards are links/articles in DOM order, so keyboard and screen-reader order equals the deal order. Off-screen (undealt) cards are still focusable — when one receives focus, scroll the section to its segment (`scrollTo` its p) or accept the jump.
- The title is real text behind the pile; repeat it as the section's heading for assistive tech.

## Mobile & performance

- Below 768px: cards `min(311px, 62vw)`, pile offsets halved (14px / 11px) to stay on screen; keep the effect — it reads well on phones.
- Cost: n transforms per frame, rAF-throttled, transform-only; `will-change: transform` on the cards. Use `100lvh` for the stage so mobile toolbars do not resize it mid-scroll.

## Variants

- **webgl** — render the cards as textured planes with a slight bend while flying (the reference does this); keep the same segment maths.
- **reverse-out** — after the last card, scrub the whole pile up and away to reveal a "view all" CTA.
- **fan** — rest positions on an arc (`rotate(k·6° − c)` around a bottom pivot) instead of a diagonal pile.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- scroll-card-deal
npm run shoot -- .preview/scroll-card-deal.html --out .shots/scroll-card-deal --sizes 1440x900,390x844 --scroll 0,900,1500,2400
npm run shoot -- .preview/scroll-card-deal.html --out .shots/scroll-card-deal-rm --sizes 1440x900 --scroll 0 --reduced-motion
```

Expect:
- Early scroll: big title alone, then the first card arriving from below.
- Mid scroll: a pile of 2–3 cards stepping down-right, each slightly tilted, title partly hidden.
- Late scroll: all cards piled; phone pile fits inside the viewport.
- Reduced motion: title above a wrapping row of cards.
- No console errors, no horizontal overflow.
