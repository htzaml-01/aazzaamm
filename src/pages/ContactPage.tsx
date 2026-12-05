import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FitText } from "../components/FitText";
import { useProjects } from "../context/useProjects";

const TIMELINE_OPTIONS = [
  "Immediate (This month)",
  "1–2 Months",
  "Flexible",
];

export const ContactPage: React.FC = () => {
  const { categories } = useProjects();
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 810 : false
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [selectedScope, setSelectedScope] = useState<string>("");
  const [timeline, setTimeline] = useState<string>(TIMELINE_OPTIONS[0]);
  const [details, setDetails] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 810);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const activeScope =
    selectedScope || categories[0]?.name || "Web Development";

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(
      `Project Inquiry — ${activeScope}${name.trim() ? ` (${name.trim()})` : ""}`
    );
    const body = encodeURIComponent(
      [
        `Hi Azzam,`,
        ``,
        `Name: ${name.trim() || "-"}`,
        `Reply Email: ${email.trim() || "-"}`,
        `Scope: ${activeScope}`,
        `Timeline: ${timeline}`,
        ``,
        `Project Brief:`,
        details.trim() || "(Tell me about your goals, pages, or timeline.)",
      ].join("\n")
    );
    return `mailto:azzamdaniswara1207@gmail.com?subject=${subject}&body=${body}`;
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("azzamdaniswara1207@gmail.com");
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = "mailto:azzamdaniswara1207@gmail.com";
    }
  };

  const handleCopyBrief = async () => {
    const brief = [
      `To: azzamdaniswara1207@gmail.com`,
      `Name: ${name.trim() || "-"}`,
      `Email: ${email.trim() || "-"}`,
      `Scope: ${activeScope}`,
      `Timeline: ${timeline}`,
      ``,
      details.trim() || "-",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(brief);
      setCopiedBrief(true);
      window.setTimeout(() => setCopiedBrief(false), 2000);
    } catch {
      window.location.href = buildMailtoHref();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    window.location.href = buildMailtoHref();
  };

  const ease = [0.5, 0, 0.09, 1.02] as const;

  return (
    <div className="km-contact-page">
      <main className="km-main">
        <section className="km-subpage-hero">
          <div className="km-subpage-meta-bar">
            <span className="preset-tag km-meta-muted">04 / CONTACT</span>
            <span className="preset-tag km-meta-muted">
              AVAILABLE FOR NEW PROJECTS
            </span>
          </div>

          <motion.div
            style={{ width: "100%" }}
            initial={{ opacity: 0.001, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease }}
          >
            {isMobile ? (
              <h1 className="preset-h1-project">Start a project</h1>
            ) : (
              <FitText as="h1" letterSpacing="-0.04em" lineHeight="1em">
                Start a project
              </FitText>
            )}
          </motion.div>

          <div className="km-contact-grid">
            {/* LEFT COLUMN: DIRECT CHANNELS */}
            <motion.div
              className="km-contact-info-col"
              initial={{ opacity: 0.001, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.85, ease }}
            >
              <p className="preset-hero-intro km-contact-intro">
                Have a website, web application, or digital product in mind?
                Reach out directly or outline the scope using the brief builder.
              </p>

              <div className="km-contact-channels">
                <div className="km-contact-channel-row">
                  <span className="preset-tag km-meta-muted">DIRECT EMAIL</span>
                  <div className="km-contact-email-wrap">
                    <a
                      href="mailto:azzamdaniswara1207@gmail.com"
                      className="preset-cta-link km-contact-link"
                    >
                      azzamdaniswara1207@gmail.com
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="km-tab"
                    >
                      <span className="preset-tag km-tab-text">
                        {copiedEmail ? "Copied" : "Copy"}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="km-contact-channel-row">
                  <span className="preset-tag km-meta-muted">SOCIALS</span>
                  <div className="km-contact-social-links">
                    <a
                      href="https://www.instagram.com/htzaml/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="preset-cta-link km-contact-link"
                    >
                      Instagram ↗
                    </a>
                    <a
                      href="https://www.linkedin.com/in/azzam-anindita-daniswara-436699454/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="preset-cta-link km-contact-link"
                    >
                      LinkedIn ↗
                    </a>
                    <a
                      href="https://x.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="preset-cta-link km-contact-link"
                    >
                      X ↗
                    </a>
                  </div>
                </div>

                <div className="km-contact-channel-row">
                  <span className="preset-tag km-meta-muted">BASE & HOURS</span>
                  <p className="preset-body-upper km-contact-note">
                    Surabaya, Indonesia (GMT+7) · Typically replies within 24
                    hours on business days.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* RIGHT COLUMN: BRIEF COMPOSER */}
            <motion.form
              className="km-contact-form"
              onSubmit={handleSubmit}
              initial={{ opacity: 0.001, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.85, ease }}
            >
              <div className="km-contact-field-row">
                <div className="km-contact-field">
                  <label htmlFor="contact-name" className="preset-tag km-meta-muted">
                    YOUR NAME
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    placeholder="e.g. Nadia Pratama"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="km-contact-input"
                  />
                </div>

                <div className="km-contact-field">
                  <label htmlFor="contact-email" className="preset-tag km-meta-muted">
                    YOUR EMAIL
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="km-contact-input"
                  />
                </div>
              </div>

              <div className="km-contact-field">
                <span className="preset-tag km-meta-muted">PROJECT DISCIPLINE</span>
                <div className="km-filter-bar">
                  {(categories.length > 0
                    ? categories.map((c) => c.name)
                    : ["Frontend Engineering", "Full-Stack Web", "UI Motion"]
                  ).map((cat) => {
                    const isActive = activeScope === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedScope(cat)}
                        className={`km-tab ${isActive ? "km-tab--active" : ""}`}
                      >
                        <span className="preset-tag km-tab-text">{cat}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="km-contact-field">
                <span className="preset-tag km-meta-muted">ESTIMATED TIMELINE</span>
                <div className="km-filter-bar">
                  {TIMELINE_OPTIONS.map((opt) => {
                    const isActive = timeline === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setTimeline(opt)}
                        className={`km-tab ${isActive ? "km-tab--active" : ""}`}
                      >
                        <span className="preset-tag km-tab-text">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="km-contact-field">
                <label htmlFor="contact-details" className="preset-tag km-meta-muted">
                  PROJECT OVERVIEW
                </label>
                <textarea
                  id="contact-details"
                  rows={4}
                  placeholder="Share what you're building, key goals, or any reference links..."
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className="km-contact-input km-contact-textarea"
                />
              </div>

              <div className="km-contact-submit-row">
                <button type="submit" className="km-contact-submit-btn">
                  <span className="preset-btn-label" style={{ color: "var(--cream)" }}>
                    Open Email Draft ↗
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyBrief}
                  className="km-contact-secondary-btn"
                >
                  <span className="preset-tag">
                    {copiedBrief ? "Brief Copied ✓" : "Copy Brief"}
                  </span>
                </button>
              </div>
            </motion.form>
          </div>
        </section>
      </main>
    </div>
  );
};
