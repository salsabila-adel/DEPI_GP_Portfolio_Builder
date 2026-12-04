import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import "./CreatePortfolio.css";
import style from "../../../src/Register.module.css";
import { createPortfolio } from "../Services/portfolioService";
import GitHubIntegration from "../GitHubIntegration/GitHubIntegration";

const optionalUrl = z.union([
  z.string().trim().url("Please enter a valid URL"),
  z.literal(""),
]).optional();

const projectSchema = z.object({
  title: z.string().trim().max(120, "Project title must not exceed 120 characters"),
  description: z.string().trim().max(2000, "Project description must not exceed 2000 characters"),
  technologies: z.array(
    z.string().max(60, "Each technology must not exceed 60 characters")
  ).max(40, "Maximum 40 technologies"),
}).refine(
  (project) =>
    (!project.title && !project.description) ||
    (project.title && project.description),
  {
    message: "Project title and description are both required",
    path: ["title"],
  }
);

const experienceSchema = z.object({
  company: z.string().trim().max(120, "Company must not exceed 120 characters"),
  position: z.string().trim().max(120, "Position must not exceed 120 characters"),
  description: z.string().max(2000, "Description must not exceed 2000 characters"),
  startDate: z.string(),
  endDate: z.string(),
}).refine(
  (item) => !(item.company && !item.position),
  {
    message: "Job position is required",
    path: ["position"],
  }
).refine(
  (item) => !(item.position && !item.company),
  {
    message: "Company name is required",
    path: ["company"],
  }
);

const educationSchema = z.object({
  institution: z.string().trim().max(160, "Institution must not exceed 160 characters"),
  degree: z.string().trim().max(120, "Degree must not exceed 120 characters"),
  field: z.string().trim().max(120, "Field must not exceed 120 characters"),
  startDate: z.string(),
  endDate: z.string(),
}).refine(
  (education) => {
    const hasAnyEducationInfo = Object.values(education).some((value) =>
      value.trim()
    );
    return !hasAnyEducationInfo || education.institution;
  },
  {
    message: "Institution / University is required",
    path: ["institution"],
  }
).refine(
  (education) => {
    const hasAnyEducationInfo = Object.values(education).some((value) =>
      value.trim()
    );
    return !hasAnyEducationInfo || education.degree;
  },
  {
    message: "Degree is required",
    path: ["degree"],
  }
);

const portfolioSchema = z.object({
  fullName: z.string()
    .trim()
    .min(1, "Full name is required")
    .max(120, "Full name must not exceed 120 characters"),
  title: z.string()
    .trim()
    .min(1, "Job title is required")
    .max(120, "Job title must not exceed 120 characters"),
  about: z.string()
    .max(5000, "About section must not exceed 5000 characters"),
  skills: z.string().refine((value) => {
    const skills = value
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    return skills.length <= 60 &&
      skills.every((skill) => skill.length <= 60);
  }, "Maximum 60 skills, each with up to 60 characters"),
  githubUsername: z.string(),
  projects: z.array(projectSchema),
  experience: z.array(experienceSchema),
  education: educationSchema,
  socialLinks: z.object({
    github: optionalUrl,
    linkedin: optionalUrl,
    website: optionalUrl,
  }),
});

const defaultValues = {
  fullName: "",
  title: "",
  about: "",
  githubUsername: "",
  skills: "",
  projects: [],
  experience: [],
  education: {
    institution: "",
    degree: "",
    field: "",
    startDate: "",
    endDate: "",
  },
  socialLinks: {
    github: "",
    linkedin: "",
    website: "",
  },
};

