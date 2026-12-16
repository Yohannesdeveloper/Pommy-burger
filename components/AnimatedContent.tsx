"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface AnimatedContentProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  threshold?: number;
}

export default function AnimatedContent({
  children,
  delay = 0,
  className = "",
  threshold = 0.1,
}: AnimatedContentProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold }
    );

    const current = ref.current;
    if (current) {
      observer.observe(current);
    }

    return () => {
      if (current) observer.unobserve(current);
    };
  }, [threshold]);

  const delayClass = delay > 0 ? `delay-${Math.min(delay, 3)}` : "";

  return (
    <div ref={ref} className={`animated-content ${delayClass} ${className}`}>
      {children}
    </div>
  );
}
