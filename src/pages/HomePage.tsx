import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FitText } from "../components/FitText";
import { ActionButton } from "../components/ActionButton";
import { ImageRing3D } from "../components/ImageRing3D";
import { ProjectCard } from "../components/ProjectCard";
import { CtaSection } from "../components/CtaSection";
import { Preloader } from "../components/Preloader";
import { useProjects } from "../context/useProjects";

let hasPlayedInitialPreloader = false;

export const HomePage: React.FC = () => {
  const { projects, heroCarouselProjects } = useProjects();
  const [showPreloader] = useState(() => !hasPlayedInitialPreloader);
  const [heroRevealed, setHeroRevealed] = useState(() => hasPlayedInitialPreloader);

  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 810 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 810);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const ease = [0.5, 0, 0.09, 1.02] as const;

  const ringImages = heroCarouselProjects.map((p) => {
    const rawUrl = (p.projectUrl || "").trim();
    const externalHref = rawUrl
      ? /^https?:\/\//i.test(rawUrl) || rawUrl.startsWith("/")
        ? rawUrl
        : `https://${rawUrl}`
      : "";
    return {
      src: p.coverImage,
      alt: p.title,
      href: externalHref || undefined,
      external: Boolean(externalHref),
    };
  });

  return (
    <div className="km-home">
      {showPreloader && (
        <Preloader
          onComplete={() => {
            hasPlayedInitialPreloader = true;
            setHeroRevealed(true);
          }}
        />
      )}

      <main className="km-main">
        {/* HERO SECTION */}
        <section className="km-hero">
          <div className="km-hero-container">
            <motion.div
              style={{ width: "100%" }}
              initial={{ opacity: 0.001, y: 120 }}
              animate={
                heroRevealed ? { opacity: 1, y: 0 } : { opacity: 0.001, y: 120 }
              }
              transition={{ delay: showPreloader ? 0.05 : 0.1, duration: 1.2, ease }}
            >
              <FitText
                as="h1"
                letterSpacing="-0.04em"
                lineHeight={isMobile ? "0.94em" : "1em"}
              >
                {isMobile ? "Azzam \nDaniswara" : "Azzam Daniswara"}
              </FitText>
            </motion.div>

            {isMobile && (
              <div className="km-hero-ring km-hero-ring--mobile">
                <ImageRing3D isMobile images={ringImages} />
              </div>
            )}

            <div className="km-hero-bottom">
              <motion.p
                className="preset-hero-intro km-hero-intro"
                initial={{ opacity: 0.001, y: 120 }}
                animate={
                  heroRevealed ? { opacity: 1, y: 0 } : { opacity: 0.001, y: 120 }
                }
                transition={{ delay: showPreloader ? 0.15 : 0.2, duration: 1.2, ease }}
              >
                I build fast, thoughtful websites and web applications that help
                ambitious businesses earn instant trust and attract the clients
                they actually want.
              </motion.p>

              <div className="km-hero-spacer" />

              <motion.div
                className="km-hero-btn-wrap"
                initial={{ opacity: 0.001, y: 120 }}
                animate={
                  heroRevealed ? { opacity: 1, y: 0 } : { opacity: 0.001, y: 120 }
                }
                transition={{ delay: showPreloader ? 0.15 : 0.2, duration: 1.2, ease }}
              >
                <ActionButton
                  label="Let's talk"
                  href="mailto:azzamdaniswara1207@gmail.com"
                />
              </motion.div>
            </div>
          </div>

          {!isMobile && (
            <div className="km-hero-ring">
              <ImageRing3D isMobile={false} images={ringImages} />
            </div>
          )}
        </section>

        {/* SELECTED PROJECTS */}
        <section className="km-projects-section">
          <div className="km-section-header">
            <motion.h2
              className="preset-h2-section"
              initial={{ opacity: 0.001, y: 80 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1.0, ease }}
            >
              Selected projects
            </motion.h2>
          </div>

          <div className="km-projects-grid">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                variant="home"
              />
            ))}
          </div>
        </section>

        {/* ABOUT ME */}
        <section id="about-me" className="km-about-section">
          <div className="km-section-header">
            <motion.h2
              className="preset-h2-statement"
              initial={{ opacity: 0.001, y: 80 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 1.0, ease }}
            >
              I’m Azzam Daniswara, a web developer based in Surabaya. I build
              high-craft websites and web applications that help ambitious
              businesses earn instant trust and attract better clients.
            </motion.h2>
          </div>

          <div className="km-about-grid">
            <div className="km-about-helper" />

            <img
              src="/images/azzam-daniswara-portrait.jpg"
              alt="Portrait of web developer Azzam Daniswara"
              className="km-about-portrait"
            />

            <div className="km-about-content">
              <div className="km-about-text">
                <motion.p
                  className="preset-body-upper km-about-para"
                  initial={{ opacity: 0.001, y: 60 }}
                  whileInView={{ opacity: 0.7, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.9, ease }}
                >
                  I don’t start with the code. I start with what the product is
                  trying to become, because an interface that looks polished and
                  solves nothing falls apart under the first user click. Clean
                  architecture comes easily once we know what we’re building for.
                </motion.p>
                <motion.p
                  className="preset-body-upper km-about-para"
                  initial={{ opacity: 0.001, y: 60 }}
                  whileInView={{ opacity: 0.7, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: 0.1, duration: 0.9, ease }}
                >
                  Outside of work I explore interaction systems early, before
                  the city gets loud. I debug side projects most nights, usually
                  with lo-fi playing in the background. And I still inspect the
                  source of every thoughtful site I come across.
                </motion.p>
              </div>

              <div className="km-about-home-actions">
                <ActionButton
                  label="Let's talk"
                  href="mailto:azzamdaniswara1207@gmail.com"
                />
                <ActionButton
                  label="Full profile"
                  href="/about"
                  external={false}
                />
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <CtaSection />
      </main>
    </div>
  );
};
