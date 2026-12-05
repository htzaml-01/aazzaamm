import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export const CustomCursor: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [isTouch] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia?.("(pointer: coarse)")?.matches ?? false
      : false
  );

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const x = useSpring(mouseX, { stiffness: 1000, damping: 60, mass: 0.25 });
  const y = useSpring(mouseY, { stiffness: 1000, damping: 60, mass: 0.25 });

  useEffect(() => {
    if (isTouch) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      mouseX.set(e.clientX - 6);
      mouseY.set(e.clientY - 6);
      setVisible(true);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch") setPressed(true);
    };
    const onUp = () => setPressed(false);
    const onLeave = () => {
      setVisible(false);
      setPressed(false);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [isTouch, mouseX, mouseY]);

  if (isTouch) return null;

  return (
    <motion.div
      aria-hidden="true"
      animate={{ scale: pressed ? 0.75 : 1 }}
      transition={{ type: "spring", bounce: 0.2, duration: 0.25 }}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        x,
        y,
        width: 12,
        height: 12,
        borderRadius: "100%",
        backgroundColor: "var(--cream)",
        mixBlendMode: "difference",
        pointerEvents: "none",
        zIndex: 9999,
        opacity: visible ? 1 : 0,
      }}
    />
  );
};
