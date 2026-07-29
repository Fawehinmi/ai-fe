"use client";
import { useEffect, useRef, type ReactNode } from "react";

interface SectionRevealProps {
  children: ReactNode;
  /** Delay in ms before the element becomes visible (for stagger effects) */
  delay?: number;
  className?: string;
}

/**
 * Wraps children in a div that fades and slides up once the element
 * enters the viewport. Uses IntersectionObserver — no scroll listeners.
 */
export default function SectionReveal({
  children,
  delay = 0,
  className = "",
}: SectionRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const timer = setTimeout(() => el.classList.add("visible"), delay);
          observer.unobserve(el);
          return () => clearTimeout(timer);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div ref={ref} className={`lp-reveal ${className}`}>
      {children}
    </div>
  );
}
