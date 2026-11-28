"use client";
import { useEffect, useRef } from "react";

type Item = { title: string; body: string };
const DEMO: Item[] = [
  { title: "Realtime sync", body: "Changes land everywhere in under 50ms." },
  { title: "Edge caching", body: "Assets served from the closest region." },
  { title: "Role-based access", body: "Fine-grained permissions per project." },
  { title: "Audit trail", body: "Every action logged and searchable." },
  { title: "Webhooks", body: "Push events to your own services." },
  { title: "SSO", body: "Sign in with your company identity provider." },
];

const CSS = `
.sc-card{position:relative;border-radius:1rem;background:#0b0b0b;border:1px solid rgb(255 255 255/.08);padding:2rem}
.sc-card::before,.sc-card::after{content:"";position:absolute;inset:-1px;border-radius:inherit;opacity:0;transition:opacity .4s;pointer-events:none}
.sc-card::before{padding:1px;background:radial-gradient(400px circle at var(--x) var(--y),rgb(255 255 255/.45),transparent 40%);
  -webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#fff 0 0) content-box exclude,linear-gradient(#fff 0 0)}
.sc-card::after{background:radial-gradient(400px circle at var(--x) var(--y),rgb(255 255 255/.10),transparent 40%)}
.sc-grid.is-lit .sc-card::before,.sc-grid.is-lit .sc-card::after{opacity:1}
.sc-card:focus-within::before,.sc-card:focus-within::after{opacity:1;--x:50%;--y:50%}`;

export default function SpotlightCard({ items = DEMO }: { items?: Item[] }) {
  const grid = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const g = grid.current!;
    const move = (e: PointerEvent) => {
      for (const card of Array.from(g.children) as HTMLElement[]) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--x", `${e.clientX - r.left}px`);
        card.style.setProperty("--y", `${e.clientY - r.top}px`);
      }
    };
    const enter = () => g.classList.add("is-lit"), leave = () => g.classList.remove("is-lit");
    g.addEventListener("pointermove", move); g.addEventListener("pointerenter", enter); g.addEventListener("pointerleave", leave);
    return () => { g.removeEventListener("pointermove", move); g.removeEventListener("pointerenter", enter); g.removeEventListener("pointerleave", leave); };
  }, []);

  return (
    <section className="bg-black px-[4vw] py-24 text-white">
      <style>{CSS}</style>
      <div ref={grid} data-spotlight className="sc-grid mx-auto grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(it => (
          <article key={it.title} className="sc-card">
            <h3 className="relative z-10 mb-2 text-xl font-bold">{it.title}</h3>
            <p className="relative z-10 text-sm text-white/60">{it.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
