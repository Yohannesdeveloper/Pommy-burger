"use client";

import { useEffect, useRef } from "react";

interface WavesBackgroundProps {
  className?: string;
  color?: string;
  waveCount?: number;
  amplitude?: number;
  speed?: number;
}

export default function WavesBackground({
  className = "",
  color = "rgba(227, 38, 54, 0.08)",
  waveCount = 3,
  amplitude = 30,
  speed = 0.002,
}: WavesBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = canvas.width = canvas.offsetWidth * 2;
    let height = canvas.height = canvas.offsetHeight * 2;
    ctx.scale(2, 2);

    const waves = Array.from({ length: waveCount }, (_, i) => ({
      offset: i * 2,
      speed: speed * (1 + i * 0.3),
      amplitude: amplitude * (1 - i * 0.2),
      phase: Math.random() * Math.PI * 2,
    }));

    let time = 0;

    const animate = () => {
      ctx.clearRect(0, 0, width / 2, height / 2);

      waves.forEach((wave, index) => {
        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;

        for (let x = 0; x <= width / 2; x += 2) {
          const y =
            height / 2 +
            Math.sin((x * 0.01 + time * wave.speed + wave.phase) * wave.offset) *
              wave.amplitude;
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        ctx.stroke();
      });

      time += 1;
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      width = canvas.width = canvas.offsetWidth * 2;
      height = canvas.height = canvas.offsetHeight * 2;
      ctx.scale(2, 2);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [color, waveCount, amplitude, speed]);

  return (
    <div className={`waves-bg ${className}`}>
      <canvas ref={canvasRef} />
    </div>
  );
}
