import React, { useMemo } from "react";
import { useParams } from "react-router-dom";
import { useProjects } from "../context/useProjects";
import { ProjectCard } from "../components/ProjectCard";
import { CtaSection } from "../components/CtaSection";
import { ActionButton } from "../components/ActionButton";
import { NotFoundPage } from "./NotFoundPage";

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { projects, loading } = useProjects();

  const project = useMemo(
    () => projects.find((p) => p.slug === slug),
    [projects, slug]
  );

  if (loading && !project) {
    return null;
  }

  if (!project) {
    return <NotFoundPage />;
  }

  const otherProjects = projects
    .filter((p) => p.slug !== project.slug)
    .slice(0, 4);

  // Split gallery into Mosaic groups of 3 (1 large 16/9 + 2 small 1/1)
  const galleryGroups: string[][] = [];
  for (let i = 0; i < project.gallery.length; i += 3) {
    galleryGroups.push(project.gallery.slice(i, i + 3));
  }

  return (
    <div className="km-detail-page">
      <main className="km-main">
        {/* HERO SECTION */}
        <section className="km-detail-hero">
          <div className="km-detail-hero-inner">
            <h1 className="preset-h1-project">{project.title}</h1>
            <div className="km-detail-cover">
              <img src={project.coverImage} alt={project.title} />
            </div>
          </div>
        </section>

        {/* PROJECT OVERVIEW */}
        <section className="km-detail-overview-sec">
          <div className="km-detail-overview-wrap">
            <div className="km-detail-overview-grid">
              <div className="km-detail-meta-col">
                <div className="km-detail-meta-block">
                  <p className="preset-body-upper" style={{ opacity: 0.7 }}>
                    Role
                  </p>
                  <p className="preset-body-upper">{project.role}</p>
                </div>

                <div className="km-detail-meta-block">
                  <p className="preset-body-upper" style={{ opacity: 0.7 }}>
                    Client
                  </p>
                  <p className="preset-body-upper">{project.client}</p>
                </div>

                <div className="km-detail-meta-block">
                  <p className="preset-body-upper" style={{ opacity: 0.7 }}>
                    Project type
                  </p>
                  <p className="preset-body-upper">{project.projectType}</p>
                </div>
              </div>

              <div className="km-detail-desc-col">
                <p className="preset-body-upper" style={{ opacity: 0.7 }}>
                  Project overview
                </p>
                <p className="preset-body-upper">{project.overview}</p>
                {project.projectUrl && (
                  <div style={{ width: "100%", maxWidth: 376, marginTop: 18 }}>
                    <ActionButton
                      label="Visit live site"
                      href={
                        /^https?:\/\//i.test(project.projectUrl)
                          ? project.projectUrl
                          : `https://${project.projectUrl}`
                      }
                      external
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* GALLERY MOSAIC */}
        <div className="km-detail-gallery">
          <section className="km-mosaic" aria-label="Project gallery">
            {galleryGroups.map((group, groupIdx) => {
              if (group.length === 2) {
                return (
                  <div key={groupIdx} className="km-mosaic-row">
                    {group.map((src, idx) => (
                      <div
                        key={idx}
                        className="km-mosaic-tile km-mosaic-tile--small"
                      >
                        <img
                          src={src}
                          alt={`${project.title} gallery ${groupIdx * 3 + idx + 1}`}
                          loading="lazy"
                        />
                      </div>
                    ))}
                  </div>
                );
              }

              return (
                <div key={groupIdx} className="km-mosaic-row">
                  <div className="km-mosaic-tile km-mosaic-tile--large">
                    <img
                      src={group[0]}
                      alt={`${project.title} gallery ${groupIdx * 3 + 1}`}
                      loading="lazy"
                    />
                  </div>
                  {group.slice(1).map((src, idx) => (
                    <div
                      key={idx}
                      className="km-mosaic-tile km-mosaic-tile--small"
                    >
                      <img
                        src={src}
                        alt={`${project.title} gallery ${groupIdx * 3 + idx + 2}`}
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              );
            })}
          </section>
        </div>

        {/* OTHER PROJECTS */}
        <section className="km-other-projects">
          <div className="km-section-header">
            <h2 className="preset-h2-section">Other projects</h2>
          </div>

          <div className="km-projects-grid">
            {otherProjects.map((other) => (
              <ProjectCard key={other.id} project={other} />
            ))}
          </div>
        </section>

        {/* CTA */}
        <CtaSection />
      </main>
    </div>
  );
};
