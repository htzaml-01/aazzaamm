import React, { useState } from "react";
import { motion } from "framer-motion";
import { FitText } from "./FitText";

const SwapLink: React.FC<{
  text: string;
  href: string;
  newTab?: boolean;
}> = ({ text, href, newTab = false }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <a
      href={href}
      target={newTab ? "_blank" : undefined}
      rel={newTab ? "noopener noreferrer" : undefined}
      className="km-swap-link"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="km-swap-link-clip">
        <motion.div
          className="km-swap-link-track"
          animate={{ y: hovered ? "-50%" : "0%" }}
          transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
        >
          <p className="preset-cta-link" style={{ whiteSpace: "pre" }}>
            {text}
          </p>
          <p
            className="preset-cta-link"
            aria-hidden="true"
            style={{ whiteSpace: "pre" }}
          >
            {text}
          </p>
        </motion.div>
      </div>
    </a>
  );
};

export const CtaSection: React.FC = () => {
  return (
    <section className="km-cta" aria-label="Contact">
      <div style={{ width: "100%" }}>
        <FitText
          as="h2"
          letterSpacing="-0.04em"
          lineHeight="1em"
        >
          Let’s talk
        </FitText>
      </div>

      <div className="km-cta-links">
        <SwapLink
          text="azzamdaniswara1207@gmail.com"
          href="mailto:azzamdaniswara1207@gmail.com"
        />

        <div className="km-cta-socials">
          <SwapLink
            text="Instagram"
            href="https://www.instagram.com/htzaml/"
            newTab
          />
          <SwapLink text="X" href="https://x.com/" newTab />
          <SwapLink
            text="LinkedIn"
            href="https://www.linkedin.com/in/azzam-anindita-daniswara-436699454/"
            newTab
          />
        </div>
      </div>
    </section>
  );
};
