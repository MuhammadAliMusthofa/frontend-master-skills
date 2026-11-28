"use client";
import { useEffect, useMemo, useRef, type CSSProperties } from "react";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const fract = (v: number) => v - Math.floor(v);
const smooth = (e0: number, e1: number, x: number) => { const t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

const CSS = `
.dw-hero{position:relative;height:300dvh;background:#000;color:#fff;font-family:system-ui,sans-serif}
.dw-stage{position:sticky;top:0;height:100dvh;overflow:hidden;display:grid;place-items:center}
.dw-caption{position:relative;z-index:5;margin:0;font:900 clamp(1.5rem,3vw,3rem)/1 Archivo,system-ui,sans-serif;text-transform:uppercase;text-align:center}
.dw-scatter{position:absolute;inset:0;perspective:1000px;opacity:0;pointer-events:none}
.dw-item{position:absolute;left:50%;top:50%;width:var(--w);aspect-ratio:3/4;translate:-50% -50%}
.dw-inner{position:absolute;inset:0;border-radius:.5rem;overflow:hidden;will-change:transform,opacity;backface-visibility:hidden;opacity:0}
@media (max-width:1023px),(prefers-reduced-motion:reduce){
  .dw-hero{height:auto}
  .dw-stage{position:relative;height:auto;display:flex;flex-direction:column;gap:2rem;padding:5rem 1rem}
  .dw-scatter{position:relative;inset:auto;opacity:1;perspective:none;display:grid;grid-template-columns:repeat(3,1fr);gap:.5rem;width:100%}
  .dw-item{position:relative;left:auto;top:auto;translate:none;width:auto}
  .dw-item:nth-child(n+7){display:none}
  .dw-inner{position:relative;aspect-ratio:3/4;opacity:1;transform:none!important}
}`;

export default function DepthWarpGallery({ count = 15 }: { count?: number }) {
  const items = useMemo(() => Array.from({ length: count }, (_, i) => ({
    w: [120, 160, 180, 200][i % 4],
    a: i * 2.39996,                // golden angle: even spread
    phase: fract(i * 0.618),       // staggered lifecycles
    dist: 55 + (i % 5) * 9,
    zMax: 300 + (i % 4) * 190,     // stays below the 1000px perspective
    sMax: 1 + (i % 4) * 0.95,
    hue: (i * 24) % 360,
  })), [count]);
  const hero = useRef<HTMLElement>(null);
  const scatter = useRef<HTMLDivElement>(null);
  const inners = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const mq = matchMedia("(max-width: 1023px), (prefers-reduced-motion: reduce)");
    let top = 0, h = 1, raf = 0;
    const measure = () => { const r = hero.current!.getBoundingClientRect(); top = r.top + scrollY; h = r.height; };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (mq.matches) { scatter.current!.style.opacity = ""; return; }
      const p = clamp((scrollY - top) / (h - innerHeight));
      scatter.current!.style.opacity = String(smooth(0.2, 0.45, p) * (1 - smooth(0.86, 1, p)));
      const local = clamp((p - 0.18) / 0.82) * 1.25;
      items.forEach((it, i) => {
        const el = inners.current[i];
        if (!el) return;
        const t = fract(it.phase + local);
        el.style.transform = `translate3d(${Math.cos(it.a) * t * it.dist}vw,${Math.sin(it.a) * t * it.dist * 0.6}vh,${t * it.zMax}px) scale(${lerp(0.55, it.sMax, t)})`;
        el.style.opacity = String(smooth(0, 0.12, t) * (1 - smooth(0.72, 1, t)));
      });
    };
    measure();
    addEventListener("resize", measure);
    mq.addEventListener("change", measure);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", measure); mq.removeEventListener("change", measure); };
  }, [items]);

  return (
    <section ref={hero} className="dw-hero">
      <style>{CSS}</style>
      <div className="dw-stage">
        <p className="dw-caption">Fly through<br />the gallery</p>
        <div ref={scatter} className="dw-scatter" aria-hidden="true">
          {items.map((it, i) => (
            <div key={i} className="dw-item" style={{ "--w": `${it.w}px` } as CSSProperties}>
              <div ref={el => { inners.current[i] = el; }} className="dw-inner"
                style={{ background: `linear-gradient(135deg, hsl(${it.hue} 80% 60%), hsl(${it.hue + 40} 80% 40%))` }} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
