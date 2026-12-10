"use client";
import { useEffect, useRef } from 'react';

/* Subtle fade-up on scroll. SSR/no-JS renders content fully visible;
   the hidden initial state is only applied once JS can observe it. */
export default function Reveal({ children, className = '', delay = 0 }: {
  children: React.ReactNode; className?: string; delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.classList.add('reveal-init');
    if (delay) el.style.transitionDelay = `${delay}ms`;
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting) { el.classList.add('reveal-in'); io.disconnect(); }
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [delay]);

  return <div ref={ref} className={className}>{children}</div>;
}
