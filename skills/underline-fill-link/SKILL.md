---
name: underline-fill-link
description: A text link or button whose thin underline is the bottom edge of a hidden solid box; on hover the box's clip opens upward so the underline grows into a full fill behind the text and the label flips to the inverse colour. Use for minimal CTAs, nav links and "learn more" links on editorial or dark pages.
disable-model-invocation: true
metadata:
  category: interaction
  aliases: [underline-to-fill, clip-fill-link, highlight-hover-link]
  deps: [none]
  related: [flicker-hover-link, magnetic-button]
  sources: ["https://davincii.com (studied 2026-11)"]
  motion-verified: true
  updated: 2026-11-30
---

# underline-fill-link

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

The label is rendered twice. The first copy is the normal text. The second copy sits exactly on top, with a solid background and the inverse text colour, padded a little — and clipped with `clip-path: inset(...)` so only a hairline at its very bottom shows, inset by the padding so it lines up with the text. That hairline *is* the underline. On hover the clip opens to `inset(0)`: the fill rises from the underline and covers the label in the inverse colour.

```text
rest:   Join now          hover:  ┌──────────┐
        ‾‾‾‾‾‾‾‾  ← bottom .065em of the box  │ Join now │  (inverse colours)
                                  └──────────┘
clip-path: inset(calc(100% − .065em) .22em 0)  →  inset(0)   .4s cubic-bezier(.24,1,.36,1)
```

## When to use / when not

- Use: primary text CTAs, header links, "all cases", footer links, inline links in large display copy.
- Avoid: long multi-line links (the box covers each line as one block), dense body copy links (use a plain underline).

## The numbers

| Property | Value | Source |
|---|---|---|
| fill box offset | `left: -.22em; top: -.11em; padding: .11em .22em` | (measured) |
| rest clip | `clip-path: inset(calc(100% - .065em) .22em 0)` | (measured) |
| hover clip | `clip-path: inset(0)` | (measured) |
| timing | `clip-path .4s cubic-bezier(.24,1,.36,1)` | (measured) |
| colours | fill = text colour (light grey on dark), label on fill = page background | (measured) |
| type | small uppercase or mixed case, 12–16px | (measured) |

## Recipe

1. Markup: `<a class="ufl"><span class="ufl-a">Label</span><span class="ufl-b" aria-hidden="true">Label</span></a>`, `position: relative` on the link.
2. `.ufl-b` is absolutely positioned with the measured offsets, `white-space: nowrap`, background = text colour, colour = page colour.
3. Rest clip shows only the bottom hairline, inset horizontally by the padding (`.22em`) so it is exactly under the text.
4. `:hover` and `:focus-visible` set `clip-path: inset(0)`; transition on `clip-path` only.

## React / Next.js + Tailwind

```tsx
"use client";
import type { ReactNode } from "react";

type Props = { href?: string; children?: ReactNode; color?: string; ink?: string; className?: string };

export function FillLink({ href = "#", children = "Join the list", color = "#d9d6cf", ink = "#111", className = "" }: Props) {
  return (
    <a href={href} className={`ufl group relative inline-block whitespace-nowrap outline-none ${className}`} style={{ color }}>
      <span className="relative">{children}</span>
      <span
        aria-hidden
        className="pointer-events-none absolute whitespace-nowrap [clip-path:inset(calc(100%_-_0.065em)_0.22em_0)] group-hover:[clip-path:inset(0)] group-focus-visible:[clip-path:inset(0)] motion-safe:transition-[clip-path] motion-safe:duration-[400ms] motion-safe:ease-[cubic-bezier(.24,1,.36,1)]"
        style={{ left: "-0.22em", top: "-0.11em", padding: "0.11em 0.22em", background: color, color: ink }}
      >
        {children}
      </span>
    </a>
  );
}

export default function UnderlineFillLink() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#111] font-sans">
      <nav className="flex flex-col items-center gap-10 text-[15px] uppercase tracking-wide">
        <FillLink>Join the list</FillLink>
        <FillLink href="#about">Explore more</FillLink>
        <span className="text-5xl normal-case">
          <FillLink href="#work">All case studies</FillLink>
        </span>
      </nav>
    </main>
  );
}
```

## Vanilla HTML/CSS/JS

```html
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>underline-fill-link</title>
<style>
  :root{--fg:#d9d6cf;--bg:#111}
  html,body{margin:0;min-height:100%;background:var(--bg);color:var(--fg);font-family:system-ui,sans-serif}
  body{min-height:100vh;display:grid;place-items:center}
  nav{display:flex;flex-direction:column;align-items:center;gap:2.5rem;font-size:15px;text-transform:uppercase;letter-spacing:.04em}
  .big{font-size:48px;text-transform:none;letter-spacing:0}
  .ufl{position:relative;display:inline-block;white-space:nowrap;color:var(--fg);text-decoration:none;outline:none}
  .ufl-b{position:absolute;left:-.22em;top:-.11em;padding:.11em .22em;white-space:nowrap;pointer-events:none;
    background:var(--fg);color:var(--bg);clip-path:inset(calc(100% - .065em) .22em 0);
    transition:clip-path .4s cubic-bezier(.24,1,.36,1)}
  .ufl:hover .ufl-b,.ufl:focus-visible .ufl-b{clip-path:inset(0)}
  @media (prefers-reduced-motion: reduce){.ufl-b{transition:none}}
</style></head>
<body>
  <nav>
    <a class="ufl" href="#"><span>Join the list</span><span class="ufl-b" aria-hidden="true">Join the list</span></a>
    <a class="ufl" href="#about"><span>Explore more</span><span class="ufl-b" aria-hidden="true">Explore more</span></a>
    <a class="ufl big" href="#work"><span>All case studies</span><span class="ufl-b" aria-hidden="true">All case studies</span></a>
  </nav>
</body>
</html>
```

## Accessibility & reduced motion

- `prefers-reduced-motion: reduce`: the fill snaps open/closed without the transition.
- The duplicate label is `aria-hidden`; the accessible name comes from the first copy only.
- `:focus-visible` opens the fill too, so keyboard focus is as visible as hover. Check contrast of both states (text on page, inverse text on fill).

## Mobile & performance

- Below 768px: no hover — the hairline underline is the affordance; consider `:active` opening the fill for tap feedback.
- Cost: `clip-path: inset()` transitions are composited in modern browsers; no JS.

## Variants

- **from-top** — rest clip `inset(0 .22em calc(100% - .065em))` so an overline drops down into the fill.
- **sideways** — rest `inset(calc(100% - .065em) 100% 0 .22em)`: the underline first draws left→right, then the fill rises (two-step with a keyframe).
- **thick** — `.12em` hairline for large display links.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- underline-fill-link
npm run shoot -- .preview/underline-fill-link.html --out .shots/underline-fill-link --sizes 1440x900,390x844 --scroll 0
npm run shoot -- .preview/underline-fill-link.html --out .shots/underline-fill-link-hover --sizes 1440x900 --scroll 0 --hover .big
```

Expect:
- Rest: each link shows a thin underline exactly under its text width.
- Hover on the large link: solid light box behind it, text dark, box slightly larger than the text.
- No console errors, no horizontal overflow.
