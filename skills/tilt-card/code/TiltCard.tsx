"use client";
import { useEffect, useRef } from "react";

export default function TiltCard({ title = "Tilt me", hue = 260 }: { title?: string; hue?: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const w = wrap.current!, c = card.current!;
    let rx = 0, ry = 0, s = 1, tx = 0, ty = 0, ts = 1, gx = 50, gy = 50, ny = 0, raf = 0;
    const frame = () => {
      rx += (tx - rx) * 0.1; ry += (ty - ry) * 0.1; s += (ts - s) * 0.1;
      c.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`;
      c.style.setProperty("--gx", `${gx}%`); c.style.setProperty("--gy", `${gy}%`);
      c.style.boxShadow = `0 ${20 + ny * 10}px 40px rgb(0 0 0 / .4)`;
      raf = Math.abs(tx - rx) + Math.abs(ty - ry) + Math.abs(ts - s) > 0.01 ? requestAnimationFrame(frame) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const move = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      tx = -ny * 12; ty = nx * 12; ts = 1.03;
      gx = ((nx + 1) / 2) * 100; gy = ((ny + 1) / 2) * 100;
      kick();
    };
    const leave = () => { tx = 0; ty = 0; ts = 1; ny = 0; kick(); };
    w.addEventListener("pointermove", move); w.addEventListener("pointerleave", leave);
    return () => { w.removeEventListener("pointermove", move); w.removeEventListener("pointerleave", leave); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section className="grid min-h-[80vh] place-items-center bg-black text-white">
      <div ref={wrap} className="relative inline-block [perspective:900px]">
        <div ref={card} className="relative aspect-[3/4] w-[min(20rem,80vw)] rounded-[1.25rem] shadow-[0_20px_40px_rgb(0_0_0/.4)] [transform-style:preserve-3d]">
          <div className="absolute inset-0 overflow-hidden rounded-[inherit]"
            style={{ background: `linear-gradient(150deg, hsl(${hue} 80% 60%), hsl(${hue + 50} 70% 30%))` }} />
          <div className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-overlay"
            style={{ background: "radial-gradient(circle at var(--gx,50%) var(--gy,50%), rgb(255 255 255 / .22), transparent 60%)" }} />
          <div className="absolute inset-x-6 bottom-6 [transform:translateZ(40px)]">
            <p className="text-sm text-white/70">Collector edition</p>
            <h3 className="text-3xl font-black uppercase">{title}</h3>
          </div>
        </div>
        {/* demo-only probe near the top-left corner for screenshots */}
        <span data-tilt-demo-corner aria-hidden="true" className="absolute left-3 top-3 h-4 w-4" />
      </div>
    </section>
  );
}
