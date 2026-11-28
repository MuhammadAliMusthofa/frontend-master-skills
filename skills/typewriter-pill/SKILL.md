---
name: typewriter-pill
description: A translucent glass pill floating over media that types a prompt letter by letter with a blinking caret, holds, deletes and types the next one, running only while visible. Use to show example AI prompts, search queries or commands over a product visual.
disable-model-invocation: true
metadata:
  category: text
  aliases: [typing-prompt, typewriter-text, prompt-typer]
  deps: [none]
  related: [focus-scale-rows]
  sources: ["https://leonardo.ai (studied 2026-11)", "frontend-leonardo-ai skill"]
  motion-verified: true
  updated: 2026-11-28
---

# typewriter-pill

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

A frosted pill centred near the bottom of an image or video. Text types in at a steady pace, a thin caret blinks after it, the finished line holds for a moment, then deletes faster than it typed and the next prompt begins. It starts when it scrolls into view and stops when it leaves.

```text
 ┌──────────────── media ────────────────┐
 │                                        │
 │     ╭──────────────────────────────╮   │   type 45ms/char → hold 1.6s →
 │     │ a neon koi in a rainy mark▍  │   │   delete 25ms/char → gap 400ms → next
 │     ╰──────────────────────────────╯   │   pill: blur(10px), rgb(0 0 0/.25), 1px white/.45
 └────────────────────────────────────────┘
```

## When to use / when not

- Use: AI/generative product visuals, search or command palettes in a hero, "try asking…" hints.
- Avoid: essential copy (readers cannot control the pace), more than one pill in view at once, long sentences (keep < 60 chars).

## The numbers

| Property | Value | Source |
|---|---|---|
| timing | type 45ms/char, hold 1.6s, delete 25ms/char, 400ms gap | (measured) |
| caret | `2px × 1em`, `animation: blink 1s steps(1) infinite` (`50% { opacity: 0 }`) | (measured) |
| pill | `padding: 1rem 1.6rem; border-radius: 1.25rem; border: 1px solid rgb(255 255 255/.45); background: rgb(0 0 0/.25); backdrop-filter: blur(10px)` | (measured) |
| type | ~28px design size, `white-space: nowrap` | (measured) |
| position | absolute, `left: 50%; bottom: 12%; translate: -50% 0` | (measured) |
| lifecycle | start/stop with IntersectionObserver | (measured) |

## Recipe

1. Media container (`position: relative`) > pill > `span.text` + `span.caret`.
2. A `setTimeout` loop: add or remove one character, choose the next delay (45 / 25 / 1600 / 400ms), advance to the next prompt after deleting.
3. IntersectionObserver starts the loop on enter and clears the timer on leave.
4. Expose the full current prompt to assistive tech; hide the animated characters.

## React / Next.js + Tailwind

```tsx
"use client";
import { useEffect, useRef, useState } from "react";

const DEMO = ["a neon koi in a rainy night market", "brutalist library carved into a cliff", "paper-cut forest at golden hour"];

export default function TypewriterPill({ prompts = DEMO }: { prompts?: string[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  const [line, setLine] = useState(0);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let li = 0, ci = 0, del = false, timer = 0, running = false;
    const tick = () => {
      if (reduced) { setText(prompts[li]); setLine(li); li = (li + 1) % prompts.length; timer = window.setTimeout(tick, 3000); return; }
      const full = prompts[li];
      ci += del ? -1 : 1;
      setText(full.slice(0, ci)); setLine(li);
      let wait = del ? 25 : 45;
      if (!del && ci === full.length) { del = true; wait = 1600; }
      else if (del && ci === 0) { del = false; li = (li + 1) % prompts.length; wait = 400; }
      timer = window.setTimeout(tick, wait);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) { running = true; tick(); }
      else if (!e.isIntersecting && running) { running = false; clearTimeout(timer); }
    });
    io.observe(box.current!);
    return () => { io.disconnect(); clearTimeout(timer); };
  }, [prompts]);

  return (
    <section className="bg-black px-[4vw] py-16">
      <div ref={box} className="relative h-[70vh] overflow-hidden rounded-[2rem]"
        style={{ background: "radial-gradient(circle at 30% 30%, #ff3386, #2a0d3a 55%, #000)" }}>
        <p aria-label={prompts[line]}
          className="absolute bottom-[12%] left-1/2 m-0 max-w-[90%] -translate-x-1/2 overflow-hidden text-ellipsis whitespace-nowrap rounded-[1.25rem] border border-white/45 bg-black/25 px-[1.6rem] py-4 text-[clamp(1rem,2vw,1.75rem)] text-white backdrop-blur-[10px]">
          <span aria-hidden="true">{text}</span>
          <span aria-hidden="true" className="ml-0.5 inline-block h-[1em] w-0.5 translate-y-[.15em] bg-white motion-safe:animate-[tw-blink_1s_steps(1)_infinite]" />
        </p>
        <style>{`@keyframes tw-blink{50%{opacity:0}}`}</style>
      </div>
    </section>
  );
}
```

## Vanilla HTML/CSS/JS

Full demo: `code/typewriter-pill.html` (`data-typewriter='["…","…"]'` on the text span). Core:

```css
.prompt-pill{position:absolute;left:50%;bottom:12%;translate:-50% 0;max-width:90%;padding:1rem 1.6rem;border-radius:1.25rem;
  border:1px solid rgb(255 255 255/.45);background:rgb(0 0 0/.25);backdrop-filter:blur(10px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.caret{display:inline-block;width:2px;height:1em;background:#fff;animation:blink 1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
```

## Accessibility & reduced motion

- The full prompt is in the pill's `aria-label`; the animated text and caret are `aria-hidden` (screen readers would otherwise hear every keystroke).
- Reduced motion: show each full prompt, swap every 3s, caret does not blink.
- Do not autoplay more than one typewriter at a time.

## Mobile & performance

- On phones keep `white-space: nowrap` with `max-width: 90%` and `text-overflow: ellipsis` so the pill never overflows; shorter prompts work best.
- Timers stop off-screen; the pill's `backdrop-filter` is small enough to be cheap.

## Variants

- **search-bar** — style the pill as an input (icon left, submit chip right) for a "type your idea" hero.
- **scramble-in** — reveal each prompt with `text-scramble` instead of typing.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- typewriter-pill
npm run shoot -- .preview/typewriter-pill.html --out .shots/typewriter-pill --sizes 1440x900,390x844 --scroll 0 --wait 1500
```

Expect:
- A partially or fully typed prompt with a caret inside the frosted pill near the bottom of the media.
- 390: the pill fits (may end in an ellipsis); no horizontal overflow.
- No console errors.
