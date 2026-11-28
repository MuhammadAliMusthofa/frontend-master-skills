---
name: animated-counter
description: Numbers that count up from zero to their value with a fast-then-settling expo ease when they scroll into view, with locale formatting, prefix/suffix and no layout jitter. Use for stats rows, KPI highlights, "by the numbers" sections and pricing savings.
disable-model-invocation: true
metadata:
  category: text
  aliases: [count-up, number-ticker, stat-counter]
  deps: [none]
  related: [hex-prism-carousel]
  sources: ["general knowledge"]
  motion-verified: false
  updated: 2026-11-28
---

# animated-counter

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

When the stat is half visible, its number animates from 0 to the target over 1.8s using expo-out, so it races up and then slows into the final value. Each frame's value is formatted with `Intl.NumberFormat` (separators, decimals) and wrapped with a prefix/suffix. Tabular figures and a reserved width keep the layout from jumping.

```text
  0 ──► 9,812 ──► 12,103 ──► 12,480+        value = target · (1 − 2^(−10t)),  t: 0 → 1 over 1.8s
  ▲ fast              slow ▲                 Intl.NumberFormat · tabular-nums · min-width in ch
```

## When to use / when not

- Use: 2–4 headline numbers, KPI rows, impact sections.
- Avoid: precise data tables, numbers users compare closely while they animate, values that change live (use a ticker instead).

## The numbers

| Property | Value | Source |
|---|---|---|
| duration | 1.8s | (estimated) |
| easing | expo-out `1 − 2^(−10t)` (exactly 1 at t = 1) | (estimated) |
| trigger | once, IntersectionObserver threshold .5 | (estimated) |
| format | `Intl.NumberFormat(locale, { maximumFractionDigits: d, minimumFractionDigits: d })`, d = decimals of the target | (estimated) |
| layout | `font-variant-numeric: tabular-nums`; `min-width` = final string length in `ch` | (estimated) |

## Recipe

1. Element with the final value in `aria-label` and the animated number `aria-hidden`.
2. Pre-compute the final formatted string; set `min-width: <length>ch` so the box never resizes.
3. On intersect: rAF from `t0`; `t = min(1, elapsed / 1800)`; `v = target · (t === 1 ? 1 : 1 − 2^(−10t))`; render `prefix + format(v) + suffix`.
4. Render the exact target on the last frame.

## React / Next.js + Tailwind

```tsx
"use client";
import { useEffect, useRef, useState } from "react";

type Stat = { value: number; prefix?: string; suffix?: string; label: string; locale?: string };
const DEMO: Stat[] = [
  { value: 12480, suffix: "+", label: "Projects shipped" },
  { value: 98.6, suffix: "%", label: "Uptime" },
  { value: 4.9, prefix: "★ ", label: "Average rating" },
];

function Counter({ value, prefix = "", suffix = "", label, locale = "en-US" }: Stat) {
  const el = useRef<HTMLDivElement>(null);
  const decimals = (String(value).split(".")[1] ?? "").length;
  // explicit locale: with SSR, `undefined` formats with the server's locale and then the browser's → hydration error
  const fmt = new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const final = `${prefix}${fmt.format(value)}${suffix}`;
  const [shown, setShown] = useState(`${prefix}${fmt.format(0)}${suffix}`);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(final); return; }
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const frame = (now: number) => {
        const t = Math.min(1, (now - t0) / 1800);
        const v = value * (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
        setShown(`${prefix}${fmt.format(v)}${suffix}`);
        if (t < 1) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    }, { threshold: 0.5 });
    io.observe(el.current!);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <div ref={el} aria-label={`${final} ${label}`} className="text-center">
      <div aria-hidden="true" className="inline-block text-[clamp(2.25rem,5.5vw,5rem)] font-black tabular-nums leading-none" style={{ minWidth: `${final.length}ch` }}>{shown}</div>
      <p aria-hidden="true" className="mt-2 text-sm uppercase tracking-widest text-white/60">{label}</p>
    </div>
  );
}

export default function AnimatedCounter({ stats = DEMO }: { stats?: Stat[] }) {
  return (
    <section className="grid min-h-[60vh] place-items-center bg-black px-6 py-20 text-white">
      <div className="grid w-full max-w-5xl gap-12 sm:grid-cols-3">{stats.map(s => <Counter key={s.label} {...s} />)}</div>
    </section>
  );
}
```

## Vanilla HTML/CSS/JS

Full demo: `code/animated-counter.html` (`data-count="12480" data-prefix="" data-suffix="+"`). Core:

```js
const t = Math.min(1, (now - t0) / 1800);
const v = target * (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
num.textContent = prefix + fmt.format(v) + suffix;
```

## Accessibility & reduced motion

- `aria-label` holds the final value and label; the counting digits are `aria-hidden` (no live region — announcing every frame is noise).
- Reduced motion: final value immediately.
- Do not rely on the animation to convey meaning; the final number must make sense on its own.

## Mobile & performance

- Stack stats vertically below 640px; keep the reserved width so lines do not wrap mid-count.
- **SSR gotcha (Next.js):** always pass an explicit locale to `Intl.NumberFormat` (`"en-US"`, or the page's locale). With `undefined`, the server formats with its own locale and the browser with the user's, so the first render differs and React throws a hydration error (#418).
- One rAF per counter for 1.8s, once; negligible.

## Variants

- **odometer** — each digit is a vertical strip of 0–9 that rolls to its value (`translateY(-n × 10%)`), staggered right-to-left.
- **compact** — `Intl.NumberFormat(locale, { notation: "compact" })` for "12K".

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- animated-counter
npm run shoot -- .preview/animated-counter.html --out .shots/animated-counter --sizes 1440x900,390x844 --scroll 0 --wait 2500
```

Expect:
- Final values shown with separators and suffixes (e.g. "12,480+", "98.6%", "★ 4.9").
- 390: stats stacked, no horizontal overflow; no console errors.
