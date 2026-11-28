"use client";
import { useEffect, useRef, type CSSProperties } from "react";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (e0: number, e1: number, x: number) => { const t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

type Row = { title: string; body: string; banner: string; color: string };
const DEMO: Row[] = [
  { title: "Images that sell", body: "Generate on-brand visuals in seconds, then refine every detail.", banner: "IMAGES", color: "#ff3386" },
  { title: "Video in motion", body: "Turn a still into a moving shot with camera paths you control.", banner: "VIDEO ▶", color: "#ffc533" },
  { title: "Sound to match", body: "Score every clip with music and effects that fit the mood.", banner: "SOUND", color: "#03e65b" },
];

const CSS = `
.fr{background:#000;color:#fff;font-family:system-ui,sans-serif}
.fr-row{overflow-x:clip}
.fr-inner{min-height:100vh;display:flex;align-items:center;gap:4rem;padding:0 4vw;transform:scale(var(--s,1));opacity:var(--o,1)}
.fr-inner:focus-within{opacity:1}
.fr-copy{flex:0 0 34%}
.fr-copy h2{margin:0 0 1rem;font:900 clamp(2rem,3.4vw,3.5rem)/.95 Archivo,system-ui,sans-serif;text-transform:uppercase}
.fr-copy p{margin:0 0 2rem;color:#999;font-size:1.125rem}
.fr-btn{display:inline-block;border-radius:999px;padding:.9rem 1.4rem;background:#fff;color:#000;text-decoration:none;font-weight:500}
.fr-media{position:relative;flex:1;height:70vh}
.fr-frame{position:absolute;inset:0;border-radius:2rem;overflow:hidden}
.fr-frame>div{position:absolute;inset:-6%;animation:fr-kb 14s ease-in-out infinite alternate}
@keyframes fr-kb{from{transform:scale(1) translate(0,0)}to{transform:scale(1.12) translate(-2%,-2%)}}
.fr-banner{position:absolute;left:-12%;right:-6%;top:58%;padding:.1em .3em;background:var(--c);color:#000;font:900 clamp(3rem,8vw,8rem)/.82 Archivo,system-ui,sans-serif;text-transform:uppercase;white-space:nowrap;overflow:hidden;transform:rotate(-9deg) translateX(var(--bx,0%))}
@media (max-width:1023px),(prefers-reduced-motion:reduce){
  .fr-inner{flex-direction:column;align-items:stretch;gap:2rem;padding:4rem 1.25rem;min-height:0;transform:none;opacity:1}
  .fr-copy{flex:none}
  .fr-media{flex:none;height:60vh}
  .fr-banner{transform:rotate(-9deg)}
  .fr-frame>div{animation:none}
}`;

export default function FocusScaleRows({ rows = DEMO }: { rows?: Row[] }) {
  const secs = useRef<(HTMLElement | null)[]>([]);
  const inners = useRef<(HTMLDivElement | null)[]>([]);
  const banners = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const mq = matchMedia("(max-width: 1023px), (prefers-reduced-motion: reduce)");
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (mq.matches) return;
      secs.current.forEach((sec, i) => {
        const inner = inners.current[i], banner = banners.current[i];
        if (!sec || !inner || !banner) return;
        const r = sec.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) return;
        const d = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;   // signed distance from centre
        inner.style.setProperty("--s", String(1 - 0.1 * clamp(Math.abs(d))));
        inner.style.setProperty("--o", String(1 - smooth(0.3, 0.85, Math.abs(d))));
        banner.style.setProperty("--bx", `${-d * 18}%`);
      });
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="fr">
      <style>{CSS}</style>
      {rows.map((row, i) => (
        <section key={row.title} ref={el => { secs.current[i] = el; }} className="fr-row">
          <div ref={el => { inners.current[i] = el; }} className="fr-inner">
            <div className="fr-copy">
              <h2>{row.title}</h2>
              <p>{row.body}</p>
              <a href="#" className="fr-btn">Start now</a>
            </div>
            <div className="fr-media">
              <div className="fr-frame">
                <div style={{ background: `radial-gradient(circle at 30% 30%, ${row.color}, #111 70%)` }} />
              </div>
              <div ref={el => { banners.current[i] = el; }} className="fr-banner" style={{ "--c": row.color } as CSSProperties} aria-hidden="true">{row.banner}</div>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
