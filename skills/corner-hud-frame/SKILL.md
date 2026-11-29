---
name: corner-hud-frame
description: A fixed hairline frame drawn just inside the viewport edges with tiny uppercase labels pinned in the four corners — a menu toggle whose links wipe open sideways, a partner tag, a copyright line and a support link — so the page reads like an instrument panel. Use for immersive single-page sites, portfolios and dark editorial landings where a normal header would feel heavy.
disable-model-invocation: true
metadata:
  category: navigation
  aliases: [viewport-frame, corner-nav, hud-frame]
  deps: [none]
  related: [liquid-glass-header, underline-fill-link, grain-overlay]
  sources: ["https://davincii.com (studied 2026-11)"]
  motion-verified: true
  updated: 2026-11-30
---

# corner-hud-frame

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

One fixed, click-through layer draws the frame with two inset box-shadows: a ~9.5px band in the page colour and, right inside it, a 1px light line. Content scrolls under it, so the frame stays put like the bezel of a screen. The four corners carry micro-labels. The top-left "Menu" toggle wipes its nav links open to the right with a `clip-path` inset while its little cross icon turns 180°.

```text
┌──────────────────────────────────────────────┐ ← 1px line at 9.5px from the edge
│ MENU →  Work  About  Contact      [PARTNER] │
│                                              │
│                content scrolls               │
│                                              │
│ BRAND ©2026                         SUPPORT │
└──────────────────────────────────────────────┘
```

## When to use / when not

- Use: immersive one-pagers, WebGL/scroll-story sites, portfolios, product reveals with a dark or paper background.
- Avoid: content-heavy sites that need a full nav, search or account menu; pages with edge-to-edge imagery that the band would crop awkwardly.

## The numbers

| Property | Value | Source |
|---|---|---|
| frame | `box-shadow: inset 0 0 0 .59375rem <bg>, inset 0 0 0 .65625rem <line>` → 1px line at 9.5px | (measured) |
| layer | `height: 100lvh`, sticky/fixed, `pointer-events: none`, above content | (measured) |
| menu wipe | nav list `clip-path: inset(0 100% -.125rem 0)` → `inset(0 0 -.125rem 0)` | (measured rest) |
| menu icon | `rotate(180deg)` when open | (measured) |
| timing | `.4s cubic-bezier(.24,1,.36,1)` for every transition | (measured) |
| shrink variant | frame `max-width` → `70.3438rem` when a side panel opens | (measured) |
| corner labels | ~1.5rem from the sides, ~1.75rem from top/bottom, 10–11px uppercase | (estimated) |

## Recipe

1. A fixed `inset: 0` layer with the two inset shadows, `pointer-events: none`, `z-index` above content.
2. Four absolutely positioned corner slots inside a second fixed layer; only the slots get `pointer-events: auto`.
3. Menu: a button with `aria-expanded` and `aria-controls`; the link list beside it is clipped to zero width and opens via `clip-path`. Closed links get `inert` (or `tabindex=-1`) so focus skips them.
4. Escape closes the menu; one shared transition token for everything.

## React / Next.js + Tailwind

