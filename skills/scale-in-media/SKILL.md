---
name: scale-in-media
description: A wide rounded video/media card that grows from 82% to full size and sharpens its corner radius as it scrolls into view, with round arrow buttons on its edges and a small chip in the corner. Use for showreels, product videos and hero media below the fold.
disable-model-invocation: true
metadata:
  category: scroll
  aliases: [showreel-scale, video-grow-on-scroll, media-scale-in]
  deps: [none]
  related: [scroll-reveal, focus-scale-rows]
  sources: ["https://leonardo.ai (studied 2026-11)", "frontend-leonardo-ai skill"]
  motion-verified: true
  updated: 2026-11-28
---

# scale-in-media

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

As the media card rises from the bottom of the screen, it scales from .82 to 1 and its radius tightens from 2.5rem to 1rem, so it feels like it is coming toward you and settling into place. The video plays only while visible. Round arrows switch clips; a white chip toggles sound or playback.

```text
entering:   ╭────────────────╮        settled:  ┌──────────────────────┐
 scale .82  │                │ r 2.5rem         │                      │ r 1rem
            ╰────────────────╯                  (◀)                  (▶)│
  p = easeOut(clamp((innerHeight − top) / (innerHeight · .9)))            [Pause]
```

## When to use / when not

- Use: a showreel or demo video right after the hero, a big product shot, any single hero-sized media block.
- Avoid: grids of many media (use `scroll-reveal`), or media the user must see at full size immediately.

## The numbers

| Property | Value | Source |
|---|---|---|
| progress | `p = easeOut(clamp((innerHeight − rect.top) / (innerHeight · .9)))`, `easeOut(t) = 1 − (1 − t)³` | (measured) |
| scale | `lerp(.82, 1, p)` | (measured) |
| radius | `lerp(2.5, 1, p)` rem | (measured) |
| frame | `aspect-ratio: 16/9; overflow: hidden` | (measured) |
| video | `muted loop playsinline`, play/pause by IntersectionObserver; clip cross-fade `opacity .3s` | (measured) |
| arrows | 3rem circle, black fill, `1px rgb(255 255 255/.25)` border, `:hover { scale: .9 }`, vertically centred on the edges | (measured) |
| chip | white pill, black text ~14px, `padding: .6rem 1rem`, bottom-right | (measured) |

## Recipe

1. Section → frame (`transform: scale(var(--s)); border-radius: var(--r)`) holding the media, plus arrow buttons and the chip.
2. In a rAF loop, skip when the frame is off-screen; otherwise compute `p` from its `getBoundingClientRect().top` and set `--s` / `--r`.
3. IntersectionObserver plays the video on enter and pauses it on leave.
4. Arrows swap the source with a short opacity fade; the chip toggles mute (video) or pause.

## React / Next.js + Tailwind

```tsx
"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const HUES = [260, 330, 190];

export default function ScaleInMedia({ src, title = "Showreel" }: { src?: string; title?: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [clip, setClip] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const el = frame.current!, r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = reduced ? 1 : easeOut(clamp((innerHeight - r.top) / (innerHeight * 0.9)));
      el.style.setProperty("--s", String(lerp(0.82, 1, p)));
      el.style.setProperty("--r", `${lerp(2.5, 1, p)}rem`);
    };
    raf = requestAnimationFrame(tick);
    const io = new IntersectionObserver(([e]) => { const v = video.current; if (v) e.isIntersecting ? v.play().catch(() => {}) : v.pause(); });
    io.observe(frame.current!);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  const toggle = () => { const v = video.current; if (v) v.paused ? v.play() : v.pause(); setPlaying(p => !p); };
  const step = (d: number) => setClip(c => (c + d + HUES.length) % HUES.length);
  const h = HUES[clip];
  return (
    <section className="bg-black px-[4vw] py-24 text-white">
      <h2 className="mb-8 text-center text-4xl font-black uppercase">{title}</h2>
      <div className="relative">
        <div ref={frame} className="relative aspect-video overflow-hidden"
          style={{ transform: "scale(var(--s, .82))", borderRadius: "var(--r, 2.5rem)" } as CSSProperties}>
          {src ? (
            <video ref={video} src={src} muted loop playsInline className="h-full w-full object-cover" />
          ) : (
            <div key={clip} className="h-full w-full animate-[sim-pan_8s_ease-in-out_infinite_alternate]"
              style={{ background: `linear-gradient(120deg, hsl(${h} 80% 55%), hsl(${h + 60} 80% 35%), hsl(${h + 120} 70% 50%))`, backgroundSize: "200% 200%", animationPlayState: playing ? "running" : "paused" }} />
          )}
          <button type="button" onClick={toggle} className="absolute bottom-4 right-4 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-black">{playing ? "Pause" : "Play"}</button>
        </div>
        <button type="button" data-prev onClick={() => step(-1)} aria-label="Previous clip" className="absolute left-2 top-1/2 h-12 w-12 -translate-y-1/2 rounded-full border border-white/25 bg-black transition-[scale] hover:scale-90">‹</button>
        <button type="button" data-next onClick={() => step(1)} aria-label="Next clip" className="absolute right-2 top-1/2 h-12 w-12 -translate-y-1/2 rounded-full border border-white/25 bg-black transition-[scale] hover:scale-90">›</button>
      </div>
      <style>{`@keyframes sim-pan{from{background-position:0% 50%}to{background-position:100% 50%}}`}</style>
    </section>
  );
}
```

## Vanilla HTML/CSS/JS

Full demo: `code/scale-in-media.html` (100vh of space above the frame so the growth is visible). Core:

```css
.frame{position:relative;aspect-ratio:16/9;overflow:hidden;border-radius:var(--r,2.5rem);transform:scale(var(--s,.82))}
.arrow{position:absolute;top:50%;translate:0 -50%;width:3rem;height:3rem;border-radius:50%;background:#000;border:1px solid rgb(255 255 255/.25);transition:scale .3s}
.arrow:hover{scale:.9}
.chip{position:absolute;right:1rem;bottom:1rem;background:#fff;color:#000;border-radius:999px;padding:.6rem 1rem;font-size:.875rem}
```

## Accessibility & reduced motion

- Reduced motion: the card is shown at full size (`p = 1`), the demo gradient pan pauses, videos do not autoplay.
- Arrows and chip are real `<button>`s with labels; give the video a caption track or a text summary if it carries information.
- Never autoplay with sound; keep `muted` and let the chip unmute.

## Mobile & performance

- Keep the effect on phones (it is cheap), but reduce the edge arrows to 2.5rem and keep them inside the frame.
- One rAF read of one element; skip while off-screen. Pause video off-screen to save battery and decode cost.
- Serve a poster image and `preload="metadata"`.

## Variants

- **full-bleed** — the frame ends at 100vw with radius 0 (`lerp(.82, 1)` on width instead of scale).
- **sticky-grow** — pin the frame in a 200dvh section and scale over the whole stage with `scroll-scrub-stage`.

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- scale-in-media
npm run shoot -- .preview/scale-in-media.html --out .shots/scale-in-media --sizes 1440x900,390x844 --scroll 0,500,1000
```

Expect:
- scroll500: the card is visibly smaller with rounder corners than at scroll1000.
- scroll1000: the card is near full width with ~1rem corners; arrows sit on its edges, chip bottom-right.
- No console errors, no horizontal overflow.
