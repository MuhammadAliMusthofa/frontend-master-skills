---
name: hover-image-follow-list
description: A list of project rows (big title, service on the right, hairline separators) where hovering any row pops up a floating preview window that trails the cursor with soft lag, its image strip sliding to the hovered project, plus a round "View" button that follows slightly faster. Use for portfolio work lists, case-study indexes, article archives and team lists on desktop.
disable-model-invocation: true
metadata:
  category: interaction
  aliases: [floating-image-list, cursor-preview-list, hover-reveal-list]
  deps: [none]
  related: [cursor-follower, magnetic-button, sticky-stack-cards]
  sources: ["https://dennissnellenberg.com (studied 2026-11)"]
  motion-verified: true
  updated: 2026-11-30
---

# hover-image-follow-list

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

One fixed preview window exists for the whole list, holding every project's image stacked vertically. While the pointer is over the list, the window scales in and eases toward the cursor each frame (it lags), and the stack slides so the hovered row's image is the one showing — moving between rows feels like a reel scrolling. A round accent button labelled "View" follows on a faster lag and sits on top. Leaving the list scales everything away.

```text
 ──────────────────────────────────────────────
  Northwind            ┌───────────┐  Design & Dev
 ─────────────────────│  image k  │───────────
  Halo Labs  ←hover   │  ( View ) │  Interaction
 ─────────────────────└───────────┘───────────
  Avalon        window lerp 1/12 · button 1/7 · strip y = −k·100/n % (.6s)
```

## When to use / when not

- Use: lists of 3–12 projects/articles with strong imagery, on desktop pages with plenty of whitespace.
- Avoid: touch-only contexts (show thumbnails inline instead), long lists (> 15 images to preload), rows that are themselves dense with links.

## The numbers

| Property | Value | Source |
|---|---|---|
| follow loop | ticker every `1/120s`: `pos += (mouse − pos) / 12` (window), `/ 7` (button), `/ 6` (label) | (measured) |
| per rAF frame (dt) | `a = 1 − (1 − 1/k)^(dt · 120)` with k = 12 / 7 / 6 | (derived) |
| strip slide | `y: −index · 100 / count %`, `.6s` power2.inOut (≈ `cubic-bezier(.45,0,.55,1)`) | (measured) |
| show/hide | scale `0 ↔ 1` on list enter/leave, `.4s cubic-bezier(.76,0,.24,1)` | (estimated) |
| window | `400 × 320px`, centred on the cursor (`translate(-50%, -50%)`) | (estimated) |
| button | 80px circle, accent fill, white 14px label "View" | (estimated) |
| press | button scales to .9 on `mousedown` | (measured class; estimated value) |
| row hover | title `translateX(-10px)`, service `translateX(10px)`, others dim to opacity .4, `.4s` | (estimated) |
| enable | `(hover: hover) and (pointer: fine)`, width > 540px | (measured breakpoint) |

## Recipe

1. List of `<a>` rows; one fixed `.preview` (pointer-events none) with an inner `.strip` of n images, each 100% of the window height; one fixed `.view` button.
2. `pointermove` on the window stores the mouse; a rAF loop eases the window, button and label positions (`translate3d`) with the dt-corrected factors.
3. Row `pointerenter` → strip `transform: translateY(−k·100/n %)` with the measured transition; list `pointerenter/leave` toggles the scale-in.
4. Disable everything on coarse pointers; rows stay normal links.

## React / Next.js + Tailwind

