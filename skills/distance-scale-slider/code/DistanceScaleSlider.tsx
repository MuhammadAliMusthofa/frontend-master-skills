"use client";
import { useEffect, useRef } from "react";

type Person = { name: string; role: string; hue: number };
const DEMO: Person[] = [
  { name: "Ayla Moreno", role: "Illustrator", hue: 330 },
  { name: "Kenji Hart", role: "Motion designer", hue: 200 },
  { name: "Sara Okafor", role: "Art director", hue: 45 },
  { name: "Leo Brandt", role: "3D artist", hue: 140 },
  { name: "Mina Park", role: "Photographer", hue: 260 },
  { name: "Tomás Reyes", role: "Concept artist", hue: 15 },
];
const ACCENTS = ["#ff3386", "#33d0ff", "#ffc533", "#03e65b"];

export default function DistanceScaleSlider({ people = DEMO }: { people?: Person[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const s = scroller.current!;
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = s.scrollLeft + s.clientWidth / 2;
      cards.current.forEach(c => {
        if (!c) return;
        const t = Math.min(1, Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) / c.offsetWidth);
        c.style.transform = `scale(${1 - 0.15 * t})`;
        c.style.opacity = String(1 - 0.55 * t);
      });
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };

    // mouse drag (touch scrolls natively)
    let dragging = false, startX = 0, startLeft = 0;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || (e.target as HTMLElement).closest("button")) return;
      dragging = true; startX = e.clientX; startLeft = s.scrollLeft;
      s.classList.add("snap-none", "cursor-grabbing"); s.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => { if (dragging) s.scrollLeft = startLeft - (e.clientX - startX); };
    const up = () => { if (!dragging) return; dragging = false; s.classList.remove("snap-none", "cursor-grabbing"); };

    s.addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    s.addEventListener("pointerdown", down); s.addEventListener("pointermove", move);
    s.addEventListener("pointerup", up); s.addEventListener("pointercancel", up);
    update();
    return () => {
      cancelAnimationFrame(raf);
      s.removeEventListener("scroll", queue); removeEventListener("resize", queue);
      s.removeEventListener("pointerdown", down); s.removeEventListener("pointermove", move);
      s.removeEventListener("pointerup", up); s.removeEventListener("pointercancel", up);
    };
  }, [people]);

  const step = (dir: number) => {
    const s = scroller.current!, c = cards.current[0];
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    s.scrollBy({ left: dir * ((c?.offsetWidth ?? 300) + 24), behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <section className="bg-black py-16 text-white">
      <div ref={scroller} role="region" aria-roledescription="carousel" aria-label="People" tabIndex={0}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto px-[calc(50%-35vw)] py-8 [scrollbar-width:none] md:px-[calc(50%-11vw)]">
        {people.map((p, i) => (
          <article key={p.name} ref={el => { cards.current[i] = el; }} onFocus={e => e.currentTarget.scrollIntoView({ inline: "center", block: "nearest" })}
            tabIndex={-1} className="w-[70vw] flex-none snap-center md:w-[22vw]">
            <div className="aspect-[4/5] rounded-2xl" style={{ background: `linear-gradient(160deg, hsl(${p.hue} 70% 55%), hsl(${p.hue + 40} 60% 20%))` }} />
            <h3 className="mt-4 text-2xl font-black uppercase" style={{ color: ACCENTS[i % ACCENTS.length] }}>{p.name}</h3>
            <p className="text-sm text-[#999]">{p.role}</p>
          </article>
        ))}
      </div>
      <div className="flex justify-center gap-3">
        <button type="button" data-prev onClick={() => step(-1)} aria-label="Previous" className="h-12 w-12 rounded-full border border-white/25 bg-black transition-[scale] hover:scale-90">‹</button>
        <button type="button" data-next onClick={() => step(1)} aria-label="Next" className="h-12 w-12 rounded-full border border-white/25 bg-black transition-[scale] hover:scale-90">›</button>
      </div>
    </section>
  );
}
