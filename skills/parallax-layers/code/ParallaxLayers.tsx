"use client";
import { useEffect, useRef } from "react";

type Layer = { label: string; speed: number; hue: number; x: string; y: string; size: string };
const DEMO: Layer[] = [
  { label: "far", speed: -0.3, hue: 260, x: "8%", y: "18%", size: "22rem" },
  { label: "mid", speed: 0.15, hue: 190, x: "62%", y: "12%", size: "16rem" },
  { label: "near", speed: 0.4, hue: 330, x: "70%", y: "58%", size: "10rem" },
  { label: "nearest", speed: 0.6, hue: 40, x: "18%", y: "66%", size: "7rem" },
];

export default function ParallaxLayers({ layers = DEMO }: { layers?: Layer[] }) {
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = refs.current.map((el, i) => ({ el, speed: layers[i].speed, y0: 0 }));
    const measure = () => items.forEach(L => {
      if (!L.el) return;
      L.el.style.transform = "";
      const r = L.el.getBoundingClientRect();
      L.y0 = r.top + scrollY + r.height / 2;
    });
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      for (const L of items) {
        if (!L.el) continue;
        const d = L.y0 - (scrollY + innerHeight / 2);
        if (Math.abs(d) > innerHeight * 1.5) continue;
        const off = Math.max(-240, Math.min(240, d * L.speed));
        L.el.style.transform = `translate3d(0,${off}px,0)`;
      }
    };
    measure();
    addEventListener("resize", measure);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", measure); };
  }, [layers]);

  return (
    <div className="bg-black text-white">
      <section className="relative h-[160vh] overflow-hidden pt-[40vh]">
        {layers.map((l, i) => (
          <div key={l.label} ref={el => { refs.current[i] = el; }} aria-hidden="true"
            className="absolute rounded-full will-change-transform"
            style={{ left: l.x, top: l.y, width: l.size, height: l.size, background: `radial-gradient(circle at 30% 30%, hsl(${l.hue} 90% 65%), hsl(${l.hue + 30} 80% 35%))` }} />
        ))}
        <h2 className="sticky top-[40vh] z-10 text-center text-[clamp(2.5rem,8vw,7rem)] font-black uppercase leading-none">Depth on scroll</h2>
      </section>
      <section className="grid h-screen place-items-center text-white/60">keep scrolling</section>
    </div>
  );
}