```tsx
"use client";
import { useEffect, useRef, useState } from "react";

type Row = { title: string; service: string; hue: number };
const DEMO: Row[] = [
  { title: "Northwind", service: "Design & Development", hue: 210 },
  { title: "Halo Labs", service: "Interaction", hue: 330 },
  { title: "Avalon", service: "Brand & Web", hue: 30 },
  { title: "Quartz", service: "Development", hue: 150 },
];
const SHOW = "transform .4s cubic-bezier(.76,0,.24,1)";

export default function HoverImageFollowList({ rows = DEMO, accent = "#455ce9" }: { rows?: Row[]; accent?: string }) {
  const win = useRef<HTMLDivElement>(null), btn = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1), [inside, setInside] = useState(false), [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const ok = matchMedia("(hover: hover) and (pointer: fine)").matches && innerWidth > 540;
    setEnabled(ok); if (!ok) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const m = { x: innerWidth / 2, y: innerHeight / 2 }, w = { ...m }, b = { ...m };
    const onMove = (e: PointerEvent) => { m.x = e.clientX; m.y = e.clientY; };
    let last = performance.now(), raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const f = (k: number) => (reduced ? 1 : 1 - (1 - 1 / k) ** (dt * 120));
      w.x += (m.x - w.x) * f(12); w.y += (m.y - w.y) * f(12);
      b.x += (m.x - b.x) * f(7); b.y += (m.y - b.y) * f(7);
      if (win.current) win.current.style.translate = `${w.x}px ${w.y}px`;
      if (btn.current) btn.current.style.translate = `${b.x}px ${b.y}px`;
      raf = requestAnimationFrame(tick);
    };
    addEventListener("pointermove", onMove); raf = requestAnimationFrame(tick);
    return () => { removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, []);

  const n = rows.length;
  return (
    <main className="min-h-screen bg-[#f2f1ee] px-[8vw] py-[20vh] font-sans text-[#1c1d20]">
      <p className="mb-6 text-xs uppercase tracking-widest opacity-50">Recent work</p>
      <ul onPointerEnter={() => setInside(true)} onPointerLeave={() => { setInside(false); setActive(-1); }} className="border-b border-black/15">
        {rows.map((r, k) => (
          <li key={r.title} onPointerEnter={() => setActive(k)} className="border-t border-black/15">
            <a href="#" className="flex items-center justify-between py-[4.5vh] transition-opacity duration-[400ms]" style={{ opacity: active === -1 || active === k ? 1 : 0.4 }}>
              <span className="text-[clamp(32px,6vw,88px)] font-medium leading-none transition-transform duration-[400ms]" style={{ transform: active === k ? "translateX(-10px)" : "none" }}>{r.title}</span>
              <span className="text-sm transition-transform duration-[400ms]" style={{ transform: active === k ? "translateX(10px)" : "none" }}>{r.service}</span>
            </a>
          </li>
        ))}
      </ul>
      {enabled && (
        <>
          <div ref={win} aria-hidden className="pointer-events-none fixed left-0 top-0 z-40">
            <div className="h-[320px] w-[400px] overflow-hidden" style={{ transform: `translate(-50%,-50%) scale(${inside ? 1 : 0})`, transition: SHOW }}>
              <div className="h-full" style={{ transform: `translateY(${-Math.max(active, 0) * 100}%)`, transition: "transform .6s cubic-bezier(.45,0,.55,1)" }}>
                {rows.map(r => <div key={r.title} className="h-full w-full" style={{ background: `radial-gradient(circle at 30% 30%, hsl(${r.hue} 70% 70%), hsl(${r.hue + 40} 60% 30%))` }} />)}
              </div>
            </div>
          </div>
          <div ref={btn} aria-hidden className="pointer-events-none fixed left-0 top-0 z-50">
            <div className="grid h-20 w-20 place-items-center rounded-full text-sm text-white" style={{ background: accent, transform: `translate(-50%,-50%) scale(${inside ? 1 : 0})`, transition: SHOW }}>View</div>
          </div>
        </>
      )}
      <p className="mt-6 text-xs opacity-50">{n} projects</p>
    </main>
  );
}
```

## Vanilla HTML/CSS/JS

Full demo: `code/hover-image-follow-list.html` (same loop, strip slide, show/hide and row hover; disabled on touch).

## Accessibility & reduced motion

- `prefers-reduced-motion: reduce`: the window and button snap to the cursor (no lag) and the strip still swaps; or disable the preview entirely.
- The preview and button are `aria-hidden` and click-through; rows are ordinary links with their full title, keyboard focus shows a normal focus ring (the preview is pointer-only).
- Do not put information only in the image.

## Mobile & performance

- Coarse pointers / ≤ 540px: no preview; show a small thumbnail inside each row or a grid instead.
- Cost: one rAF loop writing two `translate`s; images preloaded once (n × ~400px). The reference writes `left/top` — `translate` avoids layout.
- Pause the loop when the list is off-screen (IntersectionObserver) on long pages.

## Variants

- **grid-mode** — a toggle switches the list to a tile grid (the reference has list/grid buttons); the preview is disabled in grid mode.
- **bounce** — on every row change add a 400ms `scale(.96 → 1)` "bounce" class to the window.
- **video** — strip items are muted looping videos that play only while visible.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- hover-image-follow-list
npm run shoot -- .preview/hover-image-follow-list.html --out .shots/hover-image-follow-list --sizes 1440x900,390x844 --scroll 0
npm run shoot -- .preview/hover-image-follow-list.html --out .shots/hover-image-follow-list-hover --sizes 1440x900 --scroll 0 --hover "li:nth-child(2) a" --wait 1400
```

Expect:
- Rest: clean list with hairlines, no preview visible.
- Hover row 2: preview window with the second gradient and the round "View" button near the cursor; other rows dimmed.
- Phone: list only, no preview.
- No console errors, no horizontal overflow.
