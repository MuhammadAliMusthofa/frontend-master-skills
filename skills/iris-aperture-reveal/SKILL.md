---
name: iris-aperture-reveal
description: A pinned section where scrolling opens an eye-shaped aperture — two curved lids parting from a horizontal slit across the full width — revealing a light textured panel, while a dark round iris holding the section's copy grows into place in the middle. Use for manifesto, mission or "what we see" sections on dark, mystical or visionary brands.
disable-model-invocation: true
metadata:
  category: scroll
  aliases: [eye-reveal, lens-mask-reveal, aperture-reveal]
  deps: [none]
  related: [scroll-scrub-stage, circle-text-medallion, scale-in-media]
  sources: ["https://davincii.com (studied 2026-11)"]
  motion-verified: false
  updated: 2026-11-30
---

# iris-aperture-reveal

> **When invoked:** use the React / Next.js + Tailwind section if the project's `package.json` has `react` or `next`, otherwise the Vanilla section. Adapt colours, fonts and radii to the project's tokens, keep The numbers unless asked otherwise, add only the libraries in `deps`, and finish by checking the Verify list on the real result.

## What it is

The stage is dark. A light panel behind it is clipped to a lens (vesica) shape: two quadratic curves meeting at the left and right edges of the viewport on its centre line. At the start the lens is a closed slit; as the user scrolls, its half-height grows until it nearly fills the screen — the eye opens. A dark circular iris with a thin ring scales up from 70% in the centre and its copy fades in, so the section ends as a giant open eye with the message as its pupil.

```text
p 0          p .3                       p .6 → 1 (hold)
────────     ╭──────────────╮          ╭────────────────────╮
 (slit)     ⟨     ( iris )    ⟩      ⟨      (  copy  )        ⟩
             ╰──────────────╯          ╰────────────────────╯
lens: M0,cy Q W/2,cy−2h W,cy Q W/2,cy+2h 0,cy Z     h = .45·H · ease(p/.6)
```

## When to use / when not

- Use: one signature section per page — mission, vision, "signal" or insight statements; brands with an eye/lens/observatory theme.
- Avoid: repeated use, content-heavy sections (the lens crops corners), pages where the metaphor clashes with the brand.

## The numbers

| Property | Value | Source |
|---|---|---|
| scroll budget | section `250vh`, stage `sticky; top: 0; height: 100lvh` | (estimated) |
| opening | p `0 → .6`, then hold | (estimated) |
| lens half-height | `h = .45 · H · easeInOutCubic(p / .6)`; control point at `2h` | (estimated) |
| lens corners | exactly at the left and right viewport edges, centre line `cy = H/2` | (estimated) |
| iris | diameter `min(62vh, 80vw)`, 1px ring `rgba(255,255,255,.35)`, scale `.7 → 1` | (estimated) |
| copy | opacity `0 → 1` over p `.35 → .6` | (estimated) |
| panel | warm sand `#b9b2a3 → #8f887a` radial gradient (add `grain-overlay` for texture) | (estimated) |

## Recipe

1. Section 250vh → sticky stage → light panel (absolutely filling the stage) → dark iris centred on top.
2. On scroll (rAF-throttled): `p` from the section rect; `t = ease(clamp(p / .6))`.
3. Write `clip-path: path("M0,cy Q W/2,cy−2h W,cy Q W/2,cy+2h 0,cy Z")` on the panel (pixels; recompute on resize).
4. Iris `transform: translate(-50%,-50%) scale(.7 + .3t)`; copy opacity from a later sub-range.
5. Reduced motion: lens fully open, iris at scale 1, no tall section.

## React / Next.js + Tailwind

