"use client";
import { useEffect, useRef, type ReactNode } from "react";

type Props = { children?: ReactNode; strength?: number; onClick?: () => void };

export default function MagneticButton({ children = "Let's talk", strength = 0.35, onClick }: Props) {
  const btn = useRef<HTMLButtonElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const b = btn.current!, l = label.current!;
    let px = -1e4, py = -1e4, x = 0, y = 0, raf = 0;
    const clamp = (v: number) => Math.max(-24, Math.min(24, v));
    const frame = () => {
      const r = b.getBoundingClientRect();
      const cx = r.left + r.width / 2 - x, cy = r.top + r.height / 2 - y;   // centre at rest
      const inside = px > r.left - x - 40 && px < r.right - x + 40 && py > r.top - y - 40 && py < r.bottom - y + 40;
      const tx = inside ? clamp((px - cx) * strength) : 0, ty = inside ? clamp((py - cy) * strength) : 0;
      if (!inside) {   // spring home with CSS
        b.classList.add("is-home"); b.style.translate = "0px 0px"; l.style.translate = "0px 0px"; x = y = 0; raf = 0; return;
      }
      b.classList.remove("is-home");
      x += (tx - x) * 0.15; y += (ty - y) * 0.15;
      b.style.translate = `${x}px ${y}px`;
      l.style.translate = `${x * 0.43}px ${y * 0.43}px`;
      raf = requestAnimationFrame(frame);
    };
    const onMove = (e: PointerEvent) => { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(frame); };
    addEventListener("pointermove", onMove, { passive: true });
    return () => { removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, [strength]);

  return (
    <section className="relative grid min-h-[60vh] place-items-center bg-black">
      <style>{`.mb.is-home,.mb.is-home>span{transition:translate .7s cubic-bezier(.22,1.4,.36,1)}`}</style>
      <div className="relative">
        <button ref={btn} type="button" onClick={onClick} data-magnetic
          className="mb inline-flex cursor-pointer rounded-full bg-white px-7 py-4 text-lg font-semibold text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6e60ee]">
          <span ref={label} className="inline-block">{children}</span>
        </button>
        {/* demo-only probe so a screenshot tool can hover near the top-left corner */}
        <span data-magnet-probe aria-hidden="true" className="absolute -left-6 -top-6 h-4 w-4" />
      </div>
    </section>
  );
}
