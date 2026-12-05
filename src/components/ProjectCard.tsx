import React, { useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { Link } from "react-router-dom";
import type { ProjectItem } from "../data/projects";

interface ProjectCardProps {
  project: ProjectItem;
  variant?: "home" | "default";
}

function clamp(val: number, min: number, max: number) {
  return Math.min(max, Math.max(min, val));
}

function normalizeProjectUrl(url?: string): string {
  const trimmed = (url || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("/")) return trimmed;
  return `https://${trimmed}`;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  variant = "default",
}) => {
  const [hovered, setHovered] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const floatX = useSpring(rawX, { stiffness: 120, damping: 20, mass: 0.3 });
  const floatY = useSpring(rawY, { stiffness: 120, damping: 20, mass: 0.3 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const el = wrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const nx = rect.width > 0 ? (e.clientX - cx) / (rect.width / 2) : 0;
    const ny = rect.height > 0 ? (e.clientY - cy) / (rect.height / 2) : 0;
    rawX.set(clamp(nx * 14, -14, 14));
    rawY.set(clamp(ny * 10, -10, 10));
  };

  const handlePointerLeave = () => {
    setHovered(false);
    rawX.set(0);
    rawY.set(0);
  };

  const directUrl = normalizeProjectUrl(project.projectUrl);

  const cardContent = (
    <article
      className={`km-card ${variant === "home" ? "km-card--home" : ""}`}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") setHovered(true);
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div ref={wrapperRef} className="km-card-wrapper">
        <motion.img
          src={project.coverImage}
          alt={project.title}
          className="km-card-bg"
          animate={{
            filter: hovered ? "blur(8px)" : "blur(0px)",
          }}
          transition={{ type: "spring", bounce: 0, duration: 0.6 }}
        />

        <motion.div
          className="km-card-float-wrap"
          style={{ x: floatX, y: floatY }}
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ type: "spring", bounce: 0, duration: 0.6 }}
        >
          <img
            src={project.coverImage}
            alt=""
            aria-hidden="true"
            className="km-card-float-img"
          />
        </motion.div>
      </div>

      <div className="km-card-meta">
        <p className="preset-body-upper" style={{ whiteSpace: "pre" }}>
          {project.title}
        </p>
        <div className="km-card-services">
          <p
            className="preset-tag"
            style={{ opacity: 0.7, whiteSpace: "pre" }}
          >
            {project.services[0]}
          </p>
          <p
            className="preset-tag"
            style={{ opacity: 0.7, whiteSpace: "pre" }}
          >
            {project.services[1]}
          </p>
        </div>
      </div>
    </article>
  );

  if (directUrl) {
    return (
      <a
        href={directUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="km-card-link"
      >
        {cardContent}
      </a>
    );
  }

  return (
    <Link to={`/projects/${project.slug}`} className="km-card-link">
      {cardContent}
    </Link>
  );
};
