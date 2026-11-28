"use client";
import { useEffect, useRef, useState } from "react";

function buildGlassFilter(el: HTMLElement, radius = 20, blur = 12) {
  const chromium = "chrome" in window && !/Firefox|FxiOS/.test(navigator.userAgent);
  if (!chromium) return () => {};                       // Safari/Firefox ignore url() in backdrop-filter
  const id = "glass-" + Math.random().toString(36).slice(2, 7);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.setAttribute("aria-hidden", "true");
  svg.style.position = "absolute";
  document.body.appendChild(svg);
  const build = () => {
    const { width: w, height: h } = el.getBoundingClientRect();
    if (!w) return;
    const map = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><defs>
      <linearGradient id="r" x1="100%" y1="0%" x2="0%" y2="0%"><stop offset="0%" stop-color="#0000"/><stop offset="100%" stop-color="red"/></linearGradient>
      <linearGradient id="b" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#0000"/><stop offset="12%" stop-color="#0000"/><stop offset="88%" stop-color="blue"/><stop offset="100%" stop-color="blue"/></linearGradient></defs>
      <rect width="${w}" height="${h}" fill="black"/><rect width="${w}" height="${h}" rx="${radius}" fill="url(#r)"/>
      <rect width="${w}" height="${h}" rx="${radius}" fill="url(#b)" style="mix-blend-mode:difference"/>
      <rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="${radius}" fill="hsl(0 0% 50% / .75)" style="filter:blur(6px)"/></svg>`;
    const chan = (scale: number, m: string, name: string) =>
      `<feDisplacementMap in="SourceGraphic" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G" result="d${name}"/><feColorMatrix in="d${name}" type="matrix" values="${m}" result="${name}"/>`;
    svg.innerHTML = `<filter id="${id}" color-interpolation-filters="sRGB" x="-15%" y="-15%" width="130%" height="130%">
      <feImage href="data:image/svg+xml,${encodeURIComponent(map)}" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>
      ${chan(-60, "1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0", "red")}
      ${chan(-48, "0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0", "green")}
      ${chan(-36, "0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0", "blue")}
      <feBlend in="red" in2="green" mode="screen" result="rg"/><feBlend in="rg" in2="blue" mode="screen"/></filter>`;
    el.style.backdropFilter = `url(#${id}) blur(${blur}px)`;
    el.style.setProperty("-webkit-backdrop-filter", `url(#${id}) blur(${blur}px)`);
  };
  build();
  const ro = new ResizeObserver(build); ro.observe(el);
  return () => { ro.disconnect(); svg.remove(); };
}

const DEMO_LINKS = ["Create", "Industry", "Business", "Learn", "Pricing"];

export default function LiquidGlassHeader({ links = DEMO_LINKS, logo = "YOURBRAND" }: { links?: string[]; logo?: string }) {
  const glass = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => buildGlassFilter(glass.current!), []);
  useEffect(() => {
    const onScroll = () => glass.current?.style.setProperty("--glass", scrollY > 40 ? "1" : "0");
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="bg-black text-white">
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-4 px-3 py-2 xl:px-8 xl:py-6">
        <div ref={glass} aria-hidden="true"
          className="absolute inset-0 -z-10 bg-black/10 opacity-[var(--glass,0)] backdrop-blur-[12px] transition-opacity duration-500 motion-reduce:transition-none" />
        <a href="#" className="text-xl font-black tracking-wide">{logo}</a>
        <nav aria-label="Main" className="hidden gap-10 text-sm font-medium lg:flex">
          {links.map(l => <a key={l} href="#" className="opacity-90 hover:opacity-100">{l}</a>)}
        </nav>
        <div className="flex items-center gap-3">
          <a href="#" className="hidden rounded-full border-2 border-white/35 px-5 py-2 text-sm lg:inline-block">Tutorial</a>
          <a href="#" className="rounded-full bg-white px-5 py-2 text-sm font-medium text-black">Log in</a>
          <button type="button" aria-label="Menu" aria-expanded={open} aria-controls="glass-sheet" onClick={() => setOpen(o => !o)}
            className="grid h-10 w-10 place-items-center rounded-full border border-white/25 lg:hidden">☰</button>
        </div>
      </header>
      {open && (
        <div id="glass-sheet" role="dialog" aria-modal="true" className="fixed inset-0 z-40 flex flex-col gap-6 bg-black/95 px-6 pt-24 text-3xl font-black uppercase lg:hidden">
          {links.map(l => <a key={l} href="#" onClick={() => setOpen(false)}>{l}</a>)}
        </div>
      )}
      <main>
        {[0, 1, 2, 3].map(i => (
          <section key={i} className="flex h-[60vh] items-center justify-center text-[14vw] font-black uppercase"
            style={{ background: `linear-gradient(120deg, hsl(${i * 70 + 200} 85% 55%), hsl(${i * 70 + 260} 85% 40%))` }}>Glass {i + 1}</section>
        ))}
      </main>
    </div>
  );
}