```tsx
"use client";
import { useEffect, useState } from "react";

const EASE = "cubic-bezier(.24,1,.36,1)";
type Props = { brand?: string; links?: string[]; bg?: string; line?: string };

export default function CornerHudFrame({ brand = "Studio", links = ["Work", "About", "Contact"], bg = "#121212", line = "#cfcac0" }: Props) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);
  const label = "text-[11px] uppercase tracking-[.08em]";
  return (
    <div className="min-h-[200vh] font-sans" style={{ background: `radial-gradient(60% 40% at 50% 30%, #2a2a2a, ${bg})`, color: line }}>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-40" style={{ boxShadow: `inset 0 0 0 .59375rem ${bg}, inset 0 0 0 .65625rem ${line}` }} />
      <div className={`pointer-events-none fixed inset-0 z-50 ${label}`}>
        <nav className="pointer-events-auto absolute left-6 top-7 flex items-center gap-4">
          <button aria-expanded={open} aria-controls="hud-links" onClick={() => setOpen(o => !o)} className="flex items-center gap-2 uppercase">
            Menu
            <span className="inline-block motion-safe:transition-transform" style={{ transform: open ? "rotate(180deg)" : "none", transitionDuration: ".4s", transitionTimingFunction: EASE }}>→</span>
          </button>
          <ul id="hud-links" inert={!open} className="flex gap-4 motion-safe:transition-[clip-path]" style={{ clipPath: open ? "inset(0 0 -.125rem 0)" : "inset(0 100% -.125rem 0)", transitionDuration: ".4s", transitionTimingFunction: EASE }}>
            {links.map(l => <li key={l}><a href={`#${l.toLowerCase()}`} className="hover:underline">{l}</a></li>)}
          </ul>
        </nav>
        <a href="#partner" className="pointer-events-auto absolute right-6 top-7">[Partner]</a>
        <p className="absolute bottom-7 left-6 leading-tight">{brand}<br />©2026 All rights reserved</p>
        <a href="#support" className="pointer-events-auto absolute bottom-7 right-6">Support</a>
      </div>
      <section className="grid h-screen place-items-center px-10 text-center">
        <h1 className="font-serif text-6xl font-light">Where signals <em>become</em> clear</h1>
      </section>
      <section className="grid h-screen place-items-center text-center text-xl opacity-70">The frame stays fixed while content scrolls under it.</section>
    </div>
  );
}
```

## Vanilla HTML/CSS/JS

```html
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>corner-hud-frame</title>
<style>
  :root{--bg:#121212;--line:#cfcac0;--t:.4s cubic-bezier(.24,1,.36,1)}
  html,body{margin:0;background:radial-gradient(60% 40% at 50% 30%,#2a2a2a,var(--bg)) fixed;color:var(--line);font-family:system-ui,sans-serif}
  .frame{position:fixed;inset:0;pointer-events:none;z-index:40;box-shadow:inset 0 0 0 .59375rem var(--bg),inset 0 0 0 .65625rem var(--line)}
  .hud{position:fixed;inset:0;pointer-events:none;z-index:50;font-size:11px;text-transform:uppercase;letter-spacing:.08em}
  .hud a,.hud button{pointer-events:auto;color:inherit;text-decoration:none;font:inherit;letter-spacing:inherit;text-transform:inherit;background:none;border:0;padding:0;cursor:pointer}
  .tl{position:absolute;left:1.5rem;top:1.75rem;display:flex;gap:1rem;align-items:center}
  .tr{position:absolute;right:1.5rem;top:1.75rem}.bl{position:absolute;left:1.5rem;bottom:1.75rem;margin:0;line-height:1.3}.br{position:absolute;right:1.5rem;bottom:1.75rem}
  .icon{display:inline-block;margin-left:.4rem;transition:transform var(--t)}
  [aria-expanded=true] .icon{transform:rotate(180deg)}
  .links{display:flex;gap:1rem;margin:0;padding:0;list-style:none;clip-path:inset(0 100% -.125rem 0);transition:clip-path var(--t)}
  .links.open{clip-path:inset(0 0 -.125rem 0)}
  .links a:hover{text-decoration:underline}
  section{height:100vh;display:grid;place-items:center;text-align:center;padding:0 2.5rem}
  h1{font-family:Georgia,serif;font-weight:300;font-size:clamp(36px,6vw,72px);margin:0}
  @media (prefers-reduced-motion: reduce){.icon,.links{transition:none}}
  @media (max-width:767px){.links{flex-direction:column;position:absolute;top:1.6rem;left:0;gap:.6rem;clip-path:inset(0 0 100% 0)}.links.open{clip-path:inset(0 0 -.125rem 0)}}
</style></head>
<body>
  <div class="frame" aria-hidden="true"></div>
  <div class="hud">
    <nav class="tl">
      <button id="menu" aria-expanded="false" aria-controls="links">Menu<span class="icon">→</span></button>
      <ul class="links" id="links" inert><li><a href="#work">Work</a></li><li><a href="#about">About</a></li><li><a href="#contact">Contact</a></li></ul>
    </nav>
    <a class="tr" href="#partner">[Partner]</a>
    <p class="bl">Studio<br>©2026 All rights reserved</p>
    <a class="br" href="#support">Support</a>
  </div>
  <section><h1>Where signals <em>become</em> clear</h1></section>
  <section><p>The frame stays fixed while content scrolls under it.</p></section>
<script>
  const btn = document.getElementById('menu'), list = document.getElementById('links');
  const set = open => { btn.setAttribute('aria-expanded', open); list.classList.toggle('open', open); list.inert = !open; };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
</script>
</body>
</html>
```

## Accessibility & reduced motion

- `prefers-reduced-motion: reduce`: the menu opens and the icon turns instantly.
- The frame layer is `aria-hidden` and click-through; the corner labels are real links/buttons in DOM order (menu first).
- Closed links are `inert` so Tab never lands on invisible items; Escape closes; `aria-expanded` reflects state.
- 11px labels need strong contrast against whatever scrolls beneath — keep the corners over the solid band area or add a subtle backdrop.

## Mobile & performance

- Below 768px: links drop into a vertical list that wipes down (`inset(0 0 100% 0)` → open); labels stay at 1.5rem from the sides.
- Use `100lvh`/`inset: 0` so the frame does not jump when mobile toolbars collapse.
- Cost: static shadows, two clip-path/transform transitions. No scroll listeners.

## Variants

- **shrink** — when a side panel opens, animate the frame layer's `max-width` to `70.3438rem` (`transform-origin: left`) so the panel sits outside the frame.
- **light** — on paper themes drop the line and use a single `inset 0 0 0 .65625rem <ink>` band.
- **crosshairs** — add tiny `+` marks at the four inner corners for a technical-drawing feel.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- corner-hud-frame
npm run shoot -- .preview/corner-hud-frame.html --out .shots/corner-hud-frame --sizes 1440x900,390x844 --scroll 0,600
npm run shoot -- .preview/corner-hud-frame.html --out .shots/corner-hud-frame-open --sizes 1440x900,390x844 --scroll 0 --click #menu
```

Expect:
- A 1px light line ~9.5px inside every viewport edge, with the dark band outside it, at both scroll positions.
- Four corner labels inside the frame; hero heading centred.
- After clicking Menu: links visible next to (desktop) or below (phone) the toggle, arrow turned.
- No console errors, no horizontal overflow.
