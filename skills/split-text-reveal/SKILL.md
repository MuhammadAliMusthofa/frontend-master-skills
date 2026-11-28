---
name: split-text-reveal
description: A heading split into lines, words or characters, each rising out of its own clipping mask with a staggered expo ease when the heading scrolls into view. Use for hero headlines, section titles and big statements that should arrive with editorial polish.
disable-model-invocation: true
metadata:
  category: text
  aliases: [line-reveal, word-reveal, char-stagger, masked-text-reveal]
  deps: [none]
  related: [scroll-reveal, text-scramble]
  sources: ["general knowledge"]
  motion-verified: false
  updated: 2026-11-28
---

# split-text-reveal

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

The text is split into units; each unit sits inside an `overflow: hidden` mask and starts pushed down below the mask (`translateY(110%)`), so it is invisible. On reveal, units slide up into place one after another. Lines feel calm and editorial, words punchy, characters playful.

```text
  ┌──────────┐┌───────┐┌──────────┐      mask: inline-block, overflow hidden, padding-bottom .1em
  │  Motion  ││ that  ││  reads   │ ←    inner: translateY(110%) → 0, .9s cubic-bezier(.16,1,.3,1)
  └──────────┘└───────┘└──────────┘      stagger: lines 120ms · words 60ms · chars 18ms
```

## When to use / when not

- Use: one or two key headings per page, hero statements, quotes.
- Avoid: every heading on the page (loses impact), body text, text that wraps very differently per viewport in `lines` mode without re-splitting.

## The numbers

| Property | Value | Source |
|---|---|---|
| hidden | inner `translateY(110%)` (optional `rotate(4deg)`) | (estimated) |
| shown | `transform: none` | (estimated) |
| duration / ease | `.9s cubic-bezier(.16,1,.3,1)` | (estimated) |
| stagger | lines 120ms · words 60ms · chars 18ms | (estimated) |
| mask | `display: inline-block; overflow: hidden; vertical-align: top; padding-bottom: .1em` (descenders) | (estimated) |
| trigger | once, IntersectionObserver threshold .3 | (estimated) |
| lines mode | re-split on resize (debounced 150ms) by grouping words by `offsetTop` | (estimated) |

## Recipe

1. Keep the original text in `aria-label`; render split units `aria-hidden`.
2. Words: split on spaces, keep the spaces between masks. Chars: split each word into characters inside a word wrapper (so words never break mid-line). Lines: split into words first, measure `offsetTop`, group into lines, wrap each line.
3. Set `transition-delay: index · stagger` on each inner unit.
4. Add the "in" class when the element intersects.

## React / Next.js + Tailwind

```tsx
"use client";
import { useEffect, useRef, useState } from "react";

type Mode = "words" | "chars";
const STAGGER = { words: 60, chars: 18 };

export default function SplitTextReveal({ text = "Motion that reads like language", mode = "words" }: { text?: string; mode?: Mode }) {
  const el = useRef<HTMLHeadingElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el.current!);
    return () => io.disconnect();
  }, []);

  let i = 0;
  const unit = (content: string, key: string) => (
    <span key={key} className="inline-block overflow-hidden pb-[.1em] align-top">
      <span className="inline-block transition-transform duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none"
        style={{ transform: shown ? "none" : "translateY(110%)", transitionDelay: `${i++ * STAGGER[mode]}ms` }}>{content}</span>
    </span>
  );
  const words = text.split(" ");
  return (
    <section className="grid min-h-[70vh] place-items-center bg-black px-6 text-white">
      <h2 ref={el} aria-label={text} className="max-w-5xl text-center text-[clamp(2.25rem,7vw,6.5rem)] font-black uppercase leading-[1.05]">
        <span aria-hidden="true">
          {words.map((w, wi) => (
            <span key={wi} className="inline-block whitespace-nowrap">
              {mode === "chars" ? [...w].map((c, ci) => unit(c, `${wi}-${ci}`)) : unit(w, `${wi}`)}
              {wi < words.length - 1 ? " " : ""}
            </span>
          ))}
        </span>
      </h2>
    </section>
  );
}
```

## Vanilla HTML/CSS/JS

Full demo: `code/split-text-reveal.html` (`split(el, mode)` for `[data-split="lines|words|chars"]`, including the lines mode with re-split on resize). Core CSS:

```css
.mask{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.1em}
.mask>span{display:inline-block;transform:translateY(110%);transition:transform .9s cubic-bezier(.16,1,.3,1);transition-delay:calc(var(--i)*var(--stagger))}
.is-in .mask>span{transform:none}
@media (prefers-reduced-motion:reduce){.mask>span{transform:none;transition:none}}
```

## Accessibility & reduced motion

- `aria-label` holds the full text; split spans are `aria-hidden`, so screen readers read it once, normally.
- Reduced motion: text shown in place immediately (or a plain `.4s` fade).
- Text stays visible if JS fails: only hide units after JS has split them.

## Mobile & performance

- `lines` mode must re-split when the width changes; `words`/`chars` reflow naturally.
- Keep char mode to short headings (each char is two elements).
- Only `transform` animates; the masks prevent layout shift.

## Variants

- **gsap-splittext** — GSAP's SplitText (free since GSAP 3.13) with `gsap.from(split.words, { yPercent: 110, stagger: .06, duration: .9, ease: "expo.out" })`; deps then `[gsap]`.
- **rotate-in** — add `rotate(4deg)` to the hidden state with `transform-origin: 0 100%` for a tilted rise.
- **on-scroll-scrub** — tie each unit's progress to scroll position instead of a one-shot transition.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- split-text-reveal
npm run shoot -- .preview/split-text-reveal.html --out .shots/split-text-reveal --sizes 1440x900,390x844 --scroll 0,900 --wait 1400
```

Expect:
- The headline in view is fully revealed; letters with descenders are not clipped.
- At 390 the words wrap onto several lines without breaking inside a word and without horizontal overflow.
- No console errors.
