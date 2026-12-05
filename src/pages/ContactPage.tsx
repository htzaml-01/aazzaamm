import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FitText } from "../components/FitText";
import { useProjects } from "../context/useProjects";

const TIMELINE_OPTIONS = [
  "Immediate (This month)",
  "1–2 Months",
  "Flexible",
];

const TARGET_EMAIL = "azzamdaniswara1207@gmail.com";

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

  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 810);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const activeScope =
    selectedScope || categories[0]?.name || "Web Development";

  const composeAutoMessage = () => {
    const trimmedDetails = details.trim();
    const senderName = name.trim() || "A prospective client";
    const summaryLine = `${senderName} is reaching out regarding ${activeScope} (Timeline: ${timeline}).`;
    return trimmedDetails
      ? `${summaryLine}\n\n${trimmedDetails}`
      : `${summaryLine}\n\nLooking to start a conversation about scope, availability, and next steps.`;
  };

  const buildFallbackMailto = () => {
    const subject = encodeURIComponent(
      `Project Inquiry — ${activeScope}${name.trim() ? ` (${name.trim()})` : ""}`
    );
    const body = encodeURIComponent(composeAutoMessage());
    return `mailto:${TARGET_EMAIL}?subject=${subject}&body=${body}`;
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(TARGET_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${TARGET_EMAIL}`;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    if (!name.trim() || !email.trim()) {
      setStatusMessage({
        type: "error",
        text: "Please enter your name and email address so Azzam can reply.",
      });
      return;
    }

    setSubmitting(true);
    const composedText = composeAutoMessage();

    try {
      const response = await fetch(
        `https://formsubmit.co/ajax/${TARGET_EMAIL}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            _replyto: email.trim(),
            _subject: `Portfolio Inquiry — ${activeScope} (${name.trim()})`,
            discipline: activeScope,
            timeline,
            message: composedText,
            _template: "table",
            _captcha: "false",
          }),
        }
      );

      const data = (await response.json().catch(() => null)) as {
        success?: string | boolean;
        message?: string;
      } | null;

      const ok =
        response.ok &&
        (data?.success === true ||
          data?.success === "true" ||
          data === null);

      if (!ok) {
        throw new Error(data?.message || "Failed to send message.");
      }

      setStatusMessage({
        type: "success",
        text: `Sent directly to ${TARGET_EMAIL}. Thanks, ${name.trim()}—I'll reply soon.`,
      });
      setName("");
      setEmail("");
      setDetails("");
    } catch {
      setStatusMessage({
        type: "error",
        text: "Direct send could not complete right now. Opening your email app instead…",
      });
      window.location.href = buildFallbackMailto();
    } finally {
      setSubmitting(false);
    }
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
                Reach out directly or send your project details here.
              </p>

              <div className="km-contact-channels">
                <div className="km-contact-channel-row">
                  <span className="preset-tag km-meta-muted">DIRECT EMAIL</span>
                  <div className="km-contact-email-wrap">
                    <a
                      href={`mailto:${TARGET_EMAIL}`}
                      className="preset-cta-link km-contact-link"
                    >
                      {TARGET_EMAIL}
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

            {/* RIGHT COLUMN: BORDERLESS DIRECT INQUIRY */}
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
                    YOUR NAME *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="km-contact-input"
                  />
                </div>

                <div className="km-contact-field">
                  <label htmlFor="contact-email" className="preset-tag km-meta-muted">
                    YOUR EMAIL *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    placeholder="name@email.com"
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
                  placeholder="Optional — share what you're building, or send directly with your selected scope..."
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className="km-contact-input km-contact-textarea"
                />
              </div>

              {statusMessage && (
                <p
                  className="preset-tag"
                  style={{
                    color:
                      statusMessage.type === "error"
                        ? "#a92828"
                        : "var(--ink)",
                    opacity: statusMessage.type === "success" ? 0.9 : 1,
                  }}
                >
                  {statusMessage.text}
                </p>
              )}

              <div className="km-contact-submit-row">
                <button
                  type="submit"
                  disabled={submitting}
                  className="km-contact-submit-btn"
                >
                  <span className="preset-btn-label" style={{ color: "var(--cream)" }}>
                    {submitting ? "Sending…" : "Send Message →"}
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
