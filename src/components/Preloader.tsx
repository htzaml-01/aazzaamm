import React, { useEffect, useMemo, useRef, useState } from "react";
import { PRELOADER_IMAGES } from "../data/projects";
import { useProjects } from "../context/useProjects";

interface PreloaderProps {
  onComplete?: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const { heroCarouselProjects, loading } = useProjects();
  const containerRef = useRef<HTMLDivElement>(null);
  const onCompleteRef = useRef(onComplete);
  const [percent, setPercent] = useState(0);
  const [imageIdx, setImageIdx] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);
  const [loadedMap, setLoadedMap] = useState<Record<string, boolean>>({});
  const [width, setWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200
  );

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    setWidth(el.getBoundingClientRect().width || window.innerWidth);
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) setWidth(entry.contentRect.width || window.innerWidth);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const activeImages = useMemo(() => {
    if (heroCarouselProjects.length > 0) {
      return heroCarouselProjects
        .slice(0, 7)
        .map((p) => p.coverImage)
        .filter(Boolean);
    }
    return loading ? [] : PRELOADER_IMAGES.slice(0, 7);
  }, [heroCarouselProjects, loading]);

  // Preload top 7 project cover images and record when each is decoded
  useEffect(() => {
    if (activeImages.length === 0) return;
    let cancelled = false;

    const markReady = (src: string) => {
      if (cancelled) return;
      setLoadedMap((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
    };

    activeImages.forEach((src) => {
      if (loadedMap[src]) return;
      const img = new Image();
      img.onload = () => markReady(src);
      img.onerror = () => markReady(src);
      img.src = src;
      if (img.complete) {
        markReady(src);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeImages, loadedMap]);

  const readyImages = useMemo(
    () => activeImages.filter((src) => loadedMap[src]),
    [activeImages, loadedMap]
  );

  // Store latest readiness in a ref so the rAF loop reads current state cleanly
  const readinessRef = useRef({
    hasProjects: false,
    readyCount: 0,
    targetCount: 0,
  });

  useEffect(() => {
    const hasProjects = !loading || heroCarouselProjects.length > 0;
    const total = activeImages.length;
    const minNeeded = total === 0 ? 0 : Math.min(total, 3);
    readinessRef.current = {
      hasProjects,
      readyCount: readyImages.length,
      targetCount: minNeeded,
    };
  }, [loading, heroCarouselProjects.length, activeImages.length, readyImages.length]);

  // Cycle only across images that have already finished downloading
  useEffect(() => {
    if (done || readyImages.length <= 1) return;
    const id = window.setInterval(() => {
      setImageIdx((prev) => prev + 1);
    }, 150);
    return () => window.clearInterval(id);
  }, [done, readyImages.length]);

  // Progress 0 -> 100%, waiting smoothly for Supabase projects & first images on cold load
  useEffect(() => {
    const minDuration = 1500;
    const maxWaitDuration = 4500;
    const start = performance.now();
    let readySince: number | null = null;
    let rafId = 0;
    let t1 = 0;
    let t2 = 0;
    let completed = false;

    const finish = () => {
      if (completed) return;
      completed = true;
      setPercent(100);
      t1 = window.setTimeout(() => {
        setExiting(true);
        onCompleteRef.current?.();
        t2 = window.setTimeout(() => {
          setDone(true);
        }, 800);
      }, 150);
    };

    const tick = (now: number) => {
      const elapsed = now - start;
      const { hasProjects, readyCount, targetCount } = readinessRef.current;
      const imagesReady =
        hasProjects && (targetCount === 0 || readyCount >= targetCount);

      if (imagesReady && readySince === null) {
        readySince = now;
      }

      const timedOut = elapsed >= maxWaitDuration;
      const minElapsed = elapsed >= minDuration;
      const postReadyElapsed =
        readySince !== null ? now - readySince : 0;

      // Give freshly loaded project images at least a brief showcase beat
      const showcaseSatisfied =
        readyCount >= 1 && (readySince !== null && (elapsed >= minDuration && postReadyElapsed >= 450));

      if ((minElapsed && imagesReady && showcaseSatisfied) || timedOut) {
        finish();
        return;
      }

      const t = Math.min(elapsed / minDuration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const rawPct = Math.round(eased * 100);
      const cappedPct =
        imagesReady && minElapsed ? rawPct : Math.min(rawPct, hasProjects ? 92 : 55);
      setPercent((prev) => Math.max(prev, Math.min(99, cappedPct)));

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  if (done) return null;

  const isMobile = width < 810;
  const isTablet = width >= 810 && width < 1200;

  const imageWidth = isMobile ? 506 : isTablet ? 520 : 244;
  const imageHeight = isMobile ? 360 : isTablet ? 320 : 160;
  const fontSize = isMobile || isTablet ? "24px" : "12px";
  const scale = Math.max(0.5, Math.min(1.5, width / 1200));

  const currentSrc =
    readyImages.length > 0
      ? readyImages[imageIdx % readyImages.length]
      : null;

  return (
    <div
      ref={containerRef}
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        backgroundColor: "var(--bg-cream)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: exiting ? "translateY(-100%)" : "translateY(0%)",
        transition: exiting
          ? "transform 0.8s cubic-bezier(0.76, 0, 0.24, 1)"
          : "none",
        pointerEvents: exiting ? "none" : "auto",
      }}
    >
      <div
        style={{
          width: imageWidth,
          opacity: exiting ? 0 : 1,
          transform: `${exiting ? "translateY(-8px)" : "translateY(0px)"} scale(${scale})`,
          transformOrigin: "center center",
          transition: exiting
            ? "opacity 0.24s ease, transform 0.24s ease"
            : "none",
        }}
      >
        <div
          style={{
            position: "relative",
            width: imageWidth,
            height: imageHeight,
            overflow: "hidden",
            backgroundColor: currentSrc
              ? "transparent"
              : "rgba(15, 15, 15, 0.05)",
          }}
        >
          {activeImages.map((src) => {
            const isVisible = src === currentSrc;
            return (
              <img
                key={src}
                src={src}
                alt=""
                loading="eager"
                decoding="async"
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                  opacity: isVisible ? 1 : 0,
                  pointerEvents: "none",
                }}
              />
            );
          })}
        </div>

        <div
          style={{
            marginTop: 8,
            width: "100%",
            display: "flex",
            alignItems: "center",
            color: "var(--ink)",
            fontFamily: "var(--font-sans)",
            fontSize,
            fontWeight: 500,
            letterSpacing: "-0.04em",
            lineHeight: "1em",
            textTransform: "uppercase",
          }}
        >
          <span style={{ whiteSpace: "nowrap" }}>Azzam Daniswara</span>
          <span
            aria-hidden="true"
            style={{
              height: 1,
              flexGrow: 1,
              backgroundColor: "var(--ink)",
              opacity: 0.6,
              marginLeft: 8,
              marginRight: 8,
            }}
          />
          <span
            style={{
              fontVariantNumeric: "tabular-nums",
              whiteSpace: "nowrap",
            }}
          >
            {percent}%
          </span>
        </div>
      </div>
    </div>
  );
};
