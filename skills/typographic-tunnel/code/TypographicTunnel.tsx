"use client";
import { useEffect, useRef, type CSSProperties } from "react";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

type Words = { top: string; left: string; right: string; bottom: string };
const DEMO: Words = { top: "YOUR BRAND", left: "YOUR IDEAS", right: "YOUR TOOLS", bottom: "YOURS TO CREATE" };

const CSS = `
.tt-hero{position:relative;z-index:2;height:300dvh;margin-bottom:-35vh;background:#000;color:#fff;font-family:"DM Sans",system-ui,sans-serif}
.tt-stage{position:sticky;top:0;height:100dvh;overflow:hidden}
.tt-tunnel{position:absolute;inset:0;perspective:1000px;will-change:opacity}
.tt-walls{position:absolute;inset:0;transform-style:preserve-3d;will-change:transform}
.tt-wall{--depth:1800px;position:absolute;display:flex;flex-direction:column;justify-content:center;color:var(--tt-accent);
  font:900 1em/.78 Archivo,system-ui,sans-serif;text-transform:uppercase;white-space:nowrap;backface-visibility:hidden}
.tt-wall--left,.tt-wall--right{top:0;width:var(--depth);height:100%;font-stretch:62%;font-size:40vh;padding:0 4vh}
.tt-wall--left{left:0;transform-origin:0 50%;transform:rotateY(90deg);align-items:flex-start;mask-image:linear-gradient(90deg,#000 30%,transparent 90%)}
.tt-wall--right{right:0;transform-origin:100% 50%;transform:rotateY(-90deg);align-items:flex-end;mask-image:linear-gradient(270deg,#000 30%,transparent 90%)}
.tt-wall--top,.tt-wall--bottom{left:0;width:100%;height:var(--depth);font-stretch:125%;font-size:21vw;align-items:center}
.tt-wall--top{top:0;transform-origin:50% 0;transform:rotateX(-90deg);justify-content:flex-start;mask-image:linear-gradient(180deg,#000 25%,transparent 80%)}
.tt-wall--bottom{bottom:0;transform-origin:50% 100%;transform:rotateX(90deg);justify-content:flex-end;font-size:17vw;mask-image:linear-gradient(0deg,#000 25%,transparent 80%)}
.tt-content{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 1.5rem}
.tt-content h1{margin:0 0 1rem;font:900 clamp(2rem,4.5vw,4.5rem)/.92 Archivo,system-ui,sans-serif;font-stretch:112%;text-transform:uppercase}
.tt-content p{margin:0 0 2rem;color:#999}
.tt-ctas{display:flex;gap:.75rem;flex-wrap:wrap;justify-content:center}
.tt-btn{border-radius:999px;padding:1rem 1.5rem;font-weight:500;color:#fff;text-decoration:none;border:2px solid rgb(255 255 255/.35)}
.tt-btn--primary{background:#fff;color:#000;border-color:#fff}
.tt-wordmark{display:none}
@media (max-width:1023px),(prefers-reduced-motion:reduce){
  .tt-hero{height:auto;margin-bottom:0}
  .tt-stage{position:relative;height:auto;min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:6rem 1rem 3rem}
  .tt-tunnel{display:none}
  .tt-wordmark{display:block;margin:0;width:100%;text-align:center;color:var(--tt-accent);font:900 11vw/.82 Archivo,system-ui,sans-serif;font-stretch:62%;text-transform:uppercase}
  .tt-content{position:relative;inset:auto;padding:2rem 0}
}`;

const split = (s: string) => { const i = s.indexOf(" "); return i < 0 ? [s] : [s.slice(0, i), s.slice(i + 1)]; };

export default function TypographicTunnel({ words = DEMO, accent = "#6e60ee" }: { words?: Words; accent?: string }) {
  const hero = useRef<HTMLElement>(null);
  const tunnel = useRef<HTMLDivElement>(null);
  const walls = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = matchMedia("(max-width: 1023px), (prefers-reduced-motion: reduce)");
    let top = 0, h = 1, raf = 0;
    const measure = () => { const r = hero.current!.getBoundingClientRect(); top = r.top + scrollY; h = r.height; };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (mq.matches) return;
      const p = clamp((scrollY - top) / (h - innerHeight));
      const w = clamp(p / 0.333);
      walls.current!.style.transform = `translate3d(0,0,${500 * w}px) rotate(${45 * w}deg) scale(${1 + 0.6 * w})`;
      tunnel.current!.style.opacity = String(1 - w);   // opacity on the perspective wrapper, never on the 3D chain
    };
    measure();
    document.fonts.ready.then(measure);
    addEventListener("resize", measure);
    mq.addEventListener("change", measure);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", measure); mq.removeEventListener("change", measure); };
  }, []);

  return (
    <section ref={hero} className="tt-hero" style={{ "--tt-accent": accent } as CSSProperties}>
      <style>{CSS}</style>
      <div className="tt-stage">
        <div ref={tunnel} className="tt-tunnel" aria-hidden="true">
          <div ref={walls} className="tt-walls">
            {(["top", "bottom", "left", "right"] as const).map(k => (
              <div key={k} className={`tt-wall tt-wall--${k}`}>{split(words[k]).map((s, i) => <span key={i}>{s}</span>)}</div>
            ))}
          </div>
        </div>
        <p className="tt-wordmark" aria-hidden="true">{words.left}<br />{words.right}<br />{words.bottom}</p>
        <div className="tt-content">
          <h1>Make what you imagine</h1>
          <p>One headline, two calls to action — the walls frame them.</p>
          <div className="tt-ctas">
            <a href="#" className="tt-btn tt-btn--primary">Start now</a>
            <a href="#" className="tt-btn">Learn more</a>
          </div>
        </div>
      </div>
    </section>
  );
}
