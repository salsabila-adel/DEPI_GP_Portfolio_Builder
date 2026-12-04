import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import styles from "./PortfolioViewPage.module.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

function formatPeriod(startDate, endDate) {
  const formatMonthYear = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  };

  const start = formatMonthYear(startDate);
  const end = endDate ? formatMonthYear(endDate) : "Present";

  if (!start && !endDate) return "";
  if (!start) return end;
  return `${start} — ${end}`;
}

export default function PortfolioViewPage() {
  const { id } = useParams();

  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function fetchPortfolio() {
      setLoading(true);
      setError("");

      try {
        const res = await axios.get(`${API_BASE_URL}/api/portfolios/${id}`);
        const data = res?.data?.data?.portfolio || res?.data?.portfolio;

        if (!data) {
          throw new Error("Portfolio not found");
        }

        if (isMounted) {
          setPortfolio(data);
        }
      } catch (err) {
        if (isMounted) {
          const msg =
            err?.response?.data?.message ||
            "تعذر تحميل البورتفوليو أو الرابط غير صحيح.";
          setError(msg);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    if (id) {
      fetchPortfolio();
    } else {
      setError("معرّف البورتفوليو غير موجود.");
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (loading) {
    return (
      <section className={`${styles.page} py-4 py-md-5`}>
        <div className="container py-5 text-center">
          <div
            className={`spinner-border ${styles.spinner}`}
            role="status"
          >
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className={`${styles.muted} mt-3 mb-0`}>Loading portfolio...</p>
        </div>
      </section>
    );
  }

  if (error || !portfolio) {
    return (
      <section className={`${styles.page} py-4 py-md-5`}>
        <div className="container py-4 py-md-5">
          <div
            className={`${styles.card} ${styles.alertBox} mx-auto text-center`}
          >
            <h2 className={`${styles.heading} mb-2`}>Portfolio Unavailable</h2>
            <p className={`${styles.muted} mb-0`}>{error}</p>
          </div>
        </div>
      </section>
    );
  }

  const displayName =
    portfolio.fullName || portfolio.user?.fullName || "Portfolio Owner";
  const avatarSrc = portfolio.profileImage || portfolio.user?.profileImage || "";
  const skills = Array.isArray(portfolio.skills) ? portfolio.skills : [];
  const projects = Array.isArray(portfolio.projects) ? portfolio.projects : [];
  const experience = Array.isArray(portfolio.experience)
    ? portfolio.experience
    : [];
  const education = Array.isArray(portfolio.education)
    ? portfolio.education
    : [];
  const social = portfolio.socialLinks || {};

  const hasSocialLinks = Boolean(
    social.github || social.linkedin || social.website
  );

  return (
    <section className={`${styles.page} py-4 py-md-5`}>
      <div className="container">
        {/* Hero Section */}
        <header className={`${styles.card} mb-4 mb-md-5`}>
          <div className="d-flex justify-content-center justify-content-md-end mb-3 mb-md-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className={`btn ${styles.btnGhost} btn-sm`}
            >
              {copied ? "Link Copied ✓" : "Copy Link"}
            </button>
          </div>

          <div className="row align-items-center g-3 g-md-4 text-center text-md-start">
            {avatarSrc && (
              <div className="col-12 col-md-auto d-flex justify-content-center">
                <div className={styles.avatarWrap}>
                  <img
                    src={avatarSrc}
                    alt={displayName}
                    className={styles.avatarImg}
                  />
                </div>
              </div>
            )}

            <div className="col-12 col-md min-w-0">
              <h1 className={`${styles.title} mb-1`}>{displayName}</h1>

              {portfolio.title && (
                <p className={`${styles.role} fw-semibold mb-2`}>
                  {portfolio.title}
                </p>
              )}

              {portfolio.headline && (
                <p className={`${styles.headline} mb-3`}>
                  {portfolio.headline}
                </p>
              )}

              {portfolio.about && (
                <p className={`${styles.about} mb-4`}>{portfolio.about}</p>
              )}

              {hasSocialLinks && (
                <div className="d-flex flex-wrap justify-content-center justify-content-md-start gap-2">
                  {social.github && (
                    <a
                      href={social.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`btn ${styles.btnOutline} btn-sm`}
                    >
                      GitHub
                    </a>
                  )}
                  {social.linkedin && (
                    <a
                      href={social.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`btn ${styles.btnOutline} btn-sm`}
                    >
                      LinkedIn
                    </a>
                  )}
                  {social.website && (
                    <a
                      href={social.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`btn ${styles.btnPrimary} btn-sm`}
                    >
                      Website
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Skills Section */}
        {skills.length > 0 && (
          <section className="mb-4 mb-md-5" aria-labelledby="pv-skills-heading">
            <h2 id="pv-skills-heading" className={`${styles.sectionTitle} mb-3`}>
              Skills
            </h2>
            <div className={styles.card}>
              <div className="d-flex flex-wrap gap-2">
                {skills.map((skill, index) => (
                  <span key={`${skill}-${index}`} className={styles.skillTag}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Projects Section */}
        {projects.length > 0 && (
          <section
            className="mb-4 mb-md-5"
            aria-labelledby="pv-projects-heading"
          >
            <h2
              id="pv-projects-heading"
              className={`${styles.sectionTitle} mb-3`}
            >
              Projects
            </h2>
            <div className="row g-3 g-md-4">
              {projects.map((project, index) => (
                <div
                  key={project._id || project.id || index}
                  className="col-12 col-md-6"
                >
                  <article
                    className={`${styles.card} ${styles.projectCard} h-100 d-flex flex-column`}
                  >
                    {project.image && (
                      <div className={`${styles.projectImgWrap} mb-3`}>
                        <img
                          src={project.image}
                          alt={project.title}
                          className={styles.projectImg}
                        />
                      </div>
                    )}

                    <h3 className={`${styles.projectTitle} mb-2`}>
                      {project.title}
                    </h3>
                    <p
                      className={`${styles.muted} ${styles.projectDesc} mb-3`}
                    >
                      {project.description}
                    </p>

                    {Array.isArray(project.technologies) &&
                      project.technologies.length > 0 && (
                        <div className="d-flex flex-wrap gap-2 mb-3">
                          {project.technologies.map((tech, tIndex) => (
                            <span
                              key={`${tech}-${tIndex}`}
                              className={styles.techTag}
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                    <div className="mt-auto pt-2 d-flex flex-wrap gap-3">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.link}
                        >
                          GitHub ↗
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.link}
                        >
                          Live Demo ↗
                        </a>
                      )}
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Experience & Education */}
        {(experience.length > 0 || education.length > 0) && (
          <div className="row g-4">
            {experience.length > 0 && (
              <div className="col-12 col-lg-6">
                <section aria-labelledby="pv-exp-heading">
                  <h2
                    id="pv-exp-heading"
                    className={`${styles.sectionTitle} mb-3`}
                  >
                    Experience
                  </h2>
                  <div className="d-flex flex-column gap-3">
                    {experience.map((exp, index) => {
                      const period = formatPeriod(exp.startDate, exp.endDate);
                      return (
                        <article
                          key={exp._id || exp.id || index}
                          className={`${styles.card} ${styles.timelineItem}`}
                        >
                          <div className={styles.itemHeader}>
                            <h3 className={`${styles.itemTitle} mb-0`}>
                              {exp.position}
                            </h3>
                            {period && (
                              <span className={styles.date}>{period}</span>
                            )}
                          </div>
                          <p className={`${styles.subtitle} mb-2`}>
                            {exp.company}
                          </p>
                          {exp.description && (
                            <p className={`${styles.muted} mb-0`}>
                              {exp.description}
                            </p>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {education.length > 0 && (
              <div className="col-12 col-lg-6">
                <section aria-labelledby="pv-edu-heading">
                  <h2
                    id="pv-edu-heading"
                    className={`${styles.sectionTitle} mb-3`}
                  >
                    Education
                  </h2>
                  <div className="d-flex flex-column gap-3">
                    {education.map((edu, index) => {
                      const period = formatPeriod(edu.startDate, edu.endDate);
                      return (
                        <article
                          key={edu._id || edu.id || index}
                          className={`${styles.card} ${styles.timelineItem}`}
                        >
                          <div className={styles.itemHeader}>
                            <h3 className={`${styles.itemTitle} mb-0`}>
                              {edu.institution}
                            </h3>
                            {period && (
                              <span className={styles.date}>{period}</span>
                            )}
                          </div>
                          <p className={`${styles.subtitle} mb-1`}>
                            {edu.degree}
                            {edu.field ? ` • ${edu.field}` : ""}
                          </p>
                        </article>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}