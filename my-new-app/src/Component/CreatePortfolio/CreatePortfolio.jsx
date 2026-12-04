import { useRef, useState } from "react";
import "./CreatePortfolio.css";
import { createPortfolio } from "../Services/portfolioService";
import { generateFieldSuggestion } from "../Services/aiAssistService";
import GitHubIntegration from "../GitHubIntegration/GitHubIntegration";
import AIFilledButton from "../AIFilledButton/AIFilledButton";
import { z } from "zod";
import PortfolioPreview from "../PortfolioPreview/PortfolioPreview";

function CreatePortfolio() {
  const [userData, setUserData] = useState({
    fullName: "",
    title: "",
    profileImage: "",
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
  });

  const portfolioSchema = z.object({
    fullName: z.string().trim().min(1, "Full name is required"),
    title: z.string().trim().min(1, "Job title is required"),
  });

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [saveMessageType, setSaveMessageType] = useState("");

  // States for AI Assist + Undo
  const [loadingField, setLoadingField] = useState("");
  const [aiHistory, setAiHistory] = useState({});

  // States for Profile Image Upload & Hover
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isAvatarHovered, setIsAvatarHovered] = useState(false);
  const fileInputRef = useRef(null);

  // الشرط: الـ AI ميتفعلش غير لما الاسم والـ Job Title يكونوا مكتوبين
  const canUseAi = Boolean(
    userData.fullName.trim() && userData.title.trim()
  );

  // Handle normal input fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setUserData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle profile image upload to backend (/api/uploads/image)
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

      const response = await fetch("http://localhost:5000/api/uploads/image", {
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

      setUserData((prev) => ({
        ...prev,
        profileImage: result.data.url,
      }));
    } catch (error) {
      console.error("Image upload error:", error);
      setSaveMessage(error.message || "Image upload failed.");
      setSaveMessageType("error");
    } finally {
      setUploadingImage(false);
    }
  };

  // Remove profile image
  const handleRemoveImage = () => {
    setUserData((prev) => ({
      ...prev,
      profileImage: "",
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Handle nested objects (Education and Social Links)
  const handleNestedChange = (section, e) => {
    const { name, value } = e.target;

    setUserData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [name]: value,
      },
    }));
  };

  // Add an item to any array section
  const addItem = (section, newItem) => {
    setUserData((prev) => ({
      ...prev,
      [section]: [...prev[section], newItem],
    }));
  };

  // Update an item inside an array section
  const updateItem = (section, index, field, value) => {
    setUserData((prev) => ({
      ...prev,
      [section]: prev[section].map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  // Remove an item from any array section
  const removeItem = (section, index) => {
    setUserData((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index),
    }));
  };

  // Run AI Assist for a specific field and store old value for Undo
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
          fullName: userData.fullName,
          title: userData.title,
          skills: userData.skills,
          education: userData.education,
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

  // Undo last AI suggestion for a specific field
  const undoAiAssist = (fieldKey, onRestore) => {
    if (!(fieldKey in aiHistory)) return;

    onRestore(aiHistory[fieldKey]);

    setAiHistory((prev) => {
      const next = { ...prev };
      delete next[fieldKey];
      return next;
    });
  };

  // Save Portfolio
  const handleSave = async () => {
    setSaveMessage("");
    setSaveMessageType("");
    setErrors({});

    const validation = portfolioSchema.safeParse({
      fullName: userData.fullName,
      title: userData.title,
    });

    if (!validation.success) {
      const fieldErrors = {};

      validation.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });

      setErrors(fieldErrors);
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setSaveMessage("Please login first.");
      setSaveMessageType("error");
      return;
    }

    // Validate projects
    const hasIncompleteProject = userData.projects.some(
      (project) =>
        (project.title.trim() || project.description.trim()) &&
        (!project.title.trim() || !project.description.trim())
    );

    if (hasIncompleteProject) {
      setSaveMessage("Each project needs both a title and a description.");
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
      setSaveMessage("Each experience needs both a company and a position.");
      setSaveMessageType("error");
      return;
    }

    // Validate education
    const hasEducationInfo = Object.values(userData.education).some((value) =>
      value.trim()
    );

    if (
      hasEducationInfo &&
      (!userData.education.institution.trim() ||
        !userData.education.degree.trim())
    ) {
      setSaveMessage("Please enter both your institution and degree.");
      setSaveMessageType("error");
      return;
    }

    // Prepare data for the API
    const portfolioData = {
      fullName: userData.fullName.trim(),
      title: userData.title.trim(),
      ...(userData.profileImage ? { profileImage: userData.profileImage } : {}),
      about: userData.about.trim(),

      skills: userData.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),

      projects: userData.projects
        .filter((project) => project.title.trim() && project.description.trim())
        .map((project) => ({
          ...project,
          title: project.title.trim(),
          description: project.description.trim(),
        })),

      experience: userData.experience
        .filter((item) => item.company.trim() && item.position.trim())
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
          {/* Portfolio Form */}
          <div className="col-lg-5 form-section">
            <div className="form-header mb-4">
              <h1>Create portfolio</h1>
              <p>
                Enter your Name &amp; Title first, then use ✨ AI Assist in any
                field. Every AI edit can be undone.
              </p>
            </div>

            {/* Profile Picture Header (تفاعل بالـ Hover فقط) */}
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
                {/* الصورة المرفوعة لو موجودة */}
                {userData.profileImage && (
                  <img
                    src={userData.profileImage}
                    alt="Profile"
                    className="w-100 h-100 object-fit-cover"
                  />
                )}

                {/* الكاميرا البيضاء تظهر فقط لو مفيش صورة والماوس مش واقف عليها */}
                {!userData.profileImage &&
                  !isAvatarHovered &&
                  !uploadingImage && (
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

                {/* نص Change photo يظهر فقط عند الوقوف على الدايرة أو أثناء الرفع */}
                {(isAvatarHovered || uploadingImage) && (
                  <div
                    className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center text-center px-2"
                    style={{
                      backgroundColor: userData.profileImage
                        ? "rgba(45, 9, 25, 0.72)"
                        : "#2d0919",
                      color: "#ffffff",
                      fontSize: "12px",
                      fontWeight: 500,
                      transition: "background-color 0.2s ease",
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

              {/* الاسم والتخصص جنب الصورة */}
              <div>
                <h4
                  className="mb-0"
                  style={{ fontStyle: "italic", fontWeight: 600 }}
                >
                  {userData.fullName.trim() || "Your Name"}
                </h4>
                <small className="text-muted d-block">
                  {userData.title.trim() || "Your Job Title"}
                </small>
                {userData.profileImage && (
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

            {/* Full Name */}
            <div className="mb-3">
              <label className="form-label">Full name</label>
              <input
                type="text"
                spellCheck={true}
                className={`form-control ${errors.fullName ? "is-invalid" : ""}`}
                name="fullName"
                value={userData.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
              />
              {errors.fullName && (
                <div className="invalid-feedback">{errors.fullName}</div>
              )}
            </div>

            
            <div className="mb-3">
                <label className="form-label mb-0">Title</label>
                
              
              <input
                type="text"
                spellCheck={true}
                className={`form-control ${errors.title ? "is-invalid" : ""}`}
                name="title"
                value={userData.title}
                onChange={handleChange}
                placeholder="e.g. Full-Stack Software Engineer"
              />
              {errors.title && (
                <div className="invalid-feedback">{errors.title}</div>
              )}
            </div>

          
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
                      currentValue: userData.about,
                      onApply: (val) =>
                        setUserData((prev) => ({ ...prev, about: val })),
                    })
                  }
                  onUndo={() =>
                    undoAiAssist("about", (oldVal) =>
                      setUserData((prev) => ({ ...prev, about: oldVal }))
                    )
                  }
                />
              </div>
              <textarea
                spellCheck={true}
                className="form-control"
                name="about"
                value={userData.about}
                onChange={handleChange}
                placeholder="Tell us about yourself..."
                rows="4"
              />
            </div>

            {/* GitHub Username */}
            <div className="mb-3">
              <label className="form-label">GitHub Username</label>
              <input
                type="text"
                className="form-control"
                name="githubUsername"
                value={userData.githubUsername}
                onChange={handleChange}
                placeholder="Enter your GitHub username to import your projects."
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
                      currentValue: userData.skills,
                      onApply: (val) =>
                        setUserData((prev) => ({ ...prev, skills: val })),
                    })
                  }
                  onUndo={() =>
                    undoAiAssist("skills", (oldVal) =>
                      setUserData((prev) => ({ ...prev, skills: oldVal }))
                    )
                  }
                />
              </div>
              <input
                type="text"
                spellCheck={true}
                className="form-control"
                name="skills"
                value={userData.skills}
                onChange={handleChange}
                placeholder="React, TypeScript, Python, Git"
              />
            </div>

            {/* Projects Section */}
            <div className="form-section-group">
              <div className="d-flex align-items-center gap-2 mb-3">
                <h3 className="mb-0">Projects</h3>
                <span className="section-count">{userData.projects.length}</span>
              </div>

              <div className="d-flex gap-2 mb-3">
                <GitHubIntegration
                  username={userData.githubUsername}
                  onAddProjects={(projects) => {
                    setUserData((prev) => ({
                      ...prev,
                      projects: [...prev.projects, ...projects],
                    }));
                  }}
                />

                <button
                  type="button"
                  className="btn section-btn"
                  onClick={() =>
                    addItem("projects", {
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

              {/* Project Cards */}
              {userData.projects.map((project, index) => (
                <div className="form-card mt-3" key={index}>
                  <div className="d-flex gap-2">
                    <input
                      type="text"
                      spellCheck={true}
                      className="form-control"
                      placeholder="Project title"
                      value={project.title}
                      onChange={(e) =>
                        updateItem("projects", index, "title", e.target.value)
                      }
                    />

                    <button
                      type="button"
                      className="btn remove-btn"
                      onClick={() => removeItem("projects", index)}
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
                          currentValue: project.description,
                          extraContext: {
                            projectTitle: project.title,
                            technologies: project.technologies,
                          },
                          onApply: (val) =>
                            updateItem("projects", index, "description", val),
                        })
                      }
                      onUndo={() =>
                        undoAiAssist(`project-desc-${index}`, (oldVal) =>
                          updateItem("projects", index, "description", oldVal)
                        )
                      }
                    />
                  </div>

                  <textarea
                    spellCheck={true}
                    className="form-control"
                    placeholder="What this project does and the problem it solves."
                    rows="3"
                    value={project.description}
                    onChange={(e) =>
                      updateItem("projects", index, "description", e.target.value)
                    }
                  />

                  <input
                    type="text"
                    className="form-control mt-2"
                    placeholder="React, Node.js, MongoDB"
                    value={project.technologies.join(", ")}
                    onChange={(e) =>
                      updateItem(
                        "projects",
                        index,
                        "technologies",
                        e.target.value
                          .split(",")
                          .map((item) => item.trim())
                          .filter(Boolean)
                      )
                    }
                  />
                </div>
              ))}
            </div>

            {/* Experience Section */}
            <div className="form-section-group">
              <div className="d-flex align-items-center gap-2 mb-3">
                <h3 className="mb-0">Experience</h3>
                <span className="section-count">
                  {userData.experience.length}
                </span>
              </div>

              <button
                type="button"
                className="btn section-btn mb-3"
                onClick={() =>
                  addItem("experience", {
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

              {userData.experience.map((item, index) => (
                <div className="form-card mt-3" key={index}>
                  <div className="d-flex gap-2">
                    <input
                      type="text"
                      spellCheck={true}
                      className="form-control"
                      placeholder="Company name"
                      value={item.company}
                      onChange={(e) =>
                        updateItem("experience", index, "company", e.target.value)
                      }
                    />

                    <button
                      type="button"
                      className="btn remove-btn"
                      onClick={() => removeItem("experience", index)}
                    >
                      ×
                    </button>
                  </div>

                  <input
                    type="text"
                    spellCheck={true}
                    className="form-control mt-2"
                    placeholder="Job position"
                    value={item.position}
                    onChange={(e) =>
                      updateItem("experience", index, "position", e.target.value)
                    }
                  />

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
                          currentValue: item.description,
                          extraContext: {
                            company: item.company,
                            position: item.position,
                          },
                          onApply: (val) =>
                            updateItem("experience", index, "description", val),
                        })
                      }
                      onUndo={() =>
                        undoAiAssist(`exp-desc-${index}`, (oldVal) =>
                          updateItem("experience", index, "description", oldVal)
                        )
                      }
                    />
                  </div>

                  <textarea
                    spellCheck={true}
                    className="form-control"
                    placeholder="Describe your responsibilities..."
                    rows="3"
                    value={item.description}
                    onChange={(e) =>
                      updateItem("experience", index, "description", e.target.value)
                    }
                  />

                  <div className="row mt-2">
                    <div className="col-6">
                      <label className="form-label">Start Date</label>
                      <input
                        type="date"
                        className="form-control"
                        value={item.startDate}
                        onChange={(e) =>
                          updateItem(
                            "experience",
                            index,
                            "startDate",
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <div className="col-6">
                      <label className="form-label">End Date</label>
                      <input
                        type="date"
                        className="form-control"
                        value={item.endDate}
                        onChange={(e) =>
                          updateItem(
                            "experience",
                            index,
                            "endDate",
                            e.target.value
                          )
                        }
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
                  spellCheck={true}
                  className="form-control"
                  name="institution"
                  placeholder="Institution / University"
                  value={userData.education.institution}
                  onChange={(e) => handleNestedChange("education", e)}
                />

                <input
                  type="text"
                  spellCheck={true}
                  className="form-control mt-2"
                  name="degree"
                  placeholder="Degree (e.g. Bachelor's degree)"
                  value={userData.education.degree}
                  onChange={(e) => handleNestedChange("education", e)}
                />

                <input
                  type="text"
                  spellCheck={true}
                  className="form-control mt-2"
                  name="field"
                  placeholder="Field of study (e.g. Computer Science)"
                  value={userData.education.field}
                  onChange={(e) => handleNestedChange("education", e)}
                />

                <div className="row mt-2">
                  <div className="col-6">
                    <label className="form-label">Start Date</label>
                    <input
                      type="date"
                      className="form-control"
                      name="startDate"
                      value={userData.education.startDate}
                      onChange={(e) => handleNestedChange("education", e)}
                    />
                  </div>

                  <div className="col-6">
                    <label className="form-label">End Date</label>
                    <input
                      type="date"
                      className="form-control"
                      name="endDate"
                      value={userData.education.endDate}
                      onChange={(e) => handleNestedChange("education", e)}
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
                  className="form-control"
                  name="github"
                  placeholder="GitHub profile URL"
                  value={userData.socialLinks.github}
                  onChange={(e) => handleNestedChange("socialLinks", e)}
                />

                <input
                  type="url"
                  className="form-control mt-2"
                  name="linkedin"
                  placeholder="LinkedIn profile URL"
                  value={userData.socialLinks.linkedin}
                  onChange={(e) => handleNestedChange("socialLinks", e)}
                />

                <input
                  type="url"
                  className="form-control mt-2"
                  name="website"
                  placeholder="Personal website URL"
                  value={userData.socialLinks.website}
                  onChange={(e) => handleNestedChange("socialLinks", e)}
                />
              </div>
            </div>

            {/* Save Button */}
            <button
              type="button"
              className="btn btn-primary w-100 mt-4"
              onClick={handleSave}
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

          
          <aside className="col-12 col-lg-7 preview-section">
            <div style={{ position: "sticky", top: "24px" }}>
              <PortfolioPreview data={userData} />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default CreatePortfolio;