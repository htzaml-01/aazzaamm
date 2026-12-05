import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

interface FitTextProps {
  children: React.ReactNode;
  as?: "h1" | "h2" | "p";
  className?: string;
  style?: React.CSSProperties;
  letterSpacing?: string;
  lineHeight?: string | number;
}

/**
 * Scales typography proportionally to fill 100% of its container width,
 * matching Framer's SVG FitText RichTextContainer behavior.
 */
export const FitText: React.FC<FitTextProps> = ({
  children,
  as: Tag = "h1",
  className = "",
  style,
  letterSpacing = "-0.04em",
  lineHeight = "1em",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [fontSize, setFontSize] = useState<number>(120);

  const recalculate = useCallback(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure) return;

    const containerWidth = container.clientWidth;
    const textWidth = measure.getBoundingClientRect().width;
    if (containerWidth > 0 && textWidth > 0) {
      const nextSize = (containerWidth / textWidth) * 100 * 0.995;
      setFontSize((prev) =>
        Math.abs(prev - nextSize) > 0.25 ? nextSize : prev
      );
    }
  }, []);

  useLayoutEffect(() => {
    recalculate();
  }, [recalculate, children]);

  useEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure) return;

    const ro = new ResizeObserver(() => {
      recalculate();
    });
    ro.observe(container);
    ro.observe(measure);

    let active = true;
    const onFonts = () => {
      if (active) recalculate();
    };

    if (document.fonts) {
      document.fonts.load('400 100px "Gambarino"').then(onFonts);
      document.fonts.ready.then(onFonts);
      document.fonts.addEventListener?.("loadingdone", onFonts);
    }

    const rafId = requestAnimationFrame(onFonts);

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      document.fonts?.removeEventListener?.("loadingdone", onFonts);
    };
  }, [recalculate, children]);

  return (
    <div
      ref={containerRef}
      style={{
        position: "relative",
        width: "100%",
        overflow: "visible",
      }}
    >
      {/* Hidden measurement span at 100px reference size */}
      <span
        ref={measureRef}
        aria-hidden="true"
        className={`font-gambarino ${className}`}
        style={{
          position: "absolute",
          visibility: "hidden",
          pointerEvents: "none",
          whiteSpace: "pre",
          fontSize: "100px",
          letterSpacing,
          lineHeight,
          left: 0,
          top: 0,
          ...style,
        }}
      >
        {children}
      </span>

      <Tag
        className={`font-gambarino ${className}`}
        style={{
          fontSize: `${fontSize}px`,
          letterSpacing,
          lineHeight,
          whiteSpace: "pre-line",
          width: "100%",
          margin: 0,
          color: "var(--ink)",
          ...style,
        }}
      >
        {children}
      </Tag>
    </div>
  );
};
