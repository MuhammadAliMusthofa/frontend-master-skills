---
name: curtain-preloader
description: A full-screen dark intro that flashes a sequence of greeting words one after another, then lifts away like a curtain with a curved bottom edge that flattens as it leaves, while the page content rises into place in a stagger. Use for portfolio and agency first loads, product launches and any site whose first impression should feel staged.
disable-model-invocation: true
metadata:
  category: motion
  aliases: [intro-loader, greeting-loader, curtain-reveal]
  deps: [none]
  related: [curved-section-edge, split-text-reveal, scroll-reveal]
  sources: ["https://dennissnellenberg.com (studied 2026-11)"]
  motion-verified: true
  updated: 2026-11-30
---

# curtain-preloader

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

On load a dark layer covers the page. A small word ("• Hello") fades and rises in, then swaps every 150ms through greetings in other languages. After the last word the layer slides up out of the viewport. Its bottom edge is not straight: a very wide oval hangs below it, so the edge bulges down in a soft curve that shrinks to flat while the layer leaves. Underneath, the hero's lines rise from below with a long expo ease, 70ms apart.

```text
 t 0      .5s           .9s → +150ms per word        exit (≈ 2.6s)
 ┌──────────────┐   ┌──────────────┐   ┌──────────────┐ ↑ translateY(−100%) .8s
 │              │   │   • Hello    │   │   • Hola     │ ↑ curve 10vh → 0  1s
 │              │   │   (rises)    │   │   • Ciao …   │   content y → 0  1.5s expo, 70ms stagger
 └──────╮╭──────┘   └──────╮╭──────┘   ╰──────────────╯
         ╰ oval bulge (10vh)
```

## When to use / when not

- Use: first visit of a portfolio, studio or launch page; route-change transitions (shorter: one word, the page name).
- Avoid: every navigation of an app, e-commerce or docs (it delays content); sites where LCP matters more than theatre — keep it under ~2.5s.

## The numbers

| Property | Value | Source |
|---|---|---|
| word in | opacity `0 → 1`, rise 50px, `.8s` power4.out (≈ `cubic-bezier(.22,1,.36,1)`), delay `.5s` | (measured) |
| word cycle | each word shown 150ms (`stagger .15`), cycle starts .4s before the rise ends | (measured) |
| exit | layer `top: 0 → -100%` (use `translateY(-100%)`), `.8s` power4.inOut (≈ `cubic-bezier(.83,0,.17,1)`), delay `.2s` after the last word | (measured) |
| curve | wrapper height `10vh` (`5vh` ≤ 540px) `→ 0`, `1s` power4.inOut, starting with the exit | (measured) |
| curve shape | oval `width 150%; height 745%; left 50%; border-radius 50%; transform: translate(-50%, -86.666%)` in an `overflow: hidden` wrapper | (measured) |
| words out | opacity `→ 0`, `.3s` linear, with the exit | (measured) |
| content in | `y → 0`, `1.5s` expo.out (≈ `cubic-bezier(.16,1,.3,1)`), stagger `.07s`, starting with the exit | (measured) |
| content start offset | `translateY(20vh)` | (estimated) |
| during | `cursor: wait`, page scroll stopped | (measured) |

## Recipe

1. Fixed full-screen layer (top z-index) containing a centred word label and, at its bottom, the curve wrapper (`position: absolute; bottom: 0; transform: translateY(99%)`) holding the oval in the layer's colour.
2. Hero lines to reveal get a `data-once-in` marker and start offset; with JS disabled nothing is hidden.
3. Run the timeline with the Web Animations API (`el.animate`, `fill: 'both'`): word in → swap words on a 150ms timer → exit layer + flatten curve + fade words + stagger content, all starting together.
4. Lock scroll (`overflow: hidden` on `html`) and set `cursor: wait` until the exit starts; remove the layer (or `visibility: hidden`) when done.
5. Optional: run once per session (`sessionStorage`).

## React / Next.js + Tailwind

