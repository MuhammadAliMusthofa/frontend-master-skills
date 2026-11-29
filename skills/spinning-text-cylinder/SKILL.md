---
name: spinning-text-cylinder
description: A word or wordmark set on a ring of letters in real CSS 3D that turns slowly around its vertical axis, front letters crisp and upright, the far side showing through mirrored and dimmed beneath them. Use for logos in headers, hero badges and section emblems on dark, crafted pages.
disable-model-invocation: true
metadata:
  category: motion
  aliases: [text-ring-3d, rotating-wordmark, text-carousel-3d]
  deps: [none]
  related: [circle-text-medallion, corner-hud-frame]
  sources: ["https://davincii.com (studied 2026-11)"]
  motion-verified: false
  updated: 2026-11-30
---

# spinning-text-cylinder

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

Every letter sits on the surface of an invisible cylinder (`rotateY(i · 360°/n) translateZ(r)`), and the cylinder spins forever. The ring is tilted a little so the near letters ride high and big while the far letters, seen from behind, read mirrored and fainter just below them, which gives a small wordmark a mechanical, orbiting depth. Two copies of the ring do the trick: a bright one whose back faces are hidden and a dim one 1px inside it whose back faces stay visible.

```text
        D A V I N C I        ← front ring, backface hidden, opacity 1
          I C N I V          ← far side, mirrored, dim ring (r − 1px), opacity .35
   rotateX(16°) tilt · rotateY 0 → −360° in 20s linear
```

## When to use / when not

- Use: header logo, hero emblem, loading badge, section sigils; short words (6–30 glyphs incl. spacers).
- Avoid: long sentences (unreadable), body copy, more than one per viewport, anything users must read quickly.

## The numbers

| Property | Value | Source |
|---|---|---|
| period | 20s per turn, `linear`, infinite | (estimated) |
| tilt | `rotateX(16deg)` on a wrapper | (estimated) |
| radius | `r = n · advance · fontSize / 2π`, `advance .7em` per glyph | (estimated) |
| perspective | `4 · r` | (estimated) |
| far side | second ring at `r − 1px`, `backface-visibility: visible`, opacity `.35` | (estimated) |
| render hints | `transform-style: preserve-3d`, `will-change: transform` on the spinning ring | (measured) |
| size in header | ring ~162 × 81px around a 30–40px cap height | (measured) |

## Recipe

1. Structure: stage (`perspective`) → tilt wrapper (`rotateX`) → spinning ring (`preserve-3d`, animation) → one span per glyph, twice (bright + dim ring).
2. Each glyph: fixed width `advance`, negative left margin of half that, `transform: rotateY(a) translateZ(r)`.
3. Bright ring: `backface-visibility: hidden`. Dim ring: `translateZ(r − 1px)`, backface visible, low opacity — so its letters only show where the bright ones are turned away.
4. Spin with a CSS keyframe `to { transform: rotateY(-360deg) }`; nothing runs in JS per frame.
5. Give the stage `role="img"` and the word as `aria-label`; hide the glyph spans.

## React / Next.js + Tailwind

