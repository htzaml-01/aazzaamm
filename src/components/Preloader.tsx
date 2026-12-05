import React, { useEffect, useMemo, useRef, useState } from "react";
import { PRELOADER_IMAGES } from "../data/projects";
import { useProjects } from "../context/useProjects";

interface PreloaderProps {
  onComplete?: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const { heroCarouselProjects, loading } = useProjects();
  const containerRef = useRef<HTMLDivElement>(null);
  const [percent, setPercent] = useState(0);
  const [imageIdx, setImageIdx] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);
  const [width, setWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200
  );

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

  // Preload top 7 project cover images so 120ms cycling is flicker-free
  useEffect(() => {
    activeImages.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, [activeImages]);

  // Cycle preloader images every 120ms
  useEffect(() => {
    if (done || activeImages.length === 0) return;
    const id = window.setInterval(() => {
      setImageIdx((prev) => (prev + 1) % activeImages.length);
    }, 120);
    return () => window.clearInterval(id);
  }, [done, activeImages.length]);

  // Animate 0 -> 100% over 1.5s cubic ease-out, then lift curtain
  useEffect(() => {
    const duration = 1500;
    const start = performance.now();
    let rafId = 0;
    let t1 = 0;
    let t2 = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setPercent(Math.min(100, Math.round(eased * 100)));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setPercent(100);
        t1 = window.setTimeout(() => {
          setExiting(true);
          onComplete?.();
          t2 = window.setTimeout(() => {
            setDone(true);
          }, 800);
        }, 150);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onComplete]);

  if (done) return null;

  const isMobile = width < 810;
  const isTablet = width >= 810 && width < 1200;

  const imageWidth = isMobile ? 506 : isTablet ? 520 : 244;
  const imageHeight = isMobile ? 360 : isTablet ? 320 : 160;
  const fontSize = isMobile || isTablet ? "24px" : "12px";
  const scale = Math.max(0.5, Math.min(1.5, width / 1200));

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
            width: imageWidth,
            height: imageHeight,
            overflow: "hidden",
            backgroundColor:
              activeImages.length > 0 ? "transparent" : "rgba(15, 15, 15, 0.05)",
          }}
        >
          {activeImages.length > 0 && (
            <img
              src={activeImages[imageIdx % activeImages.length]}
              alt=""
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
          )}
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
