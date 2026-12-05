import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FitText } from "../components/FitText";
import { ActionButton } from "../components/ActionButton";
import { CtaSection } from "../components/CtaSection";
import { useProjects } from "../context/useProjects";

const CAPABILITIES = [
  {
    num: "01",
    title: "Frontend Engineering",
    scope: "React · TypeScript · Next.js · Responsive Systems",
    description:
      "Interfaces structured around typography, hierarchy, and fast interaction. Every component is engineered for maintainability, accessibility, and predictable behaviour across desktop and mobile viewports.",
  },
  {
    num: "02",
    title: "Full-Stack Web Applications",
    scope: "Supabase · PostgreSQL · REST APIs · CMS Workflows",
    description:
      "End-to-end delivery from database schema and storage architecture to clean admin tools and client-facing apps—built so content and product updates never require touching code.",
  },
  {
    num: "03",
    title: "Interactive UI & Motion",
    scope: "Framer Motion · 3D CSS · Micro-interactions · Smooth Scroll",
    description:
      "Motion that clarifies spatial state rather than slowing people down. Carefully timed transitions, kinetic typography, and tactile feedback balanced against frame-rate performance.",
  },
  {
    num: "04",
    title: "Editorial Commerce & Brand Sites",
    scope: "Design Systems · Headless Storefronts · Performance Optimization",
    description:
      "Distinctive digital homes for founders, studios, and ambitious brands looking to earn instant credibility and convert high-intent visitors into real clients.",
  },
];

const PRINCIPLES = [
  {
    num: "01",
    title: "Product Before Decoration",
    body: "Visual polish only works when the underlying flow makes sense. I start by structuring what the visitor needs to understand and do in the first five seconds.",
  },
  {
    num: "02",
    title: "Precision in Every Viewport",
    body: "Layouts, type scales, and interactive controls are tested across wide monitors, laptops, and phones so nothing feels scaled-down or improvised.",
  },
  {
    num: "03",
    title: "Built to Ship Cleanly",
    body: "Clean TypeScript architecture, lean bundles, and direct deployment pipelines keep sites fast to load today and straightforward to evolve tomorrow.",
  },
];

const PROFILE_ROWS = [
  { label: "Location", value: "Surabaya, Indonesia" },
  { label: "Timezone", value: "GMT+7 (WIB)" },
  { label: "Focus", value: "Web Development & Interactive Systems" },
  {
    label: "Core Stack",
    value: "React, TypeScript, Next.js, Vite, Framer Motion, Supabase, Tailwind CSS",
  },
  {
    label: "Availability",
    value: "Open for select freelance & product collaborations",
  },
  { label: "Direct Email", value: "azzamdaniswara1207@gmail.com" },
];

function getSurabayaClock(): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "GMT+7";
  }
}

