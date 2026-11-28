---
name: scroll-reveal
description: Elements fade and move into place as they enter the viewport — fade-up, scale-up or slide-in presets with stagger — and replay when scrolled back past from below. Use for headings, copy, cards and rows on any scrolling page.
disable-model-invocation: true
metadata:
  category: scroll
  aliases: [reveal-on-scroll, fade-up, waypoint]
  deps: [none]
  related: [scroll-scrub-stage]
  sources: ["https://leonardo.ai (studied 2026-11)", "frontend-leonardo-ai skill"]
  motion-verified: true
  updated: 2026-11-28
---

# scroll-reveal

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

Content starts slightly offset and transparent; when it scrolls into view it eases to its resting place. Three presets cover almost everything: **up** (text), **scale** (buttons, cards rising from below) and **right** (horizontal rows sliding in). Siblings stagger. Elements re-hide only when they drop back *below* the viewport, so scrolling up past them and down again replays the entrance, but nothing vanishes while you read further down.

```text
hidden ──(enters viewport, −8% bottom margin)──► shown
  up:    translateY(4rem)              opacity 0 → 1  (.9s)
  scale: translateY(120px) scale(.8)   transform → none (1.1s expo-out)
  right: translateX(12.5rem)           stagger 80ms per sibling
shown ──(leaves through the bottom only)──► hidden again
```

## When to use / when not

- Use: section headings, paragraphs, CTAs, card grids, case-study rows.
- Avoid: above-the-fold hero text (show it immediately), long lists where every item animates (reveal the group, not 50 items), form fields.

## The numbers

| Property | Value | Source |
|---|---|---|
| up | `translateY(4rem)` | (measured) |
| scale | `translateY(120px) scale(.8)`, `transform-origin: 50% 0` | (measured) |
| right | `translateX(12.5rem)` | (measured) |
| timing | `opacity .9s`, `transform 1.1s`, easing `cubic-bezier(.16,1,.3,1)` | (measured) |
| stagger | `calc(var(--i) * 80ms)` | (measured) |
| trigger | IntersectionObserver `rootMargin: '0px 0px -8% 0px'` | (measured) |
| re-hide | only when `entry.boundingClientRect.top > 0` (element is below) | (measured) |
| role mapping | headings/paragraphs → up · buttons/cards → scale · horizontal rows → right | (measured) |

## Recipe

1. Mark elements with `data-reveal="up|scale|right"` and siblings with `style="--i:0..n"`.
2. Hide them only once JS runs (add a `js` class on `<html>` first), so content stays visible without JS.
3. One IntersectionObserver for the page: on intersect add `is-in`; on leave, remove it only if the element is below the viewport.
4. Under reduced motion, skip hiding entirely.

## React / Next.js + Tailwind

```tsx
"use client";
import { useEffect, useRef, type ReactNode } from "react";

type Preset = "up" | "scale" | "right";
const HIDDEN: Record<Preset, string> = { up: "translateY(4rem)", scale: "translateY(120px) scale(.8)", right: "translateX(12.5rem)" };
const EASE = "cubic-bezier(.16,1,.3,1)";

export function Reveal({ preset = "up", index = 0, children }: { preset?: Preset; index?: number; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hide = () => { el.style.opacity = "0"; el.style.transform = HIDDEN[preset]; };
    const show = () => { el.style.opacity = "1"; el.style.transform = "none"; };
    el.style.transformOrigin = preset === "scale" ? "50% 0" : "";
    hide();
    void el.offsetWidth;
    el.style.transition = `opacity .9s ${EASE} ${index * 80}ms, transform 1.1s ${EASE} ${index * 80}ms`;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) show();
      else if (e.boundingClientRect.top > 0) hide();
    }, { rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [preset, index]);
  return <div ref={ref}>{children}</div>;
}

export default function ScrollReveal({ preset = "up", children }: { preset?: Preset; children?: ReactNode }) {
  if (children) return <Reveal preset={preset}>{children}</Reveal>;
  const demo: Preset[] = ["up", "up", "scale", "scale", "right", "right"];
  return (
    <main className="overflow-x-clip bg-black px-6 py-[40vh] text-white">
      <div className="mx-auto grid max-w-3xl gap-10">
        {demo.map((p, i) => (
          <Reveal key={i} preset={p} index={i % 2}>
            <div className="rounded-2xl border border-white/10 p-8" style={{ background: `hsl(${250 + i * 18} 50% 14%)` }}>
              <p className="text-sm text-white/50">preset</p>
              <p className="text-3xl font-bold">{p}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </main>
  );
}
```

## Vanilla HTML/CSS/JS

Full demo: `code/scroll-reveal.html`. Core:

```css
.js [data-reveal]{opacity:0;transition:opacity .9s cubic-bezier(.16,1,.3,1),transform 1.1s cubic-bezier(.16,1,.3,1);transition-delay:calc(var(--i,0)*80ms)}
.js [data-reveal="up"]{transform:translateY(4rem)}
.js [data-reveal="scale"]{transform:translateY(120px) scale(.8);transform-origin:50% 0}
.js [data-reveal="right"]{transform:translateX(12.5rem)}
.js [data-reveal].is-in{opacity:1;transform:none}
@media (prefers-reduced-motion: reduce){.js [data-reveal]{opacity:1;transform:none;transition:none}}
```

## Accessibility & reduced motion

- Reduced motion: elements are visible from the start, no transform, no transition.
- Content is never hidden without JS (the `js` class gate in vanilla; SSR output is visible in React until the effect runs).
- Do not delay interactive elements so long that keyboard focus lands on invisible content: keep stagger chains short (≤ 6 × 80ms).

## Mobile & performance

- Same presets on phones, but `right` should not cause horizontal overflow: clip the section (`overflow-x: clip`) or use `up` below 768px.
- One shared IntersectionObserver for all elements (React: one per element is fine for dozens; for hundreds, share one).
- Only `opacity` and `transform` transition.

## Variants

- **gsap** — `gsap.from(el, { y: '4rem', opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', toggleActions: 'play none none reverse' } })` — `reverse` on leave-back reproduces "re-hide only below".
- **once** — never re-hide (disconnect after the first intersection) for long reading pages.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- scroll-reveal
npm run shoot -- .preview/scroll-reveal.html --out .shots/scroll-reveal --sizes 1440x900,390x844 --scroll 0,900
npm run shoot -- .preview/scroll-reveal.html --out .shots/scroll-reveal-rm --sizes 1440x900 --scroll 900 --reduced-motion
```

Expect:
- scroll0: items in view are shown, items further down are hidden (offset/transparent).
- scroll900: the items now in view are revealed.
- reduced motion: every item visible, no offset.
- No console errors, no horizontal overflow (the `right` preset is clipped).
