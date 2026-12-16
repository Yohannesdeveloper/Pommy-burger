"use client";

import { useRef, type ReactNode, MouseEvent } from "react";

interface GlareHoverProps {
  children: ReactNode;
  className?: string;
}

export default function GlareHover({ children, className = "" }: GlareHoverProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    ref.current.style.setProperty("--glare-x", `${x}%`);
    ref.current.style.setProperty("--glare-y", `${y}%`);
  };

  return (
    <div
      ref={ref}
      className={`glare-card ${className}`}
      onMouseMove={handleMouseMove}
    >
      {children}
    </div>
  );
}
