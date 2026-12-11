import { GoogleGenAI } from "@google/genai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-4-hydrogen"];

// Pause execution between retry attempts
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Remove markdown code fences before parsing JSON
const cleanJsonText = (rawText = "") => {
  return rawText
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
};

// Call Gemini across fallback models with temporary retry
export async function callGeminiWithFallback(prompt) {
  if (!API_KEY) {
    throw new Error("Missing VITE_GEMINI_API_KEY in .env");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  let lastError = null;

  for (const model of MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
        });

        const text = response?.text?.trim() || "";
        if (text) {
          return text;
        }
      } catch (err) {
        lastError = err;
        const msg = String(err?.message || "");
        const isTemporary =
          msg.includes("503") ||
          msg.includes("UNAVAILABLE") ||
          msg.includes("high demand") ||
          msg.includes("429");

        if (isTemporary && attempt === 1) {
          await sleep(900);
          continue;
        }
        break;
      }
    }
  }

  throw new Error(
    lastError?.message || "AI service is temporarily busy. Please try again."
  );
}

// Extract raw text from uploaded CV files (TXT, PDF, DOCX) in the browser
export async function extractCvTextFromFile(file) {
  if (!file) {
    throw new Error("Please select a CV file first.");
  }

  const fileName = (file.name || "").toLowerCase();
  const mimeType = (file.type || "").toLowerCase();

  // Read plain text files directly
  if (fileName.endsWith(".txt") || mimeType.startsWith("text/")) {
    return (await file.text()).trim();
  }

  // Parse PDF pages using pdfjs-dist
  if (fileName.endsWith(".pdf") || mimeType === "application/pdf") {
    try {
      const pdfjsLib = await import("pdfjs-dist");
      if (pdfjsLib.GlobalWorkerOptions && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/build/pdf.worker.min.mjs",
          import.meta.url
        ).toString();
      }

      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;

      let fullText = "";
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item) => ("str" in item ? item.str : ""))
          .join(" ");
        fullText += `${pageText}\n`;
      }

      return fullText.trim();
    } catch {
      throw new Error(
        "Could not read PDF file. Please install 'pdfjs-dist' or upload a DOCX/TXT file."
      );
    }
  }

  // Extract raw text from Word documents using mammoth
  if (
    fileName.endsWith(".docx") ||
    fileName.endsWith(".doc") ||
    mimeType.includes("wordprocessingml") ||
    mimeType === "application/msword"
  ) {
    try {
      const mammoth = await import("mammoth");
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      return (result?.value || "").trim();
    } catch {
      throw new Error(
        "Could not read DOCX file. Please install 'mammoth' or upload a PDF/TXT file."
      );
    }
  }

  throw new Error("Unsupported file format. Please upload PDF, DOCX, or TXT.");
}

// Extract structured CV data and drafts to store in state for later AI Assist use
export async function extractCvInsights(cvText) {
  if (!cvText || !cvText.trim()) {
    throw new Error("CV text is empty.");
  }

  const prompt = `
You are an expert resume/CV analyzer for a developer portfolio builder.
Analyze the following CV text and extract structured data and ready-to-use drafts ONLY from what exists in the CV (do not invent facts).

CV Text:
"""
${cvText.trim()}
"""

Return ONLY valid JSON (no markdown, no explanation) with this exact structure:
{
  "fullName": "",
  "title": "",
  "aboutDraft": "",
  "skillsList": [],
  "projects": [
    {
      "title": "",
      "descriptionDraft": "",
      "technologies": [],
      "githubUrl": "",
      "liveUrl": ""
    }
  ],
  "experience": [
    {
      "company": "",
      "position": "",
      "descriptionDraft": "",
      "startDate": "",
      "endDate": ""
    }
  ],
  "education": {
    "institution": "",
    "degree": "",
    "field": "",
    "startDate": "",
    "endDate": ""
  },
  "socialLinks": {
    "github": "",
    "linkedin": "",
    "website": ""
  }
}
`;

  const rawResult = await callGeminiWithFallback(prompt);
  const parsed = JSON.parse(cleanJsonText(rawResult));

  return {
    fullName: parsed.fullName || "",
    title: parsed.title || "",
    aboutDraft: parsed.aboutDraft || "",
    skillsList: Array.isArray(parsed.skillsList) ? parsed.skillsList : [],
    projects: Array.isArray(parsed.projects) ? parsed.projects : [],
    experience: Array.isArray(parsed.experience) ? parsed.experience : [],
    education: parsed.education || {},
    socialLinks: parsed.socialLinks || {},
  };
}

// Generate field content using form context plus stored CV data when available
export async function generateFieldSuggestion({
  fieldType,
  currentValue,
  contextData = {},
}) {
  const { cvData, ...restContext } = contextData;

  const prompt = `
You are an expert software portfolio copywriter.
Generate ready-to-use content for the portfolio field: "${fieldType}".
Current value: "${currentValue || "empty"}".
Context: ${JSON.stringify(restContext)}.
Stored CV data (use when available and relevant without inventing false facts): ${JSON.stringify(cvData || null)}.

Strict rules:
- Return ONLY the final text. No explanations, no intro, no quotes, no markdown code blocks.
- Match the language of the user's input/CV/context (Arabic if Arabic, English if English).
- For "skills", return a clean comma-separated list of relevant skills (e.g. React, JavaScript, Git, Tailwind CSS).
- For "title", return 1 strong, concise job title.
- For "about", return a clear, engaging 2-3 sentence developer bio.
- For "project_description", explain what the project does, key tech/value, and problem solved in 2-3 crisp sentences.
- For "experience_description", write 2-3 action-oriented bullet points or sentences summarizing responsibilities and impact.
`;

  return callGeminiWithFallback(prompt);
}