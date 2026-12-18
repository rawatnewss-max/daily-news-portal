"use client";

import { Children, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function LeadCarousel({ children }: { children: ReactNode }) {
  const count = Children.count(children);
  const [slide, setSlide] = useState(0);
  const touch = useRef<{x:number; y:number} | null>(null);
  function step(by: number) { setSlide(current => (current + count + by) % count); }
  return (
    <section className="leads" aria-label="मुख्य खबरें" aria-roledescription="स्लाइड शो"
      onKeyDown={e => {
        if (e.target !== e.currentTarget && (e.target as HTMLElement).closest(".lead")) return;
        if (e.key === "ArrowLeft") step(-1);
        if (e.key === "ArrowRight") step(1);
      }}
      onTouchStart={event => {const p = event.touches[0]; touch.current = { x: p.clientX, y: p.clientY };}}
      onTouchEnd={event => {
        const p = event.changedTouches[0];
        if (!touch.current || !p) return;
        const dx = p.clientX - touch.current.x;
        if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(p.clientY - touch.current.y)) step(dx > 0 ? -1 : 1);
        touch.current = null;
      }}>
      <div className="slide-track" aria-live="polite" style={{ transform: "translateX(-" + slide * 100 + "%)" }}>
        {Children.map(children, (item, index) =>
          <div className="slide" aria-hidden={index !== slide} inert={index !== slide}>{item}</div>
        )}
      </div>
      {count > 1 && (
        <div className="slide-switch">
          <div className="slide-dots">
            {Array.from({length: count}, (_, i) => (
              <button key={i} aria-label={"मुख्य खबर " + (i + 1)} aria-current={slide === i} onClick={() => setSlide(i)}><span/></button>
            ))}
          </div>
          <button className="slide-arrow" aria-label="पिछली खबर" onClick={() => step(-1)}><ChevronLeft size={21}/></button>
          <button className="slide-arrow" aria-label="अगली खबर" onClick={() => step(1)}><ChevronRight size={21}/></button>
        </div>
      )}
    </section>
  );
}
