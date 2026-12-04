import React from "react";

export default function PortfolioPreview({ data }) {
  const fullName = data?.fullName?.trim();
  const title = data?.title?.trim();
  const about = data?.about?.trim();
  const githubUsername = data?.githubUsername?.trim();
  const photo = data?.photoPreview || data?.profileImage || "";

  // يدعم skills سواء كانت Array أو String مفصولة بفاصلة
  const skills = Array.isArray(data?.skills)
    ? data.skills.map((s) => String(s).trim()).filter(Boolean)
    : typeof data?.skills === "string"
    ? data.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  // فلترة المشاريع اللي فيها عنوان أو وصف على الأقل
  const projects = Array.isArray(data?.projects)
    ? data.projects.filter(
        (p) => p?.title?.trim() || p?.description?.trim() || p?.technologies?.length
      )
    : [];

  // فلترة الخبرات اللي فيها شركة أو منصب أو وصف
  const experience = Array.isArray(data?.experience)
    ? data.experience.filter(
        (exp) =>
          exp?.company?.trim() || exp?.position?.trim() || exp?.description?.trim()
      )
    : [];

  // التعليم ممكن ييجي كـ Object أو Array
  const eduList = Array.isArray(data?.education)
    ? data.education
    : data?.education
    ? [data.education]
    : [];

  const education = eduList.filter(
    (ed) =>
      ed?.institution?.trim() ||
      ed?.degree?.trim() ||
      ed?.field?.trim() ||
      ed?.startDate ||
      ed?.endDate
  );

  const social = data?.socialLinks || {};
  const githubUrl = social?.github?.trim();
  const linkedinUrl = social?.linkedin?.trim();
  const websiteUrl = social?.website?.trim();
  const hasSocial = Boolean(githubUrl || linkedinUrl || websiteUrl);

  const hasAnything =
    fullName ||
    title ||
    about ||
    githubUsername ||
    photo ||
    skills.length > 0 ||
    projects.length > 0 ||
    experience.length > 0 ||
    education.length > 0 ||
    hasSocial;

  if (!hasAnything) {
    return (
      <div
        className="p-4 rounded-3 border"
        style={{ borderColor: "var(--border, #33202B)" }}
      >
        <h2 className="h4 mb-2">Live Preview</h2>
        <p className="text-muted mb-0">Your portfolio preview will appear here.</p>
      </div>
    );
  }

  return (
    <div
      className="p-4 rounded-3 border"
      style={{ borderColor: "var(--border, #33202B)" }}
    >
      <h2 className="h4 mb-3">Live Preview</h2>

      {/* الهيدر: الصورة + الاسم + التايتل */}
      {(photo || fullName || title) && (
        <div className="d-flex align-items-center gap-3 mb-3">
          {photo && (
            <img
              src={photo}
              alt={fullName || "Preview"}
              style={{
                width: 68,
                height: 68,
                borderRadius: "50%",
                objectFit: "cover",
              }}
            />
          )}

          <div>
            {fullName && <h3 className="h5 mb-1">{fullName}</h3>}
            {title && <p className="mb-0 text-secondary">{title}</p>}
          </div>
        </div>
      )}

      {/* About */}
      {about && (
        <div className="mb-3">
          <h4 className="h6 fw-bold">About</h4>
          <p className="mb-0" style={{ whiteSpace: "pre-line" }}>
            {about}
          </p>
        </div>
      )}

      {/* GitHub Username */}
      {githubUsername && (
        <div className="mb-3">
          <span className="badge bg-dark border">GitHub: @{githubUsername}</span>
        </div>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <div className="mb-3">
          <h4 className="h6 fw-bold">Skills</h4>
          <div className="d-flex flex-wrap gap-2">
            {skills.map((skill, idx) => (
              <span key={`${skill}-${idx}`} className="badge bg-secondary">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <div className="mb-3">
          <h4 className="h6 fw-bold">Projects</h4>
          <div className="d-flex flex-column gap-2">
            {projects.map((proj, idx) => (
              <div key={proj.id || idx} className="p-2 rounded border">
                {proj.title && <div className="fw-semibold">{proj.title}</div>}
                {proj.description && (
                  <small className="text-muted d-block">
                    {proj.description}
                  </small>
                )}
                {Array.isArray(proj.technologies) &&
                  proj.technologies.length > 0 && (
                    <div className="d-flex flex-wrap gap-1 mt-1">
                      {proj.technologies.map((tech, tIdx) => (
                        <span
                          key={`${tech}-${tIdx}`}
                          className="badge bg-dark border"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <div className="mb-3">
          <h4 className="h6 fw-bold">Experience</h4>
          <div className="d-flex flex-column gap-2">
            {experience.map((exp, idx) => (
              <div key={exp.id || idx} className="p-2 rounded border">
                {(exp.position || exp.company) && (
                  <div className="fw-semibold">
                    {exp.position}
                    {exp.position && exp.company ? " — " : ""}
                    {exp.company}
                  </div>
                )}
                {(exp.startDate || exp.endDate) && (
                  <small className="text-muted d-block">
                    {exp.startDate || "..."} - {exp.endDate || "Present"}
                  </small>
                )}
                {exp.description && (
                  <small className="text-muted d-block mt-1">
                    {exp.description}
                  </small>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education */}
      {education.length > 0 && (
        <div className="mb-3">
          <h4 className="h6 fw-bold">Education</h4>
          <div className="d-flex flex-column gap-2">
            {education.map((ed, idx) => (
              <div key={idx} className="p-2 rounded border">
                {(ed.degree || ed.field) && (
                  <div className="fw-semibold">
                    {ed.degree}
                    {ed.degree && ed.field ? " in " : ""}
                    {ed.field}
                  </div>
                )}
                {ed.institution && (
                  <small className="text-muted d-block">{ed.institution}</small>
                )}
                {(ed.startDate || ed.endDate) && (
                  <small className="text-muted d-block">
                    {ed.startDate || "..."} - {ed.endDate || "..."}
                  </small>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Social Links */}
      {hasSocial && (
        <div>
          <h4 className="h6 fw-bold">Links</h4>
          <div className="d-flex flex-wrap gap-2">
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm btn-outline-light"
              >
                GitHub
              </a>
            )}
            {linkedinUrl && (
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm btn-outline-light"
              >
                LinkedIn
              </a>
            )}
            {websiteUrl && (
              <a
                href={websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm btn-outline-light"
              >
                Website
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}