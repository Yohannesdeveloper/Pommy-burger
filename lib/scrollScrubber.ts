export type ScrubMode = "video" | "canvas";

export interface ScrubControllerOptions {
  video: HTMLVideoElement;
  canvas?: HTMLCanvasElement | null;
  mode?: ScrubMode;
  lerpFactor?: number;
  targetFps?: number;
  onReady?: (duration: number) => void;
  onFrame?: (progress: number, currentTime: number, duration: number) => void;
}

export interface ScrubController {
  setProgress: (progress: number, immediate?: boolean) => void;
  snapToEnd: () => void;
  destroy: () => void;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  srcWidth: number,
  srcHeight: number,
  dstWidth: number,
  dstHeight: number
) {
  if (!srcWidth || !srcHeight || !dstWidth || !dstHeight) return;
  const scale = Math.max(dstWidth / srcWidth, dstHeight / srcHeight);
  const drawWidth = srcWidth * scale;
  const drawHeight = srcHeight * scale;
  const offsetX = (dstWidth - drawWidth) * 0.5;
  const offsetY = (dstHeight - drawHeight) * 0.5;
  ctx.clearRect(0, 0, dstWidth, dstHeight);
  ctx.drawImage(source, offsetX, offsetY, drawWidth, drawHeight);
}

/**
 * Creates a bidirectional, rAF-interpolated scroll scrubber for HTML5 video.
 * Supports direct all-intraframe <video> seeking or pre-decoded <canvas> frames.
 */
export function createScrollScrubber({
  video,
  canvas = null,
  mode = "video",
  lerpFactor = 0.12,
  targetFps = 24,
  onReady,
  onFrame,
}: ScrubControllerOptions): ScrubController {
  let destroyed = false;
  let rafId = 0;
  let ready = false;
  let duration = 0;
  let targetTime = 0;
  let currentTime = 0;
  let pendingImmediate = false;
  let lastDrawnFrame = -1;

  const frames: ImageBitmap[] = [];
  let framesReady = false;

  const syncCanvasSize = () => {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      lastDrawnFrame = -1;
    }
  };

  const renderCanvasAt = (time: number) => {
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;
    syncCanvasSize();

    if (framesReady && frames.length > 0 && duration > 0) {
      const idx = Math.min(
        frames.length - 1,
        Math.max(0, Math.round((time / duration) * (frames.length - 1)))
      );
      if (idx !== lastDrawnFrame) {
        const frame = frames[idx];
        drawCover(ctx, frame, frame.width, frame.height, canvas.width, canvas.height);
        lastDrawnFrame = idx;
      }
      return;
    }

    if (video.readyState >= 2) {
      drawCover(
        ctx,
        video,
        video.videoWidth,
        video.videoHeight,
        canvas.width,
        canvas.height
      );
    }
  };

  const preloadCanvasFrames = async () => {
    if (mode !== "canvas" || !canvas || !duration) return;
    const totalFrames = Math.max(2, Math.round(duration * targetFps));
    const step = duration / (totalFrames - 1);

    for (let i = 0; i < totalFrames; i += 1) {
      if (destroyed) return;
      const seekTime = Math.min(duration - 0.001, i * step);
      await new Promise<void>((resolve) => {
        const onSeeked = () => {
          video.removeEventListener("seeked", onSeeked);
          resolve();
        };
        video.addEventListener("seeked", onSeeked, { once: true });
        video.currentTime = seekTime;
      });
      if (destroyed) return;
      if (typeof createImageBitmap === "function") {
        const bitmap = await createImageBitmap(video);
        frames.push(bitmap);
      }
    }
    if (!destroyed && frames.length > 0) {
      framesReady = true;
      renderCanvasAt(currentTime);
    }
  };

  const tick = () => {
    if (destroyed) return;

    if (ready && duration > 0) {
      if (pendingImmediate) {
        currentTime = targetTime;
        pendingImmediate = false;
      } else {
        const diff = targetTime - currentTime;
        currentTime = Math.abs(diff) < 0.0005 ? targetTime : currentTime + diff * lerpFactor;
      }

      if (mode === "canvas" && framesReady) {
        renderCanvasAt(currentTime);
      } else if (!video.seeking && Math.abs(video.currentTime - currentTime) > 0.002) {
        video.currentTime = currentTime;
        if (mode === "canvas") {
          renderCanvasAt(currentTime);
        }
      }

      onFrame?.(clamp01(currentTime / duration), currentTime, duration);
    }

    rafId = window.requestAnimationFrame(tick);
  };

  const handleMetadata = () => {
    if (destroyed) return;
    if (!Number.isFinite(video.duration) || video.duration <= 0) return;
    duration = video.duration;
    ready = true;
    video.pause();
    pendingImmediate = true;
    onReady?.(duration);

    if (mode === "canvas" && frames.length === 0) {
      void preloadCanvasFrames();
    }
  };

  if (video.readyState >= 1 && Number.isFinite(video.duration) && video.duration > 0) {
    queueMicrotask(handleMetadata);
  } else {
    video.addEventListener("loadedmetadata", handleMetadata, { once: true });
  }

  rafId = window.requestAnimationFrame(tick);

  return {
    setProgress(progress: number, immediate = false) {
      if (!ready || duration <= 0) return;
      const clamped = clamp01(progress);
      targetTime = clamped * duration;
      if (immediate) {
        currentTime = targetTime;
        pendingImmediate = true;
        if (!video.seeking) {
          video.currentTime = currentTime;
        }
        if (mode === "canvas") {
          renderCanvasAt(currentTime);
        }
        onFrame?.(clamped, currentTime, duration);
      }
    },
    snapToEnd() {
      if (!ready || duration <= 0) return;
      const finalTime = Math.max(0, duration - 0.04);
      targetTime = finalTime;
      currentTime = finalTime;
      pendingImmediate = true;
      if (!video.seeking) {
        video.currentTime = finalTime;
      }
      if (mode === "canvas") {
        renderCanvasAt(finalTime);
      }
      onFrame?.(1, finalTime, duration);
    },
    destroy() {
      destroyed = true;
      window.cancelAnimationFrame(rafId);
      video.removeEventListener("loadedmetadata", handleMetadata);
      for (const bitmap of frames) {
        bitmap.close();
      }
      frames.length = 0;
    },
  };
}
