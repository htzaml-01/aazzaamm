import React, { useEffect, useRef, useState } from "react";

const GRAIN_TILE_SIZE = 192;
const FALLBACK_GRADIENT =
  "radial-gradient(circle at 20% 25%, rgba(255,255,255,0.08) 0 1px, transparent 1px), radial-gradient(circle at 75% 65%, rgba(0,0,0,0.12) 0 1px, transparent 1px)";

function createNoiseDataUrl(size: number, grainSize: number, monochrome: boolean): string {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;
  const step = Math.max(1, Math.floor(grainSize));

  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const base = Math.floor(Math.random() * 256);
      const jitter = Math.floor(Math.random() * 35) - 17;
      const r = monochrome ? base : Math.max(0, Math.min(255, base + jitter));
      const g = monochrome
        ? base
        : Math.max(0, Math.min(255, base + (Math.floor(Math.random() * 25) - 12)));
      const b = monochrome
        ? base
        : Math.max(0, Math.min(255, base + (Math.floor(Math.random() * 25) - 12)));

      for (let dy = 0; dy < step && y + dy < size; dy++) {
        for (let dx = 0; dx < step && x + dx < size; dx++) {
          const idx = ((y + dy) * size + (x + dx)) * 4;
          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          data[idx + 3] = 255;
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas.toDataURL("image/png");
}

export const GrainOverlay: React.FC<{
  opacity?: number;
  grainSize?: number;
  fps?: number;
}> = ({ opacity = 0.034, grainSize = 1, fps = 12 }) => {
  const [dataUrl, setDataUrl] = useState<string>(() =>
    typeof document !== "undefined"
      ? createNoiseDataUrl(GRAIN_TILE_SIZE, grainSize, true)
      : ""
  );
  const lastFrameRef = useRef<number>(0);

  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced) return;

    const frameInterval = 1000 / Math.max(1, fps);
    let rafId = 0;
    let cancelled = false;

    const loop = (now: number) => {
      if (cancelled) return;
      if (!document.hidden && now - lastFrameRef.current >= frameInterval) {
        lastFrameRef.current = now;
        setDataUrl(createNoiseDataUrl(GRAIN_TILE_SIZE, grainSize, true));
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [grainSize, fps]);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 6,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: dataUrl ? `url("${dataUrl}")` : FALLBACK_GRADIENT,
          backgroundRepeat: "repeat",
          backgroundSize: `${GRAIN_TILE_SIZE}px ${GRAIN_TILE_SIZE}px`,
          opacity,
          mixBlendMode: "overlay",
          willChange: "background-image",
        }}
      />
    </div>
  );
};
