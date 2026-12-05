import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HERO_RING_IMAGES } from "../data/projects";

export interface RingImageItem {
  src: string;
  alt: string;
  href?: string;
  external?: boolean;
}

interface ImageRing3DProps {
  isMobile?: boolean;
  images?: RingImageItem[];
}

export const ImageRing3D: React.FC<ImageRing3DProps> = ({
  isMobile = false,
  images = HERO_RING_IMAGES,
}) => {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const sliceRefs = useRef<Array<{ el: HTMLDivElement | null; baseAngle: number }>>([]);

  const isVisibleRef = useRef(true);
  const rafRef = useRef(0);
  const angleRef = useRef(0);
  const velRef = useRef(0);
  const lastTimeRef = useRef(0);
  const startScrollYRef = useRef(0);
  const draggingRef = useRef(false);
  const pointerIdRef = useRef<number | null>(null);
  const startClientPosRef = useRef({ x: 0, y: 0 });
  const movedRef = useRef(false);
  const clickedCardRef = useRef<RingImageItem | null>(null);
  const lastClientXRef = useRef(0);
  const targetAngleRef = useRef(0);
  const reducedMotionRef = useRef(false);

  const [isDragging, setIsDragging] = useState(false);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [ready, setReady] = useState(false);

  // Exact Framer parameters (Desktop/Tablet vs Mobile overrides)
  const imageWidth = isMobile ? 440 : 340;
  const imageHeight = isMobile ? 302 : 252;
  const referenceWidth = isMobile ? 100 : 1600;
  const ringSize = isMobile ? 230 : 150;
  const gap = 4;
  const tilt = -9;
  const fitPadding = 0;
  const curveSegments = 20;
  const baseRotationSpeed = 18;
  const dragSensitivity = 0.3;
  const dragSmoothing = 0.65;
  const perspective = 1300;
  const lightIntensity = 0.14;
  const lightAngle = 50;
  const reflection = true;
  const reflectionOpacity = 0.25;
  const reflectionHeight = 0.6;
  const reflectionGap = 1;
  const parallax = true;
  const parallaxIntensity = 20;

  const effectiveCount = Math.max(images.length, 5);

  const radius = useMemo(() => {
    if (images.length <= 0) return 0;
    return (effectiveCount * (imageWidth + gap)) / (2 * Math.PI);
  }, [images.length, effectiveCount, imageWidth, gap]);

  const tiltRad = (tilt * Math.PI) / 180;

  const fitScale = useMemo(() => {
    const pad = Math.max(0, fitPadding);
    const availW = Math.max(size.width - pad * 2, 1);
    const availH = Math.max(size.height - pad * 2, 1);
    const diameter = radius * 2;
    const totalW = diameter + imageWidth;
    const depthFactor = 1 + Math.min(0.35, radius / Math.max(perspective, 1));
    const projectedW = totalW * depthFactor;
    const projectedH =
      imageHeight * Math.cos(tiltRad) + diameter * Math.sin(Math.abs(tiltRad));
    const totalH = Math.max(projectedH, imageHeight) * 1.12 * depthFactor;
    return Math.max(1e-4, Math.min(availW / Math.max(projectedW, 1), availH / Math.max(totalH, 1)));
  }, [fitPadding, size.width, size.height, radius, imageWidth, perspective, imageHeight, tiltRad]);

  const finalScale = useMemo(() => {
    const refRatio = size.width / Math.max(referenceWidth, 1);
    const sizeScale = (ringSize / 100) * refRatio;
    return Math.min(sizeScale, fitScale);
  }, [ringSize, size.width, referenceWidth, fitScale]);

  const getBrightness = useCallback(
    (deg: number) => {
      const rad = ((deg - lightAngle) * Math.PI) / 180;
      const val = 1 + lightIntensity * Math.cos(rad);
      return `brightness(${Math.max(0, val)})`;
    },
    [lightAngle, lightIntensity]
  );

  const applyTransform = useCallback(() => {
    if (ringRef.current) {
      ringRef.current.style.transform = `rotateY(${angleRef.current}deg)`;
    }
  }, []);

  const applyLighting = useCallback(() => {
    const currentAngle = angleRef.current;
    for (const item of sliceRefs.current) {
      if (!item?.el) continue;
      item.el.style.filter = getBrightness(item.baseAngle + currentAngle);
    }
  }, [getBrightness]);

  const applyParallax = useCallback(() => {
    if (!parallaxRef.current) return;
    if (!parallax || reducedMotionRef.current) {
      parallaxRef.current.style.transform = "translateY(0px)";
      return;
    }
    const offset = (window.scrollY - startScrollYRef.current) * (parallaxIntensity / 100);
    parallaxRef.current.style.transform = `translateY(${offset}px)`;
  }, [parallax, parallaxIntensity]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setSize({ width: Math.max(0, rect.width), height: Math.max(0, rect.height) });
    setReady(true);

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      setSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      });
      setReady(true);
    });
    ro.observe(el);

    const io = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = !!entries[0]?.isIntersecting;
      },
      { threshold: 0.01 }
    );
    io.observe(el);

    startScrollYRef.current = window.scrollY || 0;
    reducedMotionRef.current = !!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    applyParallax();

    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, [applyParallax]);

  useEffect(() => {
    applyTransform();
    applyLighting();
  }, [applyTransform, applyLighting, imageWidth, imageHeight, radius]);

  useEffect(() => {
    const step = (now: number) => {
      if (lastTimeRef.current === 0) lastTimeRef.current = now;
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = now;

      if (isVisibleRef.current) {
        if (draggingRef.current) {
          const cur = angleRef.current;
          const diff = targetAngleRef.current - cur;
          const factor = 4 + Math.max(0, Math.min(1, dragSmoothing)) * 56;
          const next = cur + diff * (1 - Math.exp(-factor * dt));
          if (dt > 0) velRef.current = (next - cur) / dt;
          angleRef.current = next;
        } else {
          const speed = (reducedMotionRef.current ? 0 : baseRotationSpeed) + velRef.current;
          angleRef.current += speed * dt;
        }
        velRef.current *= Math.exp(-3.5 * dt);
        applyTransform();
        applyLighting();
        applyParallax();
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [applyTransform, applyLighting, applyParallax, baseRotationSpeed, dragSmoothing]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    pointerIdRef.current = e.pointerId;
    startClientPosRef.current = { x: e.clientX, y: e.clientY };
    movedRef.current = false;
    lastClientXRef.current = e.clientX;
    velRef.current = 0;
    targetAngleRef.current = angleRef.current;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setIsDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || pointerIdRef.current !== e.pointerId) return;
    if (
      Math.hypot(
        e.clientX - startClientPosRef.current.x,
        e.clientY - startClientPosRef.current.y
      ) > 6
    ) {
      movedRef.current = true;
    }
    const dx = (e.clientX - lastClientXRef.current) * dragSensitivity;
    targetAngleRef.current += dx;
    lastClientXRef.current = e.clientX;
  };

  const onPointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    const tappedItem = !movedRef.current ? clickedCardRef.current : null;
    clickedCardRef.current = null;
    draggingRef.current = false;
    pointerIdRef.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    setIsDragging(false);

    if (e.type === "pointerup" && tappedItem?.href) {
      if (tappedItem.external) {
        window.open(tappedItem.href, "_blank", "noopener,noreferrer");
      } else {
        navigate(tappedItem.href);
      }
    }
  };

  const cardAngle = images.length > 0 ? 360 / images.length : 0;
  const arcAngle =
    imageWidth + gap > 0
      ? (imageWidth / (imageWidth + gap)) * (360 / effectiveCount)
      : 360 / effectiveCount;
  const segAngle = arcAngle / curveSegments;
  const segAngleRad = (segAngle * Math.PI) / 180;
  const segWidth =
    radius <= 0
      ? imageWidth / curveSegments
      : Math.max(1, 2 * radius * Math.sin(segAngleRad / 2) + 2);
  const reflH = Math.max(0, imageHeight * reflectionHeight);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="3D image ring"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUpOrCancel}
      onPointerCancel={onPointerUpOrCancel}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "visible",
        perspective: `${perspective}px`,
        perspectiveOrigin: "50% 50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        touchAction: "none",
        cursor: isDragging ? "grabbing" : "grab",
      }}
    >
      <div
        ref={parallaxRef}
        style={{
          position: "relative",
          width: `${imageWidth}px`,
          height: `${imageHeight}px`,
          transform: "translateY(0px)",
          transformStyle: "preserve-3d",
          willChange: "transform",
        }}
      >
        <div
          style={{
            position: "relative",
            width: `${imageWidth}px`,
            height: `${imageHeight}px`,
            transform: `scale(${finalScale})`,
            transformOrigin: "center center",
            transformStyle: "preserve-3d",
            opacity: ready ? 1 : 0,
          }}
        >
          <div
            style={{
              position: "relative",
              width: `${imageWidth}px`,
              height: `${imageHeight}px`,
              transform: `rotateX(${tilt}deg)`,
              transformStyle: "preserve-3d",
            }}
          >
            <div
              ref={ringRef}
              style={{
                position: "relative",
                width: `${imageWidth}px`,
                height: `${imageHeight}px`,
                transformStyle: "preserve-3d",
              }}
            >
              {images.map((img, cardIdx) => {
                const startAngle = cardIdx * cardAngle - arcAngle / 2;
                return Array.from({ length: curveSegments }, (_, segIdx) => {
                  const segDeg = startAngle + (segIdx + 0.5) * segAngle;
                  const bgX = (imageWidth / curveSegments) * segIdx;
                  const refIdx = cardIdx * curveSegments + segIdx;

                  return (
                    <div
                      key={`${img.src}-${cardIdx}-${segIdx}`}
                      ref={(el) => {
                        sliceRefs.current[refIdx] = { el, baseAngle: segDeg };
                      }}
                      onPointerDown={() => {
                        clickedCardRef.current = img;
                      }}
                      style={{
                        position: "absolute",
                        top: 0,
                        left: "50%",
                        width: `${segWidth}px`,
                        height: `${imageHeight}px`,
                        marginLeft: `${-segWidth / 2}px`,
                        overflow: "visible",
                        userSelect: "none",
                        transform: `rotateY(${segDeg}deg) translateZ(${radius}px)`,
                        filter: getBrightness(segDeg),
                      }}
                      role={segIdx === 0 ? "img" : undefined}
                      aria-label={segIdx === 0 ? img.alt : undefined}
                    >
                      <div
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          height: `${imageHeight}px`,
                          backgroundImage: `url(${img.src})`,
                          backgroundRepeat: "no-repeat",
                          backgroundSize: `${imageWidth}px ${imageHeight}px`,
                          backgroundPosition: `${-bgX}px 0px`,
                          overflow: "hidden",
                        }}
                      />
                      {reflection && reflH > 0 && (
                        <div
                          aria-hidden="true"
                          style={{
                            position: "absolute",
                            top: `${imageHeight + reflectionGap}px`,
                            left: 0,
                            width: "100%",
                            height: `${reflH}px`,
                            backgroundImage: `url(${img.src})`,
                            backgroundRepeat: "no-repeat",
                            backgroundSize: `${imageWidth}px ${imageHeight}px`,
                            backgroundPosition: `${-bgX}px 0px`,
                            transform: "scaleY(-1)",
                            transformOrigin: "top center",
                            opacity: reflectionOpacity,
                            pointerEvents: "none",
                            WebkitMaskImage:
                              "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 45%)",
                            maskImage:
                              "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 45%)",
                          }}
                        />
                      )}
                    </div>
                  );
                });
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
