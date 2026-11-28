---
name: scroll-scrub-stage
description: A tall section with a sticky full-screen stage whose animation is scrubbed by scroll progress 0→1, split into sub-ranges for each tween, with a static fallback on small screens. Use for scroll storytelling, pinned hero sequences and any "scroll drives the timeline" effect.
disable-model-invocation: true
metadata:
  category: scroll
  aliases: [sticky-timeline, pinned-section, scroll-scrub]
  deps: [none]
  related: [smooth-scroll, scroll-reveal]
  sources: ["https://leonardo.ai (studied 2026-11)", "frontend-leonardo-ai skill"]
  motion-verified: true
  updated: 2026-11-28
---

# scroll-scrub-stage

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

The section is three screens tall; its child is `position: sticky` and exactly one screen tall, so it stays pinned while you scroll through the section. Scroll position inside the section becomes a progress value `p` from 0 to 1, and every animation on the stage is a pure function of `p` (or of a sub-range of it). Scrolling back plays it in reverse.

```text
section (300dvh) ┌──────────────┐ ← top: p = 0
                 │ ┌──────────┐ │
                 │ │  stage   │ │  sticky, 100dvh — pinned while p goes 0 → 1
                 │ └──────────┘ │
                 │              │
                 └──────────────┘ ← bottom − 100dvh: p = 1
tween A: a = clamp((p − 0) / .5)    tween B: b = clamp((p − .5) / .5)
```

## When to use / when not

- Use: hero sequences, product reveals, step-by-step stories, any choreography the reader controls.
- Avoid: essential content that must be read without scrolling exactly (put it outside the stage), and pinning on phones (use the static mode).

## The numbers

| Property | Value | Source |
|---|---|---|
| section | `height: 300dvh; position: relative` | (measured) |
| stage | `position: sticky; top: 0; height: 100dvh; overflow: hidden` | (measured) |
| progress | `p = clamp((scrollY − top) / (height − innerHeight))` | (measured) |
| sub-range | `a = clamp((p − start) / (end − start))` | (measured) |
| layout cache | measure `top`/`height` on load, `resize`, `document.fonts.ready`; per frame read only `scrollY` | (measured) |
| static mode | `(max-width: 1023px), (prefers-reduced-motion: reduce)` → `html.is-static`, stage unpinned, updaters return early | (measured) |
| overlap | next section may pull up with `margin-bottom: -35vh` on the hero | (measured) |

## Recipe

1. Markup: `section.pin > div.stage`; the stage holds the animated elements.
2. Measure the section once (and on resize / font load) into a cache: `{ top: rect.top + scrollY, height }`.
3. In the page's single rAF loop: compute `p`, then each tween's sub-range value, and write `transform`/`opacity` directly to element styles.
4. Choreograph by splitting one `p` into ranges instead of stacking several scroll triggers.
5. Static mode: toggle `html.is-static` from a `matchMedia`; CSS unpins the stage (`position: static; height: auto`) and lays content out normally; updaters return early.

## React / Next.js + Tailwind

```tsx
"use client";
import { useEffect, useRef } from "react";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export default function ScrollScrubStage() {
  const pin = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = matchMedia("(max-width: 1023px), (prefers-reduced-motion: reduce)");
    let top = 0, h = 0, raf = 0;
    const measure = () => { const r = pin.current!.getBoundingClientRect(); top = r.top + scrollY; h = r.height; };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (mq.matches) { box.current!.style.transform = ""; bar.current!.style.transform = "scaleX(1)"; return; }
      const p = clamp((scrollY - top) / (h - innerHeight));
      const a = clamp(p / 0.5), b = clamp((p - 0.5) / 0.5);
      box.current!.style.transform = `rotate(${180 * a}deg) scale(${1 + 0.8 * b})`;
      bar.current!.style.transform = `scaleX(${p})`;
    };
    measure();
    document.fonts.ready.then(measure);
    addEventListener("resize", measure);
    mq.addEventListener("change", measure);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", measure); mq.removeEventListener("change", measure); };
  }, []);

  return (
    <div className="bg-black text-white">
      <section ref={pin} className="relative h-[300dvh] max-lg:h-auto motion-reduce:h-auto">
        <div className="sticky top-0 flex h-dvh items-center justify-center overflow-hidden max-lg:static max-lg:h-[70vh] motion-reduce:static motion-reduce:h-[70vh]">
          <p className="absolute top-8 text-sm text-white/60">scroll — progress turns, then grows</p>
          <div ref={box} className="grid h-28 w-56 place-items-center rounded-3xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-3xl font-black tracking-widest">SCRUB</div>
          <div ref={bar} className="absolute bottom-0 left-0 h-1 w-full origin-left bg-white" style={{ transform: "scaleX(0)" }} />
        </div>
      </section>
      <section className="flex h-screen items-center justify-center text-white/60">after the stage</section>
    </div>
  );
}
```

In a real page, share one loop: register each stage's updater with the page engine (see `smooth-scroll`) instead of one rAF per component. Write styles to refs — never put `p` in React state.

## Vanilla HTML/CSS/JS

Full demo: `code/scroll-scrub-stage.html` (engine with `onFrame`, cached `layout` map, `html.is-static`). Core:

```css
.pin{height:300dvh;position:relative}
.pin>.stage{position:sticky;top:0;height:100dvh;overflow:hidden}
html.is-static .pin{height:auto} html.is-static .pin>.stage{position:static;height:70vh}
```

## Accessibility & reduced motion

- Reduced motion uses the static mode: nothing pinned, nothing scrubbed, final state shown.
- Keep real text in the DOM (not baked into canvas/SVG) so it stays readable and selectable when unpinned.
- Do not hide content that only appears mid-scrub; anything important must exist in the static layout too.

## Mobile & performance

- Below 1024px the stage is unpinned: tall pinned sections on phones fight the URL bar resize and feel like being stuck.
- Use `dvh`, not `vh`, for the stage so mobile toolbars do not cause jumps.
- Never call `getBoundingClientRect()` for off-screen sections inside the loop; cache layout and refresh on resize/font load.

## Variants

- **gsap-scrolltrigger** — `gsap.timeline({ scrollTrigger: { trigger: '.pin', start: 'top top', end: 'bottom bottom', scrub: true } })`, place tweens at positions 0–1 with `ease: 'none'`; with Lenis use the gsap-bridge from `smooth-scroll`.
- **css-scroll-timeline** — `animation-timeline: view()` / `scroll()` where supported (Chromium); keep the JS path as fallback.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- scroll-scrub-stage
npm run shoot -- .preview/scroll-scrub-stage.html --out .shots/scroll-scrub-stage --sizes 1440x900,390x844 --scroll 0,900,1800
```

Expect:
- 1440: the "SCRUB" card reads normally at 0, upside down (turned 180°) at 900, upside down and larger at 1800; progress bar grows across shots.
- 390: the stage is not pinned; content stacks normally.
- No console errors, no horizontal overflow.
