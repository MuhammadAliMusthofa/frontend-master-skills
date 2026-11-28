"use client";
import { useEffect, useRef } from "react";

type Panel = { title: string; hue: number };
const DEMO: Panel[] = [
  { title: "01 Brief", hue: 260 }, { title: "02 Explore", hue: 300 }, { title: "03 Refine", hue: 340 },
  { title: "04 Produce", hue: 20 }, { title: "05 Ship", hue: 160 },
];

const CSS = `
.hs{position:relative;background:#000;color:#fff}
.hs-stage{position:sticky;top:0;height:100dvh;overflow:hidden;display:flex;align-items:center}
.hs-track{display:flex;gap:2rem;padding:0 8vw;will-change:transform}
.hs-panel{flex:0 0 70vw;height:70vh;border-radius:2rem;display:flex;align-items:flex-end;padding:2.5rem;font:900 clamp(2rem,6vw,5rem)/1 system-ui,sans-serif;text-transform:uppercase}
.hs-bar{position:absolute;left:0;bottom:0;height:4px;width:100%;background:#fff;transform-origin:0 50%;transform:scaleX(0)}
@media (max-width:1023px),(prefers-reduced-motion:reduce){
  .hs{height:auto!important}
  .hs-stage{position:static;height:auto;display:block;padding:4rem 0}
  .hs-track{overflow-x:auto;scroll-snap-type:x mandatory;transform:none!important;scrollbar-width:none}
  .hs-panel{flex-basis:85vw;height:60vh;scroll-snap-align:center}
  .hs-bar{display:none}
}`;

export default function HorizontalScrollSection({ panels = DEMO }: { panels?: Panel[] }) {
  const wrapRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current!, track = trackRef.current!, bar = barRef.current!;
    const mq = matchMedia("(max-width: 1023px), (prefers-reduced-motion: reduce)");
    let travel = 1, top = 0, raf = 0;
    const measure = () => {
      travel = Math.max(1, track.scrollWidth - innerWidth);
      wrap.style.height = mq.matches ? "" : `${travel + innerHeight}px`;
      top = wrap.getBoundingClientRect().top + scrollY;
    };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (mq.matches) return;
      const p = Math.min(1, Math.max(0, (scrollY - top) / travel));
      track.style.transform = `translate3d(${-p * travel}px,0,0)`;
      bar.style.transform = `scaleX(${p})`;
    };
    measure();
    document.fonts.ready.then(measure);
    addEventListener("resize", measure);
    mq.addEventListener("change", measure);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", measure); mq.removeEventListener("change", measure); };
  }, [panels]);

  return (
    <>
      <style>{CSS}</style>
      <section ref={wrapRef} className="hs" aria-label="Process">
        <div className="hs-stage">
          <div ref={trackRef} className="hs-track">
            {panels.map(p => (
              <article key={p.title} className="hs-panel" style={{ background: `linear-gradient(135deg, hsl(${p.hue} 80% 55%), hsl(${p.hue + 40} 70% 25%))` }}>{p.title}</article>
            ))}
          </div>
          <div ref={barRef} className="hs-bar" aria-hidden="true" />
        </div>
      </section>
      <section className="grid h-screen place-items-center bg-black text-white/60">after the gallery</section>
    </>
  );
}