export const AboutPage: React.FC = () => {
  const { projects, categories } = useProjects();
  const [localTime, setLocalTime] = useState<string>(() => getSurabayaClock());
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 810 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 810);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLocalTime(getSurabayaClock());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const ease = [0.5, 0, 0.09, 1.02] as const;

  return (
    <div className="km-about-page">
      <main className="km-main">
        {/* PAGE HEADER & EDITORIAL SPREAD */}
        <section className="km-subpage-hero">
          <div className="km-subpage-meta-bar">
            <span className="preset-tag km-meta-muted">03 / PROFILE</span>
            <span className="preset-tag km-meta-muted">
              SURABAYA, ID · {localTime} WIB
            </span>
          </div>

          <motion.div
            style={{ width: "100%" }}
            initial={{ opacity: 0.001, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease }}
          >
            {isMobile ? (
              <h1 className="preset-h1-project">About Azzam</h1>
            ) : (
              <FitText as="h1" letterSpacing="-0.04em" lineHeight="1em">
                About Azzam
              </FitText>
            )}
          </motion.div>

          <div className="km-about-page-spread">
            <motion.div
              className="km-about-page-portrait-col"
              initial={{ opacity: 0.001, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.9, ease }}
            >
              <img
                src="/images/azzam-daniswara-portrait.jpg"
                alt="Portrait of web developer Azzam Daniswara"
                className="km-about-page-portrait"
              />
              <div className="km-about-portrait-caption">
                <span className="preset-tag km-meta-muted">
                  AZZAM DANISWARA
                </span>
                <span className="preset-tag km-meta-muted">
                  {projects.length} ARCHIVED WORKS · {categories.length} DISCIPLINES
                </span>
              </div>
            </motion.div>

            <motion.div
              className="km-about-page-bio-col"
              initial={{ opacity: 0.001, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.9, ease }}
            >
              <h2 className="km-about-lead">
                I design and engineer fast, thoughtful web experiences for
                businesses that care how their work is perceived.
              </h2>

              <div className="km-about-page-paras">
                <p className="preset-body-upper km-about-page-para">
                  Based in Surabaya (GMT+7), I partner with studios, founders,
                  and digital brands to translate raw ideas into production
                  websites and web applications that feel effortless to use.
                </p>
                <p className="preset-body-upper km-about-page-para">
                  Rather than treating visuals and engineering as separate
                  phases, I work across layout architecture, motion choreography,
                  and backend integration together—so the finished site holds
                  up both under visual scrutiny and under real traffic.
                </p>
                <p className="preset-body-upper km-about-page-para">
                  Outside client builds, I spend late nights prototyping new
                  interaction patterns, refining UI systems, and dissecting how
                  carefully crafted sites earn trust in milliseconds.
                </p>
              </div>

              <div className="km-about-page-actions">
                <div className="km-about-page-action-item">
                  <ActionButton
                    label="View projects"
                    href="/projects"
                    external={false}
                  />
                </div>
                <div className="km-about-page-action-item">
                  <ActionButton label="Get in touch" href="/contact" external={false} />
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* CAPABILITIES LEDGER */}
        <section className="km-editorial-section">
          <div className="km-editorial-header">
            <span className="preset-tag km-meta-muted">CAPABILITIES</span>
            <h2 className="preset-h2-statement">What I build</h2>
          </div>

          <div className="km-ledger-list">
            {CAPABILITIES.map((cap, index) => (
              <motion.article
                key={cap.num}
                className="km-ledger-row"
                initial={{ opacity: 0.001, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ delay: index * 0.05, duration: 0.8, ease }}
              >
                <span className="preset-tag km-meta-muted km-ledger-num">
                  {cap.num}
                </span>
                <div className="km-ledger-title-col">
                  <h3 className="km-ledger-title">{cap.title}</h3>
                  <p className="preset-tag km-meta-muted">{cap.scope}</p>
                </div>
                <p className="preset-body-upper km-ledger-desc">
                  {cap.description}
                </p>
              </motion.article>
            ))}
          </div>
        </section>

        {/* WORKING PRINCIPLES */}
        <section className="km-editorial-section">
          <div className="km-editorial-header">
            <span className="preset-tag km-meta-muted">APPROACH</span>
            <h2 className="preset-h2-statement">How I work</h2>
          </div>

          <div className="km-principles-grid">
            {PRINCIPLES.map((item, index) => (
              <motion.div
                key={item.num}
                className="km-principle-card"
                initial={{ opacity: 0.001, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: index * 0.08, duration: 0.8, ease }}
              >
                <span className="preset-tag km-meta-muted">{item.num} /</span>
                <h3 className="km-principle-title">{item.title}</h3>
                <p className="preset-body-upper km-principle-body">
                  {item.body}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* PROFILE INDEX */}
        <section className="km-editorial-section">
          <div className="km-editorial-header">
            <span className="preset-tag km-meta-muted">SPECIFICATIONS</span>
            <h2 className="preset-h2-statement">Quick facts</h2>
          </div>

          <div className="km-spec-table">
            {PROFILE_ROWS.map((row) => (
              <div key={row.label} className="km-spec-row">
                <span className="preset-tag km-meta-muted">{row.label}</span>
                <span className="preset-body-upper km-spec-value">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </section>

        <CtaSection />
      </main>
    </div>
  );
};
