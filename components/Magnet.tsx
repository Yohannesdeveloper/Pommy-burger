"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";

interface MagnetProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

/**
 * Spring-damped magnetic wrapper that pulls interactive elements toward the cursor.
 */
export default function Magnet({
  children,
  strength = 18,
  className = "",
}: MagnetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0, scale: 1 });
  const current = useRef({ x: 0, y: 0, scale: 1 });
  const rafId = useRef<number>(0);

  useEffect(() => {
    let active = true;
    const tick = () => {
      if (!active) return;
      const el = ref.current;
      if (el) {
        current.current.x += (target.current.x - current.current.x) * 0.18;
        current.current.y += (target.current.y - current.current.y) * 0.18;
        current.current.scale += (target.current.scale - current.current.scale) * 0.18;

        const { x, y, scale } = current.current;
        if (Math.abs(x) > 0.02 || Math.abs(y) > 0.02 || Math.abs(scale - 1) > 0.001) {
          el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
        } else if (target.current.x === 0 && target.current.y === 0) {
          el.style.transform = "translate3d(0px, 0px, 0) scale(1)";
        }
      }
      rafId.current = window.requestAnimationFrame(tick);
    };
    rafId.current = window.requestAnimationFrame(tick);
    return () => {
      active = false;
      window.cancelAnimationFrame(rafId.current);
    };
  }, []);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    target.current = {
      x: dx * strength,
      y: dy * strength,
      scale: 1.03,
    };
  };

  const handleMouseLeave = () => {
    target.current = { x: 0, y: 0, scale: 1 };
  };

  return (
    <div
      ref={ref}
      className={`magnet-wrap ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </div>
  );
}
