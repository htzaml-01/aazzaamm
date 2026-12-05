import React, { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

interface ActionButtonProps {
  label?: string;
  href: string;
  external?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const SPRING = { type: "spring" as const, bounce: 0.2, duration: 0.4 };

export const ActionButton: React.FC<ActionButtonProps> = ({
  label = "Let's talk",
  href,
  external,
  className = "",
  style,
}) => {
  const [hovered, setHovered] = useState(false);

  const isExternal =
    external ?? (href.startsWith("mailto:") || href.startsWith("http"));

  const inner = (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        gap: "4px",
        width: "100%",
        cursor: "pointer",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
        }}
      >
        <div
          style={{
            height: "26px",
            overflow: "hidden",
            flex: "1 0 0px",
            position: "relative",
          }}
        >
          <motion.div
            animate={{ y: hovered ? -26 : 0 }}
            transition={SPRING}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
            }}
          >
            <p className="preset-btn-label" style={{ width: "100%" }}>
              {label}
            </p>
            <p className="preset-btn-label" style={{ width: "100%" }}>
              {label}
            </p>
          </motion.div>
        </div>

        <motion.div
          animate={{ rotate: hovered ? -45 : 0 }}
          transition={SPRING}
          style={{
            width: "20px",
            height: "20px",
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            style={{ display: "block" }}
            aria-hidden="true"
          >
            <path
              d="M 0 6.75 L 15 6.75 M 15 6.75 L 8.25 0 M 15 6.75 L 8.25 13.5"
              fill="transparent"
              stroke="var(--ink)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              transform="translate(4.5 5.25)"
            />
          </svg>
        </motion.div>
      </div>

      <div
        style={{
          width: "100%",
          height: "1px",
          backgroundColor: "var(--ink)",
        }}
      />
    </div>
  );

  if (isExternal) {
    return (
      <a
        href={href}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
        className={className}
        style={{ display: "block", width: "100%", ...style }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {inner}
      </a>
    );
  }

  return (
    <Link
      to={href}
      className={className}
      style={{ display: "block", width: "100%", ...style }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {inner}
    </Link>
  );
};