```tsx
"use client";
import { useEffect, useRef } from "react";

type Props = { heading?: string; body?: string };
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export default function IrisApertureReveal({ heading = "Signal domains", body = "Markets, technology and research unified into one layer of continuous awareness." }: Props) {
  const section = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const iris = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const s = section.current, pn = panel.current; if (!s || !pn) return;
      const r = s.getBoundingClientRect();
      const p = still ? 1 : Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      const t = ease(Math.min(1, p / 0.6));
      const W = pn.clientWidth, H = pn.clientHeight, cy = H / 2, h = 0.45 * H * t;
      pn.style.clipPath = `path("M0,${cy} Q${W / 2},${cy - 2 * h} ${W},${cy} Q${W / 2},${cy + 2 * h} 0,${cy} Z")`;
      if (iris.current) iris.current.style.transform = `translate(-50%,-50%) scale(${0.7 + 0.3 * t})`;
      if (copy.current) copy.current.style.opacity = String(Math.min(1, Math.max(0, (p - 0.35) / 0.25)));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="bg-[#101010] text-[#e7e2d8]">
      <div className="grid h-[70vh] place-items-center opacity-60">Scroll to open</div>
      <section ref={section} className="relative h-[250vh] motion-reduce:h-screen">
        <div className="sticky top-0 h-[100lvh] overflow-hidden">
          <div ref={panel} className="absolute inset-0" style={{ background: "radial-gradient(70% 60% at 50% 45%, #b9b2a3, #8f887a)", clipPath: "path('M0,0 Z')" }} />
          <div ref={iris} className="absolute left-1/2 top-1/2 grid aspect-square w-[min(62vh,80vw)] place-items-center rounded-full bg-[#121212] shadow-[0_0_0_1px_rgba(255,255,255,.35),0_0_80px_rgba(0,0,0,.6)] will-change-transform">
            <div ref={copy} className="max-w-[70%] text-center opacity-0">
              <h2 className="font-serif text-[clamp(32px,4.5vw,60px)] font-light"><em>{heading.split(" ")[0]}</em> {heading.split(" ").slice(1).join(" ")}</h2>
              <p className="mt-4 text-sm leading-relaxed opacity-80">{body}</p>
            </div>
          </div>
        </div>
      </section>
      <div className="grid h-[70vh] place-items-center opacity-60">Next section</div>
    </div>
  );
}
```

## Vanilla HTML/CSS/JS

Full demo: `code/iris-aperture-reveal.html` (same structure and maths: sticky stage, `clip-path: path()` lens, iris scale, delayed copy fade, reduced-motion open state).

## Accessibility & reduced motion

- `prefers-reduced-motion: reduce`: the eye is open from the start, iris at full size, copy visible, section only one screen tall.
- The copy is real text in the DOM at all times (only opacity changes), so screen readers and find-in-page work.
- Ensure contrast of copy inside the dark iris (light text) and of anything placed on the light panel.

## Mobile & performance

- Below 768px: the iris is `80vw`, lens max half-height `.42 · H`; the effect still works since the lens follows viewport width.
- Cost: one `clip-path: path()` write + one transform per frame, rAF-throttled. `path()` needs pixel values — recompute on resize; supported in current Chrome, Safari and Firefox.

## Variants

- **lids** — draw two dark lid shapes (SVG) that slide apart instead of clipping, so the light panel can be a video.
- **blink** — after fully open, a quick close-open (`h` → .05H → back) in 240ms when the section enters.
- **outline** — add the lens outline as a 1px SVG stroke that stays visible beyond the panel (as in the reference's thin eye lines).

## Verify

In the frontend-master repo (in a user's project, render the page and check the same states with any browser tool):

```bash
npm run preview -- iris-aperture-reveal
npm run shoot -- .preview/iris-aperture-reveal.html --out .shots/iris-aperture-reveal --sizes 1440x900,390x844 --scroll 0,900,1400,2000
npm run shoot -- .preview/iris-aperture-reveal.html --out .shots/iris-aperture-reveal-rm --sizes 1440x900 --scroll 700 --reduced-motion
```

Expect:
- Before the section: a dark screen; then a thin light slit across the full width.
- Mid: an eye-shaped light lens with the dark iris in the middle.
- Late: lens nearly full height, iris full size with heading and copy readable.
- Reduced motion: open eye, copy visible.
- No console errors, no horizontal overflow.
