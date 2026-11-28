"use client";
import { useEffect, useRef, type ReactNode } from "react";

const CSS = `
.gb{position:relative;isolation:isolate;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:999px;
  padding:1rem 1.5rem;font:500 1.125rem/1.2 system-ui,sans-serif;text-decoration:none;cursor:pointer;transition:transform .3s cubic-bezier(0,0,.2,1),background-color .2s}
.gb:active{transform:scale(.95)}
.gb:focus-visible{outline:2px solid #6e60ee;outline-offset:3px}
.gb--sm{padding:.5rem 1.25rem;font-size:.875rem}
.gb--primary{background:#fff;color:#000}
.gb--secondary{background:transparent;color:#fff;box-shadow:inset 0 0 0 2px rgb(255 255 255/.35)}
.gb>canvas{position:absolute;top:-1px;left:-1px;width:calc(100% + 2px);height:calc(100% + 2px);pointer-events:none}
.gb>span{position:relative;z-index:1;transition:color .4s cubic-bezier(0,0,.2,1) .15s}
.gb--secondary.is-hover>span{color:#000}
@media (hover:none),(prefers-reduced-motion:reduce){
  .gb>canvas{display:none}
  .gb--primary:hover{background:#d9d6ff}
  .gb--secondary:hover{background:#fff}.gb--secondary:hover>span{color:#000}
}`;

type Props = { children?: ReactNode; variant?: "primary" | "secondary"; size?: "lg" | "sm"; href?: string; onClick?: () => void };

export default function GooeyButton({ children = "Get started", variant = "primary", size = "lg", href, onClick }: Props) {
  const ref = useRef<HTMLAnchorElement & HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (matchMedia("(hover: none), (prefers-reduced-motion: reduce)").matches) return;
    const btn = ref.current!, c = canvasRef.current!, ctx = c.getContext("2d")!;
    const fill = variant === "primary" ? "#d9d6ff" : "#ffffff";
    const st = { x: 0, y: 0, tx: 0, ty: 0, r: 0, target: 0, raf: 0, t: 0 };
    let w = 0, h = 0, dpr = 1;
    const resize = () => {
      const r = btn.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2); w = r.width + 2; h = r.height + 2;
      c.width = w * dpr; c.height = h * dpr;
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(btn);

    const draw = () => {
      st.t += 1 / 60; st.r += (st.target - st.r) * 0.12; st.x += (st.tx - st.x) * 0.2; st.y += (st.ty - st.y) * 0.2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      if (st.r > 0.5) {
        ctx.fillStyle = fill; ctx.beginPath();
        for (let i = 0, n = 56; i <= n; i++) {
          const a = (i / n) * Math.PI * 2;
          const rr = st.r * (1 + 0.07 * Math.sin(a * 3 + st.t * 6) + 0.04 * Math.sin(a * 5 - st.t * 4));
          const px = st.x + Math.cos(a) * rr, py = st.y + Math.sin(a) * rr;
          if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
        }
        ctx.fill();
      }
      st.raf = Math.abs(st.target - st.r) > 0.5 ? requestAnimationFrame(draw) : 0;
    };
    const kick = () => { if (!st.raf) st.raf = requestAnimationFrame(draw); };
    const local = (e: PointerEvent): [number, number] => { const r = btn.getBoundingClientRect(); return [e.clientX - r.left + 1, e.clientY - r.top + 1]; };
    const enter = (e: PointerEvent) => { [st.x, st.y] = local(e); st.tx = st.x; st.ty = st.y; st.target = Math.hypot(w, h) * 1.05; btn.classList.add("is-hover"); kick(); };
    const move = (e: PointerEvent) => { [st.tx, st.ty] = local(e); };
    const leave = (e: PointerEvent) => { [st.tx, st.ty] = local(e); st.target = 0; btn.classList.remove("is-hover"); kick(); };
    const focus = () => { st.x = st.tx = w / 2; st.y = st.ty = h / 2; st.target = Math.hypot(w, h); btn.classList.add("is-hover"); kick(); };
    const blur = () => { st.target = 0; btn.classList.remove("is-hover"); kick(); };
    btn.addEventListener("pointerenter", enter); btn.addEventListener("pointermove", move); btn.addEventListener("pointerleave", leave);
    btn.addEventListener("focus", focus); btn.addEventListener("blur", blur);
    return () => {
      cancelAnimationFrame(st.raf); ro.disconnect();
      btn.removeEventListener("pointerenter", enter); btn.removeEventListener("pointermove", move); btn.removeEventListener("pointerleave", leave);
      btn.removeEventListener("focus", focus); btn.removeEventListener("blur", blur);
    };
  }, [variant]);

  const cls = `gb gb--${variant}${size === "sm" ? " gb--sm" : ""}`;
  const inner = (<><canvas ref={canvasRef} aria-hidden="true" /><span>{children}</span><style>{CSS}</style></>);
  return href
    ? <a ref={ref} href={href} className={cls} data-gooey>{inner}</a>
    : <button ref={ref} type="button" onClick={onClick} className={cls} data-gooey>{inner}</button>;
}
