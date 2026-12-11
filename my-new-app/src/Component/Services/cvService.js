// import { extractCvTextFromFile, extractCvInsights } from "./aiAssistService";

// const API_URL = "http://localhost:5000/api";
// const USE_MOCK = true;

// export const parseCv = async (file, token) => {
//   if (USE_MOCK) {
//     await new Promise((r) => setTimeout(r, 1200));
//     return {
//       fullName: "Test User",
//       title: "Frontend Developer",
//       about: "Frontend developer who loves building clean interfaces.",
//       skills: "React, JavaScript, Git",
//     };
//   }

//   const formData = new FormData();
//   formData.append("cv", file);

//   const response = await fetch(`${API_URL}/cv/parse`, {
//     method: "POST",
//     headers: { Authorization: `Bearer ${token}` },
//     body: formData,
//   });

//   const result = await response.json();

//   if (!response.ok) {
//     throw new Error(result.message || "Failed to analyze CV");
//   }

//   return result.data;
// };


// Parse uploaded CV files on the frontend using Gemini via aiAssistService
import { extractCvTextFromFile, extractCvInsights } from "./aiAssistService";

export const parseCv = async (file) => {
  const rawText = await extractCvTextFromFile(file);
  if (!rawText) {
    throw new Error("Could not extract readable text from the CV file.");
  }

  const insights = await extractCvInsights(rawText);

  return {
    fullName: insights.fullName || "",
    title: insights.title || "",
    about: insights.aboutDraft || "",
    skills: Array.isArray(insights.skillsList) ? insights.skillsList : [],
    projects: Array.isArray(insights.projects)
      ? insights.projects.map((project) => ({
          title: project.title || "",
          description: project.descriptionDraft || "",
          technologies: Array.isArray(project.technologies)
            ? project.technologies
            : [],
          githubUrl: project.githubUrl || "",
          liveUrl: project.liveUrl || "",
        }))
      : [],
    experience: Array.isArray(insights.experience)
      ? insights.experience.map((exp) => ({
          company: exp.company || "",
          position: exp.position || "",
          description: exp.descriptionDraft || "",
          startDate: exp.startDate || "",
          endDate: exp.endDate || "",
        }))
      : [],
    education: insights.education || {},
    socialLinks: insights.socialLinks || {},
  };
};