import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FitText } from "../components/FitText";
import { ActionButton } from "../components/ActionButton";

const TARGET_EMAIL = "azzamdaniswara1207@gmail.com";

export const ContactPage: React.FC = () => {
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 810 : false
  );
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 810);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(TARGET_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${TARGET_EMAIL}`;
    }
  };

  const ease = [0.5, 0, 0.09, 1.02] as const;

  return (
    <div className="km-contact-page">
      <main className="km-main">
        <section className="km-subpage-hero">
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
            <motion.div
              className="km-contact-info-col"
              initial={{ opacity: 0.001, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.85, ease }}
            >
              <p className="preset-hero-intro km-contact-intro">
                Have a website, web application, or digital product in mind?
                Reach out directly via email or connect on socials.
              </p>

              <div style={{ width: "100%", maxWidth: 420 }}>
                <ActionButton
                  label="Let's talk"
                  href={`mailto:${TARGET_EMAIL}`}
                />
              </div>
            </motion.div>

            <motion.div
              className="km-contact-channels"
              initial={{ opacity: 0.001, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.85, ease }}
            >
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
            </motion.div>
          </div>
        </section>
      </main>
    </div>
  );
};
