---
name: pill-tabs
description: A full-width rounded tab track whose coloured pill indicator slides and resizes under the active tab, cross-fading the panel content. Use for category switchers, "built for X" audience tabs, pricing periods and segmented controls.
disable-model-invocation: true
metadata:
  category: component
  aliases: [segmented-control, sliding-tabs, tab-indicator]
  deps: [none]
  related: [masonry-prompt-cards]
  sources: ["https://leonardo.ai (studied 2026-11)", "frontend-leonardo-ai skill"]
  motion-verified: true
  updated: 2026-11-28
---

# pill-tabs

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

A pill-shaped track holds equal-width tabs. Behind them, one accent-coloured pill moves to the selected tab, matching its width, with a long expo ease. The panel below fades out and back in with the new content.

```text
 ╭────────────────────────────────────────────────────────╮
 │ ╭━━━━━━━━━━╮                                            │
 │ ┃ Artists  ┃  Designers   Marketers   Studios   Teams   │   indicator: translateX(btn.offsetLeft)
 │ ╰━━━━━━━━━━╯ ──────────►                                │              width = btn.offsetWidth
 ╰────────────────────────────────────────────────────────╯   .6s cubic-bezier(.16,1,.3,1)
   panel text cross-fades (opacity .3s)
```

## When to use / when not

- Use: 2–6 mutually exclusive views of the same section, audience switchers, monthly/yearly toggles.
- Avoid: navigation between pages (use links), more than 6 options (use a select or scrolling chips), nested tabs.

## The numbers

| Property | Value | Source |
|---|---|---|
| track | full width, fully round, `1px rgb(255 255 255/.12)` border, `padding: .4rem` | (measured) |
| tabs | equal width (`flex: 1`), weight 700, ~14px, `padding: .9rem 1rem` | (measured) |
| indicator | accent `#6e60ee`, fully round, `transition: transform .6s, width .6s cubic-bezier(.16,1,.3,1)` | (measured) |
| position | `width = btn.offsetWidth`, `transform = translateX(btn.offsetLeft)`; recompute on resize and fonts ready | (measured) |
| panel | text cross-fade `opacity .3s` (fade out, swap at 200ms, fade in) | (measured) |

## Recipe

1. `div[role=tablist].track > span.indicator + button[role=tab] × n`, then `div[role=tabpanel]`.
2. On select: update `aria-selected` / `tabindex`, move the indicator to the button's `offsetLeft`/`offsetWidth`, fade the panel.
3. Keyboard: ArrowLeft/ArrowRight (wrap), Home, End move focus and selection.
4. Re-measure on resize and after fonts load (tab widths change).

## React / Next.js + Tailwind

```tsx
"use client";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";

type Tab = { id: string; label: string; content: string };
const DEMO: Tab[] = [
  { id: "artists", label: "Artists", content: "Sketch, paint and iterate on ideas faster than ever." },
  { id: "designers", label: "Designers", content: "Explore directions and hand off production-ready assets." },
  { id: "marketers", label: "Marketers", content: "Campaign visuals in every format, on brand, on time." },
  { id: "studios", label: "Studios", content: "Pre-visualise scenes and pitch worlds in hours." },
  { id: "teams", label: "Teams", content: "Shared libraries and permissions for everyone." },
];

export default function PillTabs({ tabs = DEMO, onChange }: { tabs?: Tab[]; onChange?: (id: string) => void }) {
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(0);
  const [fading, setFading] = useState(false);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const ind = useRef<HTMLSpanElement>(null);

  const place = useCallback(() => {
    const b = btns.current[active], el = ind.current;
    if (!b || !el) return;
    el.style.width = `${b.offsetWidth}px`;
    el.style.transform = `translateX(${b.offsetLeft}px)`;
    b.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);

  useEffect(() => { place(); addEventListener("resize", place); document.fonts.ready.then(place); return () => removeEventListener("resize", place); }, [place]);

  const select = (i: number) => {
    if (i === active) return;
    setActive(i); onChange?.(tabs[i].id); setFading(true);
    setTimeout(() => { setShown(i); setFading(false); }, 200);
  };
  const onKey = (e: KeyboardEvent) => {
    const n = tabs.length;
    const next = e.key === "ArrowRight" ? (active + 1) % n : e.key === "ArrowLeft" ? (active - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault(); select(next); btns.current[next]?.focus();
  };

  return (
    <section className="bg-black px-[4vw] py-20 text-white">
      <div role="tablist" aria-label="Audience" onKeyDown={onKey}
        className="relative flex overflow-x-auto rounded-full border border-white/12 p-1.5 [scrollbar-width:none]">
        <span ref={ind} aria-hidden="true" className="absolute bottom-1.5 left-0 top-1.5 rounded-full bg-[#6e60ee] transition-[transform,width] duration-[600ms] ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none" />
        {tabs.map((t, i) => (
          <button key={t.id} ref={el => { btns.current[i] = el; }} role="tab" id={`tab-${t.id}`} aria-controls="pill-panel"
            aria-selected={i === active} tabIndex={i === active ? 0 : -1} onClick={() => select(i)}
            className="relative z-10 min-w-max flex-1 rounded-full px-4 py-3.5 text-sm font-bold">{t.label}</button>
        ))}
      </div>
      <p id="pill-panel" role="tabpanel" aria-labelledby={`tab-${tabs[shown].id}`}
        className={`mt-8 text-center text-xl text-white/80 transition-opacity duration-300 ${fading ? "opacity-0" : "opacity-100"}`}>{tabs[shown].content}</p>
    </section>
  );
}
```

## Vanilla HTML/CSS/JS

Full demo: `code/pill-tabs.html`. Core:

```css
.track{position:relative;display:flex;padding:.4rem;border-radius:999px;border:1px solid rgb(255 255 255/.12);overflow-x:auto;scrollbar-width:none}
.indicator{position:absolute;top:.4rem;bottom:.4rem;left:0;width:0;border-radius:999px;background:#6e60ee;transition:transform .6s cubic-bezier(.16,1,.3,1),width .6s cubic-bezier(.16,1,.3,1)}
.tab{position:relative;z-index:1;flex:1;min-width:max-content;padding:.9rem 1rem;border:0;border-radius:999px;background:none;color:#fff;font-weight:700}
```

## Accessibility & reduced motion

- Proper tabs pattern: `role="tablist"` / `role="tab"` with `aria-selected`, `aria-controls`, roving `tabindex`; `role="tabpanel"` labelled by the active tab.
- ArrowLeft/ArrowRight (wrapping), Home and End move focus and selection.
- Reduced motion: the indicator jumps (no transition); the panel swap can stay as a quick fade or be instant.

## Mobile & performance

- Below ~640px the track scrolls horizontally (`overflow-x: auto`, hidden scrollbar, tabs `min-width: max-content`) and the active tab is scrolled into view — never wrap tabs onto two lines.
- Only `transform`/`width` of one element animate; measuring happens on select and resize only.

## Variants

- **underline** — replace the pill with a 2px bar at the bottom of the track (same maths).
- **auto-width** — tabs sized to their labels (`flex: none`) for uneven labels; the indicator still follows `offsetWidth`.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- pill-tabs
npm run shoot -- .preview/pill-tabs.html --out .shots/pill-tabs --sizes 1440x900,390x844 --scroll 0 --click "[role=tab]:nth-of-type(3)"
```

Expect:
- scroll0: the purple pill sits under "Artists".
- click: the pill sits under the third tab and the panel text changed.
- 390: the track scrolls sideways inside itself; the page has no horizontal overflow.
