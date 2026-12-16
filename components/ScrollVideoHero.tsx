"use client";

import { useEffect, useRef, useState } from "react";
import { createScrollScrubber, type ScrubMode } from "@/lib/scrollScrubber";

interface ScrollVideoHeroProps {
  videoSrc?: string;
  mode?: ScrubMode;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Returns a 0..1 visibility envelope that fades in over [inStart, inEnd]
 * and fades out over [outStart, outEnd].
 */
function windowEnvelope(
  p: number,
  inStart: number,
  inEnd: number,
  outStart: number,
  outEnd: number
): number {
  const fadeIn = inStart === inEnd ? 1 : smoothstep(inStart, inEnd, p);
  const fadeOut = 1 - smoothstep(outStart, outEnd, p);
  return fadeIn * fadeOut;
}

export default function ScrollVideoHero({
  videoSrc = "/video_1.mp4",
  mode = "video",
}: ScrollVideoHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const smokeOverlayRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const calloutBunRef = useRef<HTMLDivElement>(null);
  const calloutCheeseRef = useRef<HTMLDivElement>(null);
  const calloutPattyRef = useRef<HTMLDivElement>(null);
  const finaleOverlayRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [isReady, setIsReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const container = containerRef.current;
    if (!video || !container) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const isReduced = motionQuery.matches;
    setReducedMotion(isReduced);

    const computeScrollProgress = (): number => {
      const rect = container.getBoundingClientRect();
      const scrollableDistance = Math.max(1, container.offsetHeight - window.innerHeight);
      return clamp01(-rect.top / scrollableDistance);
    };

    const applyOverlayTransforms = (p: number) => {
      // 1. 0% - 15% Smoke Reveal (visible immediately at 0%, fades out smoothly by 19%)
      const smokeAlpha = isReduced ? 0 : 1 - smoothstep(0.1, 0.19, p);
      if (smokeOverlayRef.current) {
        const lift = (1 - smokeAlpha) * -22;
        smokeOverlayRef.current.style.opacity = smokeAlpha.toFixed(4);
        smokeOverlayRef.current.style.transform = `translate3d(0, ${lift.toFixed(2)}px, 0)`;
      }
      if (scrollHintRef.current) {
        const hintAlpha = isReduced ? 0 : 1 - smoothstep(0.04, 0.12, p);
        scrollHintRef.current.style.opacity = hintAlpha.toFixed(4);
        scrollHintRef.current.style.transform = `translate3d(-50%, ${((1 - hintAlpha) * 10).toFixed(2)}px, 0)`;
      }

      // 2. 30% - 65% Exploded View (staggered ingredient callouts)
      const callouts: Array<{
        el: HTMLDivElement | null;
        inS: number;
        inE: number;
        outS: number;
        outE: number;
        xDir: number;
      }> = [
        { el: calloutBunRef.current, inS: 0.27, inE: 0.34, outS: 0.56, outE: 0.63, xDir: -16 },
        { el: calloutCheeseRef.current, inS: 0.31, inE: 0.38, outS: 0.58, outE: 0.65, xDir: 16 },
        { el: calloutPattyRef.current, inS: 0.35, inE: 0.42, outS: 0.6, outE: 0.67, xDir: -16 },
      ];

      for (const item of callouts) {
        if (!item.el) continue;
        const alpha = isReduced ? 0 : windowEnvelope(p, item.inS, item.inE, item.outS, item.outE);
        const shiftX = (1 - alpha) * item.xDir;
        const shiftY = (1 - alpha) * 14;
        item.el.style.opacity = alpha.toFixed(4);
        item.el.style.transform = `translate3d(${shiftX.toFixed(2)}px, ${shiftY.toFixed(2)}px, 0)`;
      }

      // 3. 80% - 100% Reassembled Finale
      const finaleAlpha = isReduced ? 1 : smoothstep(0.78, 0.87, p);
      if (finaleOverlayRef.current) {
        const lift = isReduced ? 0 : (1 - finaleAlpha) * 24;
        finaleOverlayRef.current.style.opacity = finaleAlpha.toFixed(4);
        finaleOverlayRef.current.style.transform = `translate3d(0, ${lift.toFixed(2)}px, 0)`;
        finaleOverlayRef.current.style.pointerEvents = finaleAlpha > 0.25 ? "auto" : "none";
      }

      // Progress hairline
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${(isReduced ? 1 : p).toFixed(4)})`;
      }
    };

    const scrubber = createScrollScrubber({
      video,
      canvas: mode === "canvas" ? canvasRef.current : null,
      mode,
      lerpFactor: 0.12,
      onReady: () => {
        setIsReady(true);
        if (isReduced) {
          scrubber.snapToEnd();
          applyOverlayTransforms(1);
        } else {
          const initialProgress = computeScrollProgress();
          scrubber.setProgress(initialProgress, true);
          applyOverlayTransforms(initialProgress);
        }
      },
      onFrame: (smoothedProgress) => {
        if (!isReduced) {
          applyOverlayTransforms(smoothedProgress);
        }
      },
    });

    if (isReduced) {
      applyOverlayTransforms(1);
      return () => scrubber.destroy();
    }

    const handleScroll = () => {
      scrubber.setProgress(computeScrollProgress(), false);
    };

    const handleResize = () => {
      scrubber.setProgress(computeScrollProgress(), true);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      scrubber.destroy();
    };
  }, [videoSrc, mode]);

  return (
    <div
      ref={containerRef}
      id="home"
      className="scroll-hero-track"
      aria-label="Interactive scroll-driven Pomi Burger showcase"
    >
      <div className="scroll-hero-sticky">
        <video
          ref={videoRef}
          src={videoSrc}
          className={`scroll-hero-video${mode === "canvas" ? " scroll-hero-video-hidden" : ""}`}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
        />

        {mode === "canvas" && (
          <canvas
            ref={canvasRef}
            className="scroll-hero-canvas"
            aria-hidden="true"
          />
        )}

        {/* Cinematic dark vignette & scrims for typography contrast */}
        <div className="scroll-hero-vignette" aria-hidden="true" />

        {/* Subtle loading state until metadata snaps */}
        {!isReady && (
          <div className="scroll-hero-loader" aria-hidden="true">
            <span className="scroll-hero-loader-dot" />
          </div>
        )}

        {/* Beat 1: 0% - 15% Smoke Reveal */}
        <div ref={smokeOverlayRef} className="scroll-hero-smoke-overlay">
          <p className="scroll-hero-eyebrow">
            <span className="ember-dot" aria-hidden="true" />
            FIRE · SMOKE · OBSESSION
          </p>
          <h1 className="scroll-hero-title">
            GOOD FOOD.
            <br />
            <span>NO SMALL</span>
            <br />
            TALK.
          </h1>
          <p className="scroll-hero-subtitle">
            Crisp-edged smash burgers emerging from the smoke. Scroll to dissect every layer.
          </p>
        </div>

        {!reducedMotion && (
          <div ref={scrollHintRef} className="scroll-hero-hint" aria-hidden="true">
            <span>SCROLL TO IGNITE</span>
            <i className="scroll-hero-hint-line" />
          </div>
        )}

        {/* Beat 2: 30% - 65% Exploded View Ingredient Callouts */}
        <div className="scroll-hero-callouts" aria-hidden="true">
          <div ref={calloutBunRef} className="hero-callout hero-callout-bun">
            <span className="hero-callout-index">01</span>
            <div>
              <strong>Brioche Bun</strong>
              <small>Toasted golden crown, brushed with butter</small>
            </div>
          </div>

          <div ref={calloutCheeseRef} className="hero-callout hero-callout-cheese">
            <span className="hero-callout-index">02</span>
            <div>
              <strong>Aged Cheddar &amp; House Sauce</strong>
              <small>Sharp melted cheddar &amp; smoky Pomi glaze</small>
            </div>
          </div>

          <div ref={calloutPattyRef} className="hero-callout hero-callout-patty">
            <span className="hero-callout-index">03</span>
            <div>
              <strong>Flame-Grilled Patty</strong>
              <small>Double-seared crust, juicy center</small>
            </div>
          </div>
        </div>

        {/* Beat 3: 80% - 100% Reassembled Finale */}
        <div ref={finaleOverlayRef} className="scroll-hero-finale">
          <p className="scroll-hero-eyebrow">
            <span className="ember-dot" aria-hidden="true" />
            THE POMI CLASSIC
          </p>
          <h2 className="scroll-hero-finale-title">
            ASSEMBLED FOR
            <br />
            <span>THE FIRST BITE.</span>
          </h2>
          <div className="scroll-hero-finale-actions">
            <a className="scroll-hero-cta-primary" href="#menu">
              Explore the Menu
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </a>
            <a className="scroll-hero-cta-secondary" href="#build">
              Order Now
            </a>
          </div>
        </div>

        {/* Bottom amber progress hairline */}
        <div className="scroll-hero-progress-track" aria-hidden="true">
          <div ref={progressBarRef} className="scroll-hero-progress-fill" />
        </div>
      </div>
    </div>
  );
}