```tsx
"use client";
import type { CSSProperties } from "react";

type Props = { text?: string; size?: number; period?: number; tilt?: number; color?: string; className?: string };

export default function SpinningTextCylinder({
  text = "ORBIT • VOCAB • ORBIT • VOCAB • ",
  size = 56,
  period = 20,
  tilt = 16,
  color = "#e9e4d8",
  className = "",
}: Props) {
  const chars = [...text];
  const n = chars.length;
  const advance = 0.7;
  const r = (n * advance * size) / (2 * Math.PI);
  const ring = (dim: boolean) =>
    chars.map((ch, i) => (
      <span
        key={`${dim}-${i}`}
        className="absolute left-0 top-0 text-center leading-none"
        style={{
          width: `${advance}em`,
          marginLeft: `${-advance / 2}em`,
          transform: `rotateY(${(i * 360) / n}deg) translateZ(${dim ? r - 1 : r}px)`,
          backfaceVisibility: dim ? "visible" : "hidden",
          opacity: dim ? 0.35 : 1,
        }}
      >
        {ch}
      </span>
    ));
  const spin: CSSProperties = { transformStyle: "preserve-3d", width: 0, height: "1em", animation: `stc-spin ${period}s linear infinite`, willChange: "transform" };
  return (
    <div className={`grid min-h-[60vh] place-items-center bg-[#0d0d0d] ${className}`}>
      <div role="img" aria-label={text.replace(/[•·]/g, " ").trim()} style={{ perspective: `${r * 4}px`, fontSize: size, color, fontWeight: 600, letterSpacing: 0 }}>
        <div style={{ transform: `rotateX(${tilt}deg)`, transformStyle: "preserve-3d" }}>
          <div aria-hidden className="stc-spin relative" style={spin}>
            {ring(false)}
            {ring(true)}
          </div>
        </div>
      </div>
      <style>{`@keyframes stc-spin{to{transform:rotateY(-360deg)}}@media (prefers-reduced-motion: reduce){.stc-spin{animation:none!important}}`}</style>
    </div>
  );
}
```

## Vanilla HTML/CSS/JS

```html
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>spinning-text-cylinder</title>
<style>
  html,body{margin:0;height:100%;background:#0d0d0d;color:#e9e4d8;font-family:system-ui,sans-serif}
  body{display:grid;place-items:center}
  .stc{font-size:clamp(32px,6vw,56px);font-weight:600}
  .stc-tilt{transform:rotateX(16deg);transform-style:preserve-3d}
  .stc-spin{position:relative;width:0;height:1em;transform-style:preserve-3d;will-change:transform;animation:stc-spin 20s linear infinite}
  .stc-spin span{position:absolute;left:0;top:0;width:.7em;margin-left:-.35em;text-align:center;line-height:1}
  @keyframes stc-spin{to{transform:rotateY(-360deg)}}
  @media (prefers-reduced-motion: reduce){.stc-spin{animation:none}}
</style></head>
<body>
  <div class="stc" role="img" aria-label="Orbit Vocab" data-text="ORBIT • VOCAB • ORBIT • VOCAB • ">
    <div class="stc-tilt"><div class="stc-spin" aria-hidden="true"></div></div>
  </div>
<script>
  document.querySelectorAll('.stc').forEach(stage => {
    const chars = [...stage.dataset.text], n = chars.length, spin = stage.querySelector('.stc-spin');
    const build = () => {
      const size = parseFloat(getComputedStyle(stage).fontSize), r = n * 0.7 * size / (2 * Math.PI);
      stage.style.perspective = r * 4 + 'px';
      spin.innerHTML = '';
      for (const dim of [false, true]) chars.forEach((ch, i) => {
        const s = document.createElement('span');
        s.textContent = ch;
        s.style.transform = `rotateY(${i * 360 / n}deg) translateZ(${dim ? r - 1 : r}px)`;
        s.style.backfaceVisibility = dim ? 'visible' : 'hidden';
        s.style.opacity = dim ? .35 : 1;
        spin.appendChild(s);
      });
    };
    build();
    addEventListener('resize', build);
  });
</script>
</body>
</html>
```

## Accessibility & reduced motion

- `prefers-reduced-motion: reduce`: the ring stops at its starting angle; the word stays readable on the front.
- The stage is `role="img"` with the word as `aria-label`; glyph spans are `aria-hidden`, so screen readers never read 60 single letters.
- Never the only place a brand name or link text appears; if it is a home link, label the link.

## Mobile & performance

- Below 768px: font size drops via `clamp`, radius and perspective follow it (recomputed on resize).
- Cost: one compositor-only CSS animation; 2n spans. Keep n ≤ 40.
- Safari flattens if any ancestor has `overflow: hidden` + `preserve-3d` conflicts — keep the stage free of `filter`/`overflow` clipping.

## Variants

- **flat-badge** — same letters on a 2D circle (`rotate(a) translateY(-r)`) spinning in the plane, 30s linear: see `circle-text-medallion`.
- **scroll-driven** — replace the keyframe with `rotateY(scrollY · .2deg)` so the ring turns as the page scrolls.
- **two-word** — two words on opposite halves of the ring so one is always readable.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- spinning-text-cylinder
npm run shoot -- .preview/spinning-text-cylinder.html --out .shots/spinning-text-cylinder --sizes 1440x900,390x844 --scroll 0
npm run shoot -- .preview/spinning-text-cylinder.html --out .shots/spinning-text-cylinder-rm --sizes 1440x900 --scroll 0 --reduced-motion
```

Expect:
- Front letters upright and bright; the far side visible mirrored and dim just below them.
- Ring centred, no clipping of letters at the ring's sides.
- Reduced motion: static ring, front word readable.
- No console errors, no horizontal overflow.
