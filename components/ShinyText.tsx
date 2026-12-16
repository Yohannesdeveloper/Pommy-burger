"use client";

import { useRef, type ReactNode } from "react";

interface ShinyTextProps {
  children: ReactNode;
  className?: string;
  speed?: number;
}

export default function ShinyText({ children, className = "", speed = 3 }: ShinyTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={containerRef}
      className={`shiny-text ${className}`}
      style={{
        "--shiny-speed": `${speed}s`,
      } as React.CSSProperties}
    >
      {children}
      <div className="shiny-sheen" />
    </div>
  );
}
