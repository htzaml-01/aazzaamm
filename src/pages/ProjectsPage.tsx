import React, { useEffect, useMemo, useState } from "react";
import { FitText } from "../components/FitText";
import { ProjectCard } from "../components/ProjectCard";
import { CtaSection } from "../components/CtaSection";
import { useProjects } from "../context/useProjects";

export const ProjectsPage: React.FC = () => {
  const { projects, categories } = useProjects();
  const [selectedService, setSelectedService] = useState<string>("All");
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 810 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 810);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const filterTabs = useMemo(() => {
    const names = categories.map((c) => c.name);
    return ["All", ...names];
  }, [categories]);

  const activeFilter = filterTabs.includes(selectedService)
    ? selectedService
    : "All";

  const filteredProjects = useMemo(() => {
    if (activeFilter === "All") return projects;
    return projects.filter((p) =>
      p.services.some(
        (svc) => svc.trim().toLowerCase() === activeFilter.trim().toLowerCase()
      )
    );
  }, [activeFilter, projects]);

  return (
    <div className="km-projects-page">
      <main className="km-main">
        <section className="km-projects-hero">
          <div className="km-projects-inner">
            <div className="km-subpage-meta-bar">
              <span className="preset-tag km-meta-muted">02 / ARCHIVE</span>
              <span className="preset-tag km-meta-muted">
                SHOWING {filteredProjects.length} OF {projects.length} WORKS
              </span>
            </div>

            <div style={{ width: "100%" }}>
              {isMobile ? (
                <h1 className="preset-h2-section">Selected projects</h1>
              ) : (
                <FitText as="h1" letterSpacing="-0.04em" lineHeight="1em">
                  Selected projects
                </FitText>
              )}
            </div>

            <div className="km-projects-filter-wrap">
              <div
                className="km-filter-bar"
                role="tablist"
                aria-label="Filter projects by service"
              >
                {filterTabs.map((tab) => {
                  const isActive = activeFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedService(tab)}
                      className={`km-tab ${isActive ? "km-tab--active" : ""}`}
                    >
                      <span className="preset-tag km-tab-text">{tab}</span>
                    </button>
                  );
                })}
              </div>

              {filteredProjects.length > 0 ? (
                <div className="km-projects-archive-grid">
                  {filteredProjects.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              ) : (
                <div
                  style={{
                    width: "100%",
                    borderTop: "1px solid var(--ink-subtle)",
                    padding: "32px 0",
                  }}
                >
                  <p className="preset-body-upper">
                    No projects in this category yet.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        <CtaSection />
      </main>
    </div>
  );
};
