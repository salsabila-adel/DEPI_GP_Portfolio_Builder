import { useState, useContext, useRef } from "react";
import { AuthContext } from "../Context/AuthContext";
import { parseCv } from "../Services/cvService";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import "./CreatePortfolio.css";
import style from "../../../src/Register.module.css";
import { createPortfolio } from "../Services/portfolioService";
import { generateFieldSuggestion } from "../Services/aiAssistService";
import GitHubIntegration from "../GitHubIntegration/GitHubIntegration";
import AIFilledButton from "../AIFilledButton/AIFilledButton";
import { z } from "zod";
import PortfolioPreview from "../PortfolioPreview/PortfolioPreview";

const API_BASE = "http://localhost:5000/api";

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
  githubUrl: optionalUrl,
  liveUrl: optionalUrl,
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
  (item) => !((item.company || "").trim() && !(item.position || "").trim()),
  {
    message: "Job position is required",
    path: ["position"],
  }
).refine(
  (item) => !((item.position || "").trim() && !(item.company || "").trim()),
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
  headline: z.string().max(200, "Headline must not exceed 200 characters"),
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
  headline: "",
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
  useContext(AuthContext);
  const [parsing, setParsing] = useState(false);
  const [cvMessage, setCvMessage] = useState("");
  const [cvMessageType, setCvMessageType] = useState("");
  const [dragging, setDragging] = useState(false);
  const [cvInsights, setCvInsights] = useState(null);
  const cvInputRef = useRef(null);

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveMessageType, setSaveMessageType] = useState("");

  // Profile image URL + upload/hover states
  const [profileImage, setProfileImage] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isAvatarHovered, setIsAvatarHovered] = useState(false);
  const fileInputRef = useRef(null);

  // AI Assist + Undo states
  const [loadingField, setLoadingField] = useState("");
  const [aiHistory, setAiHistory] = useState({});

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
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
    replace: replaceProjects,
  } = useFieldArray({
    control,
    name: "projects",
  });

  const {
    fields: experienceFields,
    append: appendExperience,
    remove: removeExperience,
    replace: replaceExperience,
  } = useFieldArray({
    control,
    name: "experience",
  });

  // Fill the form with data parsed from the uploaded CV
  const applyParsedCv = (parsed) => {
    const opts = { shouldValidate: true, shouldDirty: true };

    ["fullName", "title", "about", "githubUsername"].forEach((key) => {
      if (parsed[key]) setValue(key, parsed[key], opts);
    });

    // skills is a comma-separated string in this form
    if (parsed.skills) {
      const skillsValue = Array.isArray(parsed.skills)
        ? parsed.skills.join(", ")
        : parsed.skills;
      setValue("skills", skillsValue, opts);
    }

    if (parsed.education) {
      Object.entries(parsed.education).forEach(([k, v]) => {
        if (v) setValue(`education.${k}`, v, opts);
      });
    }

    if (parsed.socialLinks) {
      Object.entries(parsed.socialLinks).forEach(([k, v]) => {
        if (v) setValue(`socialLinks.${k}`, v, opts);
      });
    }

    if (Array.isArray(parsed.projects) && parsed.projects.length) {
      replaceProjects(parsed.projects);
    }
    if (Array.isArray(parsed.experience) && parsed.experience.length) {
      replaceExperience(parsed.experience);
    }
  };

  // Parse CV client-side and store structured insights for AI Assist
  const processCvFile = async (file) => {
    if (!file) return;

    const name = file.name.toLowerCase();
    if (
      !name.endsWith(".pdf") &&
      !name.endsWith(".docx") &&
      !name.endsWith(".txt")
    ) {
      setCvMessage("Please upload a PDF, DOCX, or TXT file.");
      setCvMessageType("error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setCvMessage("File is too large (max 5MB).");
      setCvMessageType("error");
      return;
    }

    setParsing(true);
    setCvMessage("");
    try {
      const parsed = await parseCv(file);
      applyParsedCv(parsed);
      setCvInsights(parsed);
      setCvMessage("CV analyzed. Please review the fields.");
      setCvMessageType("success");
    } catch (err) {
      setCvMessage(err.message);
      setCvMessageType("error");
    } finally {
      setParsing(false);
      if (cvInputRef.current) cvInputRef.current.value = "";
    }
  };

  const handleCvInputChange = (e) => processCvFile(e.target.files?.[0]);

  const handleCvDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    processCvFile(e.dataTransfer.files?.[0]);
  };

  const fullName = watch("fullName") || "";
  const title = watch("title") || "";
  const about = watch("about") || "";
  const githubUsername = watch("githubUsername") || "";
  const skills = watch("skills") || "";
  const projects = watch("projects") || [];
  const experience = watch("experience") || [];
  const education = watch("education") || {};
  const socialLinks = watch("socialLinks") || {};

  const canUseAi = Boolean(fullName.trim() && title.trim());

  const addGitHubProjects = (newProjects) => {
    newProjects.forEach((project) => {
      appendProject({
        title: project.title || "",
        description: project.description || "",
        technologies: Array.isArray(project.technologies)
          ? project.technologies
          : [],
        githubUrl: project.githubUrl || "",
        liveUrl: project.liveUrl || "",
      });
    });
  };

  // Upload profile image to /api/uploads/image and save returned URL
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      setSaveMessage("Only JPEG, PNG, WEBP or GIF images are allowed.");
      setSaveMessageType("error");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setSaveMessage("Image is too large. Max size is 5 MB.");
      setSaveMessageType("error");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setSaveMessage("Please login first before uploading an image.");
      setSaveMessageType("error");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    try {
      setUploadingImage(true);
      setSaveMessage("");

      const response = await fetch(`${API_BASE}/uploads/image`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to upload image.");
      }

      setProfileImage(result.data.url);
    } catch (error) {
      console.error("Image upload error:", error);
      setSaveMessage(error.message || "Image upload failed.");
      setSaveMessageType("error");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleRemoveImage = () => {
    setProfileImage("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const runAiAssist = async ({
    fieldKey,
    fieldType,
    currentValue,
    extraContext = {},
    onApply,
  }) => {
    if (fieldType !== "fix_spelling" && !canUseAi) {
      setSaveMessage(
        "Please enter your Full Name and Job Title first to use AI Assist."
      );
      setSaveMessageType("error");
      return;
    }

    try {
      setLoadingField(fieldKey);
      setSaveMessage("");

      setAiHistory((prev) => ({
        ...prev,
        [fieldKey]: currentValue ?? "",
      }));

      const suggestion = await generateFieldSuggestion({
        fieldType,
        currentValue,
        contextData: {
          fullName,
          title,
          skills,
          education,
          cvData: cvInsights,
          ...extraContext,
        },
      });

      onApply(suggestion);
    } catch (error) {
      console.error("AI Assist Error:", error);
      setSaveMessage(error.message || "AI suggestion failed.");
      setSaveMessageType("error");
    } finally {
      setLoadingField("");
    }
  };

  const undoAiAssist = (fieldKey, onRestore) => {
    if (!(fieldKey in aiHistory)) return;

    onRestore(aiHistory[fieldKey]);

    setAiHistory((prev) => {
      const next = { ...prev };
      delete next[fieldKey];
      return next;
    });
  };

  const handleSave = async () => {
    setSaveMessage("");
    setSaveMessageType("");

    const token = localStorage.getItem("token");
    if (!token) {
      setSaveMessage("Please login first.");
      setSaveMessageType("error");
      return;
    }

    const userData = getValues();

    // Validate projects
    const hasIncompleteProject = userData.projects.some(
      (project) =>
        (project.title.trim() || project.description.trim()) &&
        (!project.title.trim() || !project.description.trim())
    );

    if (hasIncompleteProject) {
      setSaveMessage(
        "Each project needs both a title and a description."
      );
      setSaveMessageType("error");
      return;
    }

    // Validate experience
    const hasIncompleteExperience = userData.experience.some(
      (item) =>
        (item.company.trim() || item.position.trim()) &&
        (!item.company.trim() || !item.position.trim())
    );

    if (hasIncompleteExperience) {
      setSaveMessage(
        "Each experience needs both a company and a position."
      );
      setSaveMessageType("error");
      return;
    }

    // Validate education
    const hasEducationInfo = Object.values(userData.education).some(
      (value) => value.trim()
    );

    if (
      hasEducationInfo &&
      (!userData.education.institution.trim() ||
        !userData.education.degree.trim())
    ) {
      setSaveMessage(
        "Please enter both your institution and degree."
      );
      setSaveMessageType("error");
      return;
    }

    // Prepare data for the API
    const portfolioData = {
      fullName: userData.fullName.trim(),
      title: userData.title.trim(),
      ...(userData.headline?.trim() ? { headline: userData.headline.trim() } : {}),
      ...(profileImage ? { profileImage } : {}),
      about: userData.about.trim(),

      skills: userData.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),

      projects: userData.projects
        .filter(
          (project) =>
            project.title.trim() && project.description.trim()
        )
        .map((project) => ({
          ...project,
          title: project.title.trim(),
          description: project.description.trim(),
        })),

      experience: userData.experience
        .filter(
          (item) => item.company.trim() && item.position.trim()
        )
        .map((item) => ({
          ...item,
          company: item.company.trim(),
          position: item.position.trim(),
          startDate: item.startDate || null,
          endDate: item.endDate || null,
        })),

      education: hasEducationInfo
        ? [
            {
              ...userData.education,
              institution: userData.education.institution.trim(),
              degree: userData.education.degree.trim(),
              field: userData.education.field.trim(),
              startDate: userData.education.startDate || null,
              endDate: userData.education.endDate || null,
            },
          ]
        : [],

      socialLinks: {
        github: userData.socialLinks.github.trim(),
        linkedin: userData.socialLinks.linkedin.trim(),
        website: userData.socialLinks.website.trim(),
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
                Enter your Name &amp; Title first, then use ✨ AI Assist in any
                field. Every AI edit can be undone.
              </p>
            </div>

            {/* Profile Picture Header */}
            <div className="d-flex align-items-center gap-3 mb-4">
              <div
                onClick={() => !uploadingImage && fileInputRef.current?.click()}
                onMouseEnter={() => setIsAvatarHovered(true)}
                onMouseLeave={() => setIsAvatarHovered(false)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (!uploadingImage) fileInputRef.current?.click();
                  }
                }}
                className="position-relative rounded-circle d-flex align-items-center justify-content-center overflow-hidden"
                style={{
                  width: "92px",
                  height: "92px",
                  flexShrink: 0,
                  backgroundColor: "#2d0919",
                  cursor: uploadingImage ? "wait" : "pointer",
                }}
              >
                {profileImage && (
                  <img
                    src={profileImage}
                    alt="Profile"
                    className="w-100 h-100 object-fit-cover"
                  />
                )}

                {!profileImage && !isAvatarHovered && !uploadingImage && (
                  <svg
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    fill="#ffffff"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M9 3L7.17 5H4C2.9 5 2 5.9 2 7V19C2 20.1 2.9 21 4 21H20C21.1 21 22 20.1 22 19V7C22 5.9 21.1 5 20 5H16.83L15 3H9ZM12 18C9.24 18 7 15.76 7 13C7 10.24 9.24 8 12 8C14.76 8 17 10.24 17 13C17 15.76 14.76 18 12 18ZM12 10C10.34 10 9 11.34 9 13C9 14.66 10.34 16 12 16C13.66 16 15 14.66 15 13C15 11.34 13.66 10 12 10Z" />
                  </svg>
                )}

                {(isAvatarHovered || uploadingImage) && (
                  <div
                    className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center text-center px-2"
                    style={{
                      backgroundColor: profileImage
                        ? "rgba(45, 9, 25, 0.72)"
                        : "#2d0919",
                      color: "#ffffff",
                      fontSize: "12px",
                      fontWeight: 500,
                    }}
                  >
                    {uploadingImage ? "Uploading..." : "Change photo"}
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  hidden
                  onChange={handleImageUpload}
                />
              </div>

              <div>
                <h4
                  className="mb-0"
                  style={{ fontStyle: "italic", fontWeight: 600 }}
                >
                  {fullName.trim() || "Your Name"}
                </h4>
                <small className="text-muted d-block">
                  {title.trim() || "Your Job Title"}
                </small>
                {profileImage && (
                  <button
                    type="button"
                    className="btn btn-sm btn-link text-danger p-0 mt-1"
                    style={{ fontSize: "12px" }}
                    onClick={handleRemoveImage}
                  >
                    Remove photo
                  </button>
                )}
              </div>
            </div>

            {/* Upload CV */}
            <div className="cv-card mb-4">
              <div className="cv-card-header">
                <div className="cv-card-title">
                  <i className="bi bi-file-earmark-text"></i>
                  <span>Upload CV (Optional)</span>
                </div>
                <span className="cv-badge">✨ AI Autofill Enabled</span>
              </div>

              <p className="cv-card-desc">
                Upload your CV (PDF, DOCX, TXT) to help AI suggest and autofill
                fields based on your experience.
              </p>

              <div
                className={`cv-dropzone ${dragging ? "dragging" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleCvDrop}
              >
                <i className="bi bi-file-earmark-text cv-dropzone-icon"></i>
                <p className="cv-dropzone-text">
                  Drag &amp; drop your CV here, or click to upload
                </p>
                <button
                  type="button"
                  className="cv-choose-btn"
                  onClick={() => cvInputRef.current?.click()}
                  disabled={parsing}
                >
                  {parsing ? "Analyzing..." : "Choose File (PDF, DOCX, TXT)"}
                </button>
                <input
                  ref={cvInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt"
                  hidden
                  onChange={handleCvInputChange}
                />
              </div>

              {cvMessage && (
                <p className={`cv-message ${cvMessageType}`}>{cvMessage}</p>
              )}

              <p className="cv-card-note">
                Your CV will be analyzed to assist you across fields with ✨ AI
                Assist.
              </p>
            </div>

            {/* Full Name */}
            <div className="mb-3">
              <label className="form-label">Full name</label>
              <input
                type="text"
                spellCheck={true}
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
              <div className="d-flex justify-content-between align-items-center mb-1">
                <label className="form-label mb-0">Title</label>
              </div>
              <input
                type="text"
                spellCheck={true}
                className={`form-control ${errors.title ? "is-invalid" : ""}`}
                placeholder="e.g. Full-Stack Software Engineer"
                {...register("title")}
              />
              {errors.title && (
                <div className="invalid-feedback">{errors.title.message}</div>
              )}
            </div>

            {/* About */}
            <div className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <label className="form-label mb-0">About you</label>
                <AIFilledButton
                  fieldKey="about"
                  loadingField={loadingField}
                  disabled={!canUseAi}
                  canUndo={"about" in aiHistory}
                  onSuggest={() =>
                    runAiAssist({
                      fieldKey: "about",
                      fieldType: "about",
                      currentValue: about,
                      onApply: (val) =>
                        setValue("about", val, {
                          shouldValidate: true,
                          shouldDirty: true,
                        }),
                    })
                  }
                  onUndo={() =>
                    undoAiAssist("about", (oldVal) =>
                      setValue("about", oldVal, {
                        shouldValidate: true,
                        shouldDirty: true,
                      })
                    )
                  }
                />
              </div>
              <textarea
                spellCheck={true}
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
              <div className="d-flex justify-content-between align-items-center mb-1">
                <label className="form-label mb-0">
                  Skills, separated by commas
                </label>
                <AIFilledButton
                  fieldKey="skills"
                  loadingField={loadingField}
                  disabled={!canUseAi}
                  canUndo={"skills" in aiHistory}
                  onSuggest={() =>
                    runAiAssist({
                      fieldKey: "skills",
                      fieldType: "skills",
                      currentValue: skills,
                      onApply: (val) =>
                        setValue("skills", val, {
                          shouldValidate: true,
                          shouldDirty: true,
                        }),
                    })
                  }
                  onUndo={() =>
                    undoAiAssist("skills", (oldVal) =>
                      setValue("skills", oldVal, {
                        shouldValidate: true,
                        shouldDirty: true,
                      })
                    )
                  }
                />
              </div>
              <input
                type="text"
                spellCheck={true}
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
                  onClick={() =>
                    appendProject({
                      title: "",
                      description: "",
                      technologies: [],
                      githubUrl: "",
                      liveUrl: "",
                    })
                  }
                >
                  + New project
                </button>
              </div>

              {projectFields.map((fieldItem, index) => {
                const currentProject = projects[index] || {};
                return (
                  <div className="form-card mt-3" key={fieldItem.id}>
                    <div className="d-flex gap-2 align-items-start">
                      <div className="flex-grow-1">
                        <input
                          type="text"
                          spellCheck={true}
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

                    <div className="d-flex justify-content-end mt-2 mb-1">
                      <AIFilledButton
                        fieldKey={`project-desc-${index}`}
                        loadingField={loadingField}
                        disabled={!canUseAi}
                        canUndo={`project-desc-${index}` in aiHistory}
                        onSuggest={() =>
                          runAiAssist({
                            fieldKey: `project-desc-${index}`,
                            fieldType: "project_description",
                            currentValue: currentProject.description || "",
                            extraContext: {
                              projectTitle: currentProject.title || "",
                              technologies: currentProject.technologies || [],
                            },
                            onApply: (val) =>
                              setValue(`projects.${index}.description`, val, {
                                shouldValidate: true,
                                shouldDirty: true,
                              }),
                          })
                        }
                        onUndo={() =>
                          undoAiAssist(`project-desc-${index}`, (oldVal) =>
                            setValue(`projects.${index}.description`, oldVal, {
                              shouldValidate: true,
                              shouldDirty: true,
                            })
                          )
                        }
                      />
                    </div>

                    <textarea
                      spellCheck={true}
                      className={`form-control mt-2 ${
                        errors.projects?.[index]?.description
                          ? "is-invalid"
                          : ""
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
                      value={(currentProject.technologies || []).join(", ")}
                      onChange={(e) => {
                        const technologies = e.target.value
                          .split(",")
                          .map((item) => item.trim())
                          .filter(Boolean);

                        setValue(`projects.${index}.technologies`, technologies, {
                          shouldValidate: true,
                          shouldDirty: true,
                        });
                      }}
                    />
                    {errors.projects?.[index]?.technologies && (
                      <div className="text-danger small mt-1">
                        {errors.projects[index].technologies.message}
                      </div>
                    )}
                  </div>
                );
              })}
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
                onClick={() =>
                  appendExperience({
                    company: "",
                    position: "",
                    description: "",
                    startDate: "",
                    endDate: "",
                  })
                }
              >
                + Add Experience
              </button>

              {experienceFields.map((fieldItem, index) => {
                const currentExp = experience[index] || {};
                return (
                  <div className="form-card mt-3" key={fieldItem.id}>
                    <div className="d-flex gap-2 align-items-start">
                      <div className="flex-grow-1">
                        <input
                          type="text"
                          spellCheck={true}
                          className={`form-control ${
                            errors.experience?.[index]?.company
                              ? "is-invalid"
                              : ""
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
                      spellCheck={true}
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

                    <div className="d-flex justify-content-end mt-2 mb-1">
                      <AIFilledButton
                        fieldKey={`exp-desc-${index}`}
                        loadingField={loadingField}
                        disabled={!canUseAi}
                        canUndo={`exp-desc-${index}` in aiHistory}
                        onSuggest={() =>
                          runAiAssist({
                            fieldKey: `exp-desc-${index}`,
                            fieldType: "experience_description",
                            currentValue: currentExp.description || "",
                            extraContext: {
                              company: currentExp.company || "",
                              position: currentExp.position || "",
                            },
                            onApply: (val) =>
                              setValue(`experience.${index}.description`, val, {
                                shouldValidate: true,
                                shouldDirty: true,
                              }),
                          })
                        }
                        onUndo={() =>
                          undoAiAssist(`exp-desc-${index}`, (oldVal) =>
                            setValue(`experience.${index}.description`, oldVal, {
                              shouldValidate: true,
                              shouldDirty: true,
                            })
                          )
                        }
                      />
                    </div>

                    <textarea
                      spellCheck={true}
                      className="form-control"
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
                );
              })}
            </div>

            {/* Education Section */}
            <div className="form-section-group">
              <h3 className="mb-3">Education</h3>

              <div className="form-card">
                <input
                  type="text"
                  spellCheck={true}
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
                  spellCheck={true}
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
                  spellCheck={true}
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
                  type="url"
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
                  type="url"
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
                  type="url"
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
              className={`btn mt-3 w-100 ${style.submitBtn || "btn-primary"}`}
              onClick={handleSubmit(handleSave)}
              disabled={saving || uploadingImage}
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
            <PortfolioPreview
              data={{
                fullName,
                title,
                about,
                profileImage,
                githubUsername,
                skills,
                projects,
                experience,
                education,
                socialLinks,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreatePortfolio;
