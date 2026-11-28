"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";

type Stat = { value: string; label: string; color: string };
const DEMO: Stat[] = [
  { value: "12K+", label: "Projects", color: "#33d0ff" },
  { value: "40", label: "Countries", color: "#ffc533" },
  { value: "98%", label: "Retention", color: "#03e65b" },
  { value: "250+", label: "Integrations", color: "#ff3386" },
];

const CSS = `
.hp{position:relative;background:#000;color:#fff}
.hp-hex{position:relative;height:min(62vw,100vh);perspective:40vw;overflow:hidden;display:flex;align-items:center;justify-content:center;touch-action:pan-y;cursor:grab}
.hp-hex:active{cursor:grabbing}
.hp-prism{--w:50vw;position:relative;width:var(--w);height:100%;transform-style:preserve-3d;transform:rotateY(var(--rot,180deg));transition:transform 1.1s cubic-bezier(.16,1,.3,1)}
.hp-prism.is-dragging{transition:none}
.hp-side{position:absolute;inset:0;display:grid;place-items:center;backface-visibility:hidden;pointer-events:none;
  transform:rotateY(calc(var(--i)*60deg)) translateZ(calc(var(--w)*.866)) rotateY(180deg)}
.hp-stat{color:var(--c);text-align:center;font-family:Archivo,system-ui,sans-serif;font-weight:900;text-transform:uppercase}
.hp-stat b{display:block;font-stretch:62%;font-size:24vw;line-height:.8}
.hp-stat small{display:block;font-size:3.4vw;line-height:.9}
.hp-arrow{position:absolute;top:50%;translate:0 -50%;z-index:2;width:3rem;height:3rem;border-radius:50%;background:#000;color:#fff;border:1px solid rgb(255 255 255/.25);font-size:1.25rem;cursor:pointer;transition:scale .3s}
.hp-arrow:hover{scale:.9}
.hp-arrow--prev{left:1vw}.hp-arrow--next{right:1vw}
.hp-live{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
@media (max-width:767px){
  .hp-hex{height:95vw;perspective:55vw}.hp-prism{--w:80vw}
  .hp-stat b{font-size:34vw}.hp-stat small{font-size:5vw}
  .hp-arrow{top:auto;bottom:.5rem;translate:none}
}
@media (prefers-reduced-motion:reduce){.hp-prism{transition:none}}`;

export default function HexPrismCarousel({ stats = DEMO }: { stats?: Stat[] }) {
  const sides = [...stats, ...stats].slice(0, 6);
  const hex = useRef<HTMLDivElement>(null);
  const prism = useRef<HTMLDivElement>(null);
  const step = useRef<(dir: number) => void>(() => {});
  const [centre, setCentre] = useState(0);

  useEffect(() => {
    const h = hex.current!, pr = prism.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rot = 180, startX = 0, startRot = 0, dragging = false;
    let auto: ReturnType<typeof setInterval> | undefined;
    const set = (v: number) => {
      pr.style.setProperty("--rot", `${v}deg`);
      const k = (((Math.round((180 - v) / 60)) % 6) + 6) % 6;
      setCentre(k % stats.length);
    };
    const snap = () => { rot = Math.round((rot - 180) / 60) * 60 + 180; set(rot); };
    const play = () => { clearInterval(auto); if (!reduced) auto = setInterval(() => { rot -= 60; set(rot); }, 3500); };
    step.current = dir => { rot -= dir * 60; set(rot); play(); };

    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button")) return;
      dragging = true; startX = e.clientX; startRot = rot;
      pr.classList.add("is-dragging"); h.setPointerCapture(e.pointerId); clearInterval(auto);
    };
    const move = (e: PointerEvent) => { if (dragging) { rot = startRot + (e.clientX - startX) * (60 / (innerWidth * 0.35)); set(rot); } };
    const up = () => { if (!dragging) return; dragging = false; pr.classList.remove("is-dragging"); snap(); play(); };
    const pause = () => clearInterval(auto);
    h.addEventListener("pointerdown", down); h.addEventListener("pointermove", move);
    h.addEventListener("pointerup", up); h.addEventListener("pointercancel", up);
    h.addEventListener("mouseenter", pause); h.addEventListener("mouseleave", play);
    h.addEventListener("focusin", pause); h.addEventListener("focusout", play);
    set(rot); play();
    return () => {
      clearInterval(auto);
      h.removeEventListener("pointerdown", down); h.removeEventListener("pointermove", move);
      h.removeEventListener("pointerup", up); h.removeEventListener("pointercancel", up);
      h.removeEventListener("mouseenter", pause); h.removeEventListener("mouseleave", play);
      h.removeEventListener("focusin", pause); h.removeEventListener("focusout", play);
    };
  }, [stats.length]);

  const c = stats[centre];
  return (
    <section className="hp" aria-label="Key numbers">
      <style>{CSS}</style>
      <div ref={hex} className="hp-hex" role="region" aria-roledescription="carousel">
        <div ref={prism} className="hp-prism">
          {sides.map((s, i) => (
            <div key={i} className="hp-side" style={{ "--i": i } as CSSProperties} aria-hidden="true">
              <div className="hp-stat" style={{ "--c": s.color } as CSSProperties}><b>{s.value}</b><small>{s.label}</small></div>
            </div>
          ))}
        </div>
        <button type="button" data-prev className="hp-arrow hp-arrow--prev" aria-label="Previous" onClick={() => step.current(-1)}>‹</button>
        <button type="button" data-next className="hp-arrow hp-arrow--next" aria-label="Next" onClick={() => step.current(1)}>›</button>
        <p className="hp-live" aria-live="polite">{c ? `${c.value} ${c.label} — ${centre + 1} of ${stats.length}` : ""}</p>
      </div>
    </section>
  );
}