function CreatePortfolio() {
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveMessageType, setSaveMessageType] = useState("");

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues,
    resolver: zodResolver(portfolioSchema),
    mode: "onChange",
    criteriaMode: "all",
  });

  const {
    fields: projectFields,
    append: appendProject,
    remove: removeProject,
  } = useFieldArray({
    control,
    name: "projects",
  });

  const {
    fields: experienceFields,
    append: appendExperience,
    remove: removeExperience,
  } = useFieldArray({
    control,
    name: "experience",
  });

  const githubUsername = watch("githubUsername");
  const projects = watch("projects") || [];
  const experience = watch("experience") || [];

  const addGitHubProjects = (newProjects) => {
    newProjects.forEach((project) => {
      appendProject({
        title: project.title || "",
        description: project.description || "",
        technologies: Array.isArray(project.technologies)
          ? project.technologies
          : [],
      });
    });
  };

  const handleSave = async (data) => {
    setSaveMessage("");
    setSaveMessageType("");

    const token = localStorage.getItem("token");

    if (!token) {
      setSaveMessage("Please login first.");
      setSaveMessageType("error");
      return;
    }

    const hasEducationInfo = Object.values(data.education).some(
      (value) => value.trim()
    );

    const portfolioData = {
      fullName: data.fullName.trim(),
      title: data.title.trim(),
      about: data.about.trim(),

      skills: data.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),

      projects: data.projects
        .filter((project) => project.title.trim() && project.description.trim())
        .map((project) => ({
          ...project,
          title: project.title.trim(),
          description: project.description.trim(),
        })),

      experience: data.experience
        .filter((item) => item.company.trim() && item.position.trim())
        .map((item) => ({
          ...item,
          company: item.company.trim(),
          position: item.position.trim(),
          startDate: item.startDate || null,
          endDate: item.endDate || null,
        })),

      education: hasEducationInfo
        ? [{
            ...data.education,
            institution: data.education.institution.trim(),
            degree: data.education.degree.trim(),
            field: data.education.field.trim(),
            startDate: data.education.startDate || null,
            endDate: data.education.endDate || null,
          }]
        : [],

      socialLinks: {
        github: data.socialLinks.github.trim(),
        linkedin: data.socialLinks.linkedin.trim(),
        website: data.socialLinks.website.trim(),
      },
    };

    try {
      setSaving(true);
      const portfolio = await createPortfolio(portfolioData, token);
      console.log("Portfolio saved:", portfolio);
      setSaveMessage("Portfolio saved successfully!");
      setSaveMessageType("success");
    } catch (error) {
      console.error("Save error:", error);
      setSaveMessage(error.message || "Failed to save portfolio.");
      setSaveMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="create-portfolio">
      <div className="container">
        <div className="row min-vh-100">
          <div className="col-lg-5 form-section">
            <div className="form-header mb-4">
              <h1>Create portfolio</h1>
              <p>
                Use ✨ AI Assist in any field.
                Every AI edit can be undone.
              </p>
            </div>

            {/* Full Name */}
            <div className="mb-3">
              <label className="form-label">Full name</label>
              <input
                type="text"
                className={`form-control ${errors.fullName ? "is-invalid" : ""}`}
                placeholder="Enter your full name"
                {...register("fullName")}
              />
              {errors.fullName && (
                <div className="invalid-feedback">
                  {errors.fullName.message}
                </div>
              )}
            </div>

            {/* Title */}
            <div className="mb-3">
              <label className="form-label">Title</label>
              <input
                type="text"
                className={`form-control ${errors.title ? "is-invalid" : ""}`}
                placeholder="e.g. Full-Stack Software Engineer"
                {...register("title")}
              />
              {errors.title && (
                <div className="invalid-feedback">
                  {errors.title.message}
                </div>
              )}
            </div>

            {/* About You */}
            <div className="mb-3">
              <label className="form-label">About you</label>
              <textarea
                className={`form-control ${errors.about ? "is-invalid" : ""}`}
                placeholder="Tell us about yourself..."
                rows="4"
                {...register("about")}
              />
              {errors.about && (
                <div className="invalid-feedback">{errors.about.message}</div>
              )}
            </div>

            {/* GitHub Username */}
            <div className="mb-3">
              <label className="form-label">GitHub Username</label>
              <input
                type="text"
                className="form-control"
                placeholder="Enter your GitHub username to import your projects."
                {...register("githubUsername")}
              />
            </div>

            {/* Skills */}
            <div className="mb-3">
              <label className="form-label">
                Skills, separated by commas
              </label>
              <input
                type="text"
                className={`form-control ${errors.skills ? "is-invalid" : ""}`}
                placeholder="React, TypeScript, Python, Git"
                {...register("skills")}
              />
              {errors.skills && (
                <div className="invalid-feedback">{errors.skills.message}</div>
              )}
            </div>

            {/* Projects Section */}
            <div className="form-section-group">
              <div className="d-flex align-items-center gap-2 mb-3">
                <h3 className="mb-0">Projects</h3>
                <span className="section-count">{projectFields.length}</span>
              </div>

              <div className="d-flex gap-2 mb-3">
                <GitHubIntegration
                  username={githubUsername}
                  onAddProjects={addGitHubProjects}
                />

                <button
                  type="button"
                  className="btn section-btn"
                  onClick={() => appendProject({
                    title: "",
                    description: "",
                    technologies: [],
                    githubUrl: "",
                    liveUrl: "",
                  })}
                >
                  + New project
                </button>
              </div>

              {projectFields.map((project, index) => (
                <div className="form-card mt-3" key={project.id}>
                  <div className="d-flex gap-2 align-items-start">
                    <div className="flex-grow-1">
                      <input
                        type="text"
                        className={`form-control ${
                          errors.projects?.[index]?.title ? "is-invalid" : ""
                        }`}
                        placeholder="Project title"
                        {...register(`projects.${index}.title`)}
                      />
                      {errors.projects?.[index]?.title && (
                        <div className="text-danger small mt-1">
                          {errors.projects[index].title.message}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      className="btn remove-btn"
                      onClick={() => removeProject(index)}
                    >
                      ×
                    </button>
                  </div>

                  <textarea
                    className={`form-control mt-2 ${
                      errors.projects?.[index]?.description ? "is-invalid" : ""
                    }`}
                    placeholder="What this project does and the problem it solves."
                    rows="3"
                    {...register(`projects.${index}.description`)}
                  />
                  {errors.projects?.[index]?.description && (
                    <div className="text-danger small mt-1">
                      {errors.projects[index].description.message}
                    </div>
                  )}

                  <input
                    type="text"
                    className="form-control mt-2"
                    placeholder="React, Node.js, MongoDB"
                    value={(projects[index]?.technologies || []).join(", ")}
                    onChange={(e) => {
                      const technologies = e.target.value
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean);

                      setValue(
                        `projects.${index}.technologies`,
                        technologies,
                        { shouldValidate: true, shouldDirty: true }
                      );
                    }}
                  />
                  {errors.projects?.[index]?.technologies && (
                    <div className="text-danger small mt-1">
                      {errors.projects[index].technologies.message}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Experience Section */}
            <div className="form-section-group">
              <div className="d-flex align-items-center gap-2 mb-3">
                <h3 className="mb-0">Experience</h3>
                <span className="section-count">{experienceFields.length}</span>
              </div>

              <button
                type="button"
                className="btn section-btn mb-3"
                onClick={() => appendExperience({
                  company: "",
                  position: "",
                  description: "",
                  startDate: "",
                  endDate: "",
                })}
              >
                + Add Experience
              </button>

              {experienceFields.map((item, index) => (
                <div className="form-card mt-3" key={item.id}>
                  <div className="d-flex gap-2 align-items-start">
                    <div className="flex-grow-1">
                      <input
                        type="text"
                        className={`form-control ${
                          errors.experience?.[index]?.company ? "is-invalid" : ""
                        }`}
                        placeholder="Company name"
                        {...register(`experience.${index}.company`)}
                      />
                      {errors.experience?.[index]?.company && (
                        <div className="text-danger small mt-1">
                          {errors.experience[index].company.message}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      className="btn remove-btn"
                      onClick={() => removeExperience(index)}
                    >
                      ×
                    </button>
                  </div>

                  <input
                    type="text"
                    className={`form-control mt-2 ${
                      errors.experience?.[index]?.position ? "is-invalid" : ""
                    }`}
                    placeholder="Job position"
                    {...register(`experience.${index}.position`)}
                  />
                  {errors.experience?.[index]?.position && (
                    <div className="text-danger small mt-1">
                      {errors.experience[index].position.message}
                    </div>
                  )}

                  <textarea
                    className="form-control mt-2"
                    placeholder="Describe your responsibilities..."
                    rows="3"
                    {...register(`experience.${index}.description`)}
                  />

                  <div className="row mt-2">
                    <div className="col-6">
                      <label className="form-label">Start Date</label>
                      <input
                        type="date"
                        className="form-control"
                        {...register(`experience.${index}.startDate`)}
                      />
                    </div>

                    <div className="col-6">
                      <label className="form-label">End Date</label>
                      <input
                        type="date"
                        className="form-control"
                        {...register(`experience.${index}.endDate`)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Education Section */}
            <div className="form-section-group">
              <h3 className="mb-3">Education</h3>

              <div className="form-card">
                <input
                  type="text"
                  className={`form-control ${
                    errors.education?.institution ? "is-invalid" : ""
                  }`}
                  placeholder="Institution / University"
                  {...register("education.institution")}
                />
                {errors.education?.institution && (
                  <div className="text-danger small mt-1">
                    {errors.education.institution.message}
                  </div>
                )}

                <input
                  type="text"
                  className={`form-control mt-2 ${
                    errors.education?.degree ? "is-invalid" : ""
                  }`}
                  placeholder="Degree (e.g. Bachelor's degree)"
                  {...register("education.degree")}
                />
                {errors.education?.degree && (
                  <div className="text-danger small mt-1">
                    {errors.education.degree.message}
                  </div>
                )}

                <input
                  type="text"
                  className="form-control mt-2"
                  placeholder="Field of study (e.g. Computer Science)"
                  {...register("education.field")}
                />

                <div className="row mt-2">
                  <div className="col-6">
                    <label className="form-label">Start Date</label>
                    <input
                      type="date"
                      className="form-control"
                      {...register("education.startDate")}
                    />
                  </div>

                  <div className="col-6">
                    <label className="form-label">End Date</label>
                    <input
                      type="date"
                      className="form-control"
                      {...register("education.endDate")}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Social Links Section */}
            <div className="form-section-group">
              <h3 className="mb-3">Social Links</h3>

              <div className="form-card">
                <input
                  type="text"
                  className={`form-control ${
                    errors.socialLinks?.github ? "is-invalid" : ""
                  }`}
                  placeholder="GitHub profile URL"
                  {...register("socialLinks.github")}
                />
                {errors.socialLinks?.github && (
                  <div className="text-danger small mt-1">
                    {errors.socialLinks.github.message}
                  </div>
                )}

                <input
                  type="text"
                  className={`form-control mt-2 ${
                    errors.socialLinks?.linkedin ? "is-invalid" : ""
                  }`}
                  placeholder="LinkedIn profile URL"
                  {...register("socialLinks.linkedin")}
                />
                {errors.socialLinks?.linkedin && (
                  <div className="text-danger small mt-1">
                    {errors.socialLinks.linkedin.message}
                  </div>
                )}

                <input
                  type="text"
                  className={`form-control mt-2 ${
                    errors.socialLinks?.website ? "is-invalid" : ""
                  }`}
                  placeholder="Personal website URL"
                  {...register("socialLinks.website")}
                />
                {errors.socialLinks?.website && (
                  <div className="text-danger small mt-1">
                    {errors.socialLinks.website.message}
                  </div>
                )}
              </div>
            </div>

            {/* Save Button */}
            <button
              type="button"
              className={`btn mt-3 w-100 ${style.submitBtn}`}
              onClick={handleSubmit(handleSave)}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Portfolio"}
            </button>

            {/* Save Message */}
            {saveMessage && (
              <p
                className={`mt-3 text-center ${
                  saveMessageType === "success" ? "text-success" : "text-danger"
                }`}
                role="status"
              >
                {saveMessage}
              </p>
            )}
          </div>

          {/* Portfolio Preview */}
          <div className="col-lg-7 preview-section">
            <h2>Live Preview</h2>
            <p>Your portfolio preview will appear here.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreatePortfolio;