```tsx
"use client";
import { useCallback, useEffect, useRef, useState } from "react";

const WORDS = ["Hello", "Bonjour", "Hola", "Ciao", "Hallo", "Olá", "Halo", "Hej", "Merhaba"];
const OUT = "cubic-bezier(.22,1,.36,1)", INOUT = "cubic-bezier(.83,0,.17,1)", EXPO = "cubic-bezier(.16,1,.3,1)";
type Props = { words?: string[]; color?: string };

export default function CurtainPreloader({ words = WORDS, color = "#141516" }: Props) {
  const layer = useRef<HTMLDivElement>(null);
  const curve = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLParagraphElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [word, setWord] = useState(words[0]);
  const [done, setDone] = useState(false);

  const run = useCallback(() => {
    const L = layer.current, C = curve.current, W = label.current, M = content.current;
    if (!L || !C || !W || !M) return () => {};
    const items = [...M.querySelectorAll<HTMLElement>("[data-once-in]")];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setDone(true); return () => {}; }
    setDone(false); setWord(words[0]);
    const html = document.documentElement;
    html.style.overflow = "hidden"; html.style.cursor = "wait";
    const curveH = innerWidth > 540 ? "10vh" : "5vh";
    const timers: number[] = [];
    const anims: Animation[] = [];
    anims.push(W.animate([{ opacity: 0, transform: "translate(-50%, calc(-50% + 50px))" }, { opacity: 1, transform: "translate(-50%, -50%)" }], { duration: 800, delay: 500, easing: OUT, fill: "both" }));
    words.forEach((w, i) => timers.push(window.setTimeout(() => setWord(w), 900 + i * 150)));
    const exit = 900 + words.length * 150 + 200;
    anims.push(L.animate([{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }], { duration: 800, delay: exit, easing: INOUT, fill: "both" }));
    anims.push(C.animate([{ height: curveH }, { height: "0vh" }], { duration: 1000, delay: exit, easing: INOUT, fill: "both" }));
    anims.push(W.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: exit, easing: "linear", fill: "forwards" }));
    items.forEach((el, i) => anims.push(el.animate([{ transform: "translateY(20vh)" }, { transform: "none" }], { duration: 1500, delay: exit + i * 70, easing: EXPO, fill: "both" })));
    timers.push(window.setTimeout(() => { html.style.overflow = ""; html.style.cursor = ""; }, exit));
    timers.push(window.setTimeout(() => setDone(true), exit + 1000));
    return () => { timers.forEach(clearTimeout); anims.forEach(a => a.cancel()); html.style.overflow = ""; html.style.cursor = ""; };
  }, [words]);

  useEffect(() => run(), [run]);

  return (
    <div className="min-h-screen bg-[#e9e9e6] font-sans text-[#141516]">
      <div ref={layer} aria-hidden className={`fixed inset-0 z-50 ${done ? "invisible" : ""}`} style={{ background: color }}>
        <p ref={label} style={{ transform: "translate(-50%, -50%)" }} className="absolute left-1/2 top-1/2 m-0 whitespace-nowrap text-[clamp(28px,4vw,52px)] text-white opacity-0">
          <span className="mr-3 inline-block align-middle text-[.5em]">●</span>{word}
        </p>
        <div ref={curve} className="absolute bottom-0 left-0 w-full translate-y-[99%] overflow-hidden" style={{ height: 0 }}>
          <div className="absolute left-1/2 h-[745%] w-[150%] rounded-[50%]" style={{ background: color, transform: "translate(-50%, -86.666%)" }} />
        </div>
      </div>
      <main ref={content} className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center gap-4 overflow-hidden px-8">
        <p data-once-in className="text-sm uppercase tracking-widest opacity-60">Freelance designer & developer</p>
        <h1 data-once-in className="text-[clamp(48px,9vw,140px)] font-medium leading-[.95]">Making the web</h1>
        <h1 data-once-in className="text-[clamp(48px,9vw,140px)] font-medium leading-[.95]">feel staged.</h1>
        <button data-once-in onClick={() => run()} className="mt-6 w-fit rounded-full border border-current px-6 py-3 text-sm">Replay intro</button>
      </main>
    </div>
  );
}
```

## Vanilla HTML/CSS/JS

Full demo: `code/curtain-preloader.html` (same timeline with `el.animate`, scroll lock, replay button, reduced-motion skip).

## Accessibility & reduced motion

- `prefers-reduced-motion: reduce`: skip the intro entirely; content is visible immediately with no offset.
- The layer is `aria-hidden`; keep the real page in the DOM underneath so screen readers are not blocked. Set `aria-busy="true"` on `main` during the intro if it lasts > 1s.
- Never trap focus in the intro; scroll lock lasts only until the exit starts (~2.5s).
- Greeting words are decorative — do not put essential information in them.

## Mobile & performance

- ≤ 540px: curve height 5vh. Same timing.
- Cost: a handful of WAAPI animations; the curve animates `height` of a small wrapper only (cheap). Do not block LCP image loading behind the intro — start loading immediately, the intro just covers it.
- Run once per session on content sites (`sessionStorage.setItem('intro', '1')`).

## Variants

- **route-transition** — on navigation: curve wrapper on the *top* (`scale(1,-1)`, `translateY(-99%)`) grows 0 → 10vh while the layer slides in from below (.4s power4.in), shows the page name, then exits up as above.
- **single-word** — one word (brand or page title), exit after 600ms.
- **counter** — replace words with a 0 → 100 percentage counter tied to real asset loading.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- curtain-preloader
npm run shoot -- .preview/curtain-preloader.html --out .shots/curtain-preloader-early --sizes 1440x900,390x844 --scroll 0 --wait 100
npm run shoot -- .preview/curtain-preloader.html --out .shots/curtain-preloader-exit --sizes 1440x900 --scroll 0 --wait 1650
npm run shoot -- .preview/curtain-preloader.html --out .shots/curtain-preloader-done --sizes 1440x900,390x844 --scroll 0 --wait 3000
npm run shoot -- .preview/curtain-preloader.html --out .shots/curtain-preloader-rm --sizes 1440x900 --scroll 0 --reduced-motion
```

Expect:
- Early: dark screen with a single greeting word centred.
- Exit: words gone, the dark layer lifting with a curved (bulging) bottom edge over the light page (exact frame varies with load time).
- Done: hero fully visible, no layer.
- Reduced motion: hero visible immediately.
- No console errors, no horizontal overflow.
