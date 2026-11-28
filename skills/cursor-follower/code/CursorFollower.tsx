"use client";
import { useEffect, useRef } from "react";

const CSS = `
.cf-dot,.cf-ring{position:fixed;left:0;top:0;pointer-events:none;z-index:9999;border-radius:50%;opacity:0;transition:opacity .3s}
.cf-dot{width:8px;height:8px;background:#fff}
.cf-ring{width:40px;height:40px;transition:opacity .3s,width .25s,height .25s,border-radius .25s}
.cf-ring>i{position:absolute;inset:0;border-radius:inherit;border:1.5px solid #fff;transition:transform .25s,background .25s}
.cf-visible{opacity:1}
.cf-ring.is-link{mix-blend-mode:difference}.cf-ring.is-link>i{transform:scale(1.6);background:#fff}
.cf-ring.is-text{width:2px;height:28px;border-radius:1px}.cf-ring.is-text>i{border:0;background:#fff}
.cf-ring.is-down>i{transform:scale(.8)}
.cf-hide-native,.cf-hide-native *{cursor:none!important}`;

export default function CursorFollower({ hideNative = false }: { hideNative?: boolean }) {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const d = dot.current!, r = ring.current!;
    const snap = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let px = -100, py = -100, rx = -100, ry = -100, raf = 0;
    const frame = () => {
      const k = snap ? 1 : 0.18;
      rx += (px - rx) * k; ry += (py - ry) * k;
      d.style.transform = `translate3d(${px}px,${py}px,0) translate(-50%,-50%)`;
      r.style.transform = `translate3d(${rx}px,${ry}px,0) translate(-50%,-50%)`;
      raf = requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => {
      px = e.clientX; py = e.clientY;
      d.classList.add("cf-visible"); r.classList.add("cf-visible");
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const over = (e: PointerEvent) => {
      const kind = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor]")?.dataset.cursor;
      r.classList.toggle("is-link", kind === "link"); r.classList.toggle("is-text", kind === "text");
    };
    const down = () => r.classList.add("is-down"), up = () => r.classList.remove("is-down");
    const leave = () => { d.classList.remove("cf-visible"); r.classList.remove("cf-visible"); cancelAnimationFrame(raf); raf = 0; };
    addEventListener("pointermove", move, { passive: true }); addEventListener("pointerover", over);
    addEventListener("pointerdown", down); addEventListener("pointerup", up);
    document.documentElement.addEventListener("pointerleave", leave);
    if (hideNative) area.current?.classList.add("cf-hide-native");
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move); removeEventListener("pointerover", over);
      removeEventListener("pointerdown", down); removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [hideNative]);

  return (
    <section ref={area} className="grid min-h-[70vh] place-items-center gap-6 bg-black px-6 text-center text-white">
      <style>{CSS}</style>
      <div ref={dot} className="cf-dot" aria-hidden="true" />
      <div ref={ring} className="cf-ring" aria-hidden="true"><i /></div>
      <div>
        <p data-cursor="text" className="mx-auto mb-8 max-w-md text-lg text-white/70">Move over this paragraph — the ring becomes a text bar.</p>
        <a href="#" data-cursor="link" className="text-4xl font-black uppercase underline decoration-2 underline-offset-8">Hover this link</a>
      </div>
    </section>
  );
}
