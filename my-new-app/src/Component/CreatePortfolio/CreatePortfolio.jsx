import { useState } from "react";
import "./CreatePortfolio.module.css";
import { createPortfolio } from "../../services/portfolioService";
import GitHubIntegration from "../../components/GitHubIntegration/GitHubIntegration";
import { z } from "zod";

function CreatePortfolio() {
  const [userData, setUserData] = useState({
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
  });

  const portfolioSchema = z.object({
    fullName: z.string().trim().min(1, "Full name is required"),
    title: z.string().trim().min(1, "Job title is required"),
  });

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [saveMessageType, setSaveMessageType] = useState("");

  // Handle normal input fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setUserData((prev) => ({
      ...prev,
      [name]: value,
    }));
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

          {/* Portfolio Form */}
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
                name="fullName"
                value={userData.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
              />
              {errors.fullName && (
                <div className="invalid-feedback">
                  {errors.fullName}
                </div>
              )}
            </div>

            {/* Title */}
            <div className="mb-3">
              <label className="form-label">Title</label>
              <input
                type="text"
                className={`form-control ${errors.title ? "is-invalid" : ""}`}
                name="title"
                value={userData.title}
                onChange={handleChange}
                placeholder="e.g. Full-Stack Software Engineer"
              />
              {errors.fullName && (
                <div className="invalid-feedback">
                  {errors.title}
                </div>
              )}
            </div>

            {/* About You */}
            <div className="mb-3">
              <label className="form-label">About you</label>
              <textarea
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
              <label className="form-label">
                Skills, separated by commas
              </label>
              <input
                type="text"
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
                <span className="section-count">
                  {userData.projects.length}
                </span>
              </div>

              <div className="d-flex gap-2 mb-3">
                <GitHubIntegration
                username={userData.githubUsername}
                onAddProjects={(projects) => {
                  setUserData((prev) => ({
                    ...prev,
                    projects: [...prev.projects, ...projects],
                  }));
                }}>

                </GitHubIntegration>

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
                      className="form-control"
                      placeholder="Project title"
                      value={project.title}
                      onChange={(e) =>
                        updateItem(
                          "projects",
                          index,
                          "title",
                          e.target.value
                        )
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

                  <textarea
                    className="form-control mt-2"
                    placeholder="What this project does and the problem it solves."
                    rows="3"
                    value={project.description}
                    onChange={(e) =>
                      updateItem(
                        "projects",
                        index,
                        "description",
                        e.target.value
                      )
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
                      className="form-control"
                      placeholder="Company name"
                      value={item.company}
                      onChange={(e) =>
                        updateItem(
                          "experience",
                          index,
                          "company",
                          e.target.value
                        )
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
                    className="form-control mt-2"
                    placeholder="Job position"
                    value={item.position}
                    onChange={(e) =>
                      updateItem(
                        "experience",
                        index,
                        "position",
                        e.target.value
                      )
                    }
                  />

                  <textarea
                    className="form-control mt-2"
                    placeholder="Describe your responsibilities..."
                    rows="3"
                    value={item.description}
                    onChange={(e) =>
                      updateItem(
                        "experience",
                        index,
                        "description",
                        e.target.value
                      )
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
                  className="form-control"
                  name="institution"
                  placeholder="Institution / University"
                  value={userData.education.institution}
                  onChange={(e) =>
                    handleNestedChange("education", e)
                  }
                />

                <input
                  type="text"
                  className="form-control mt-2"
                  name="degree"
                  placeholder="Degree (e.g. Bachelor's degree)"
                  value={userData.education.degree}
                  onChange={(e) =>
                    handleNestedChange("education", e)
                  }
                />

                <input
                  type="text"
                  className="form-control mt-2"
                  name="field"
                  placeholder="Field of study (e.g. Computer Science)"
                  value={userData.education.field}
                  onChange={(e) =>
                    handleNestedChange("education", e)
                  }
                />

                <div className="row mt-2">
                  <div className="col-6">
                    <label className="form-label">Start Date</label>
                    <input
                      type="date"
                      className="form-control"
                      name="startDate"
                      value={userData.education.startDate}
                      onChange={(e) =>
                        handleNestedChange("education", e)
                      }
                    />
                  </div>

                  <div className="col-6">
                    <label className="form-label">End Date</label>
                    <input
                      type="date"
                      className="form-control"
                      name="endDate"
                      value={userData.education.endDate}
                      onChange={(e) =>
                        handleNestedChange("education", e)
                      }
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
                  onChange={(e) =>
                    handleNestedChange("socialLinks", e)
                  }
                />

                <input
                  type="url"
                  className="form-control mt-2"
                  name="linkedin"
                  placeholder="LinkedIn profile URL"
                  value={userData.socialLinks.linkedin}
                  onChange={(e) =>
                    handleNestedChange("socialLinks", e)
                  }
                />

                <input
                  type="url"
                  className="form-control mt-2"
                  name="website"
                  placeholder="Personal website URL"
                  value={userData.socialLinks.website}
                  onChange={(e) =>
                    handleNestedChange("socialLinks", e)
                  }
                />

              </div>
            </div>

            {/* Save Button */}
            <button
              type="button"
              className="btn btn-primary w-100 mt-4"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Portfolio"}
            </button>

            {/* Save Message */}
            {saveMessage && (
              <p
                className={`mt-3 text-center ${
                  saveMessageType === "success"
                    ? "text-success"
                    : "text-danger"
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