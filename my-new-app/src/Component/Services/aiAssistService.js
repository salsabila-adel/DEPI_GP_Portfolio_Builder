import { GoogleGenAI } from "@google/genai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-4-hydrogen"];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function generateFieldSuggestion({
  fieldType,
  currentValue,
  contextData,
}) {
  if (!API_KEY) {
    throw new Error("Missing VITE_GEMINI_API_KEY in .env");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });

  const prompt = `
You are an expert software portfolio copywriter.
Generate ready-to-use content for the portfolio field: "${fieldType}".
Current value: "${currentValue || "empty"}".
Context: ${JSON.stringify(contextData)}.

Strict rules:
- Return ONLY the final text. No explanations, no intro, no quotes, no markdown code blocks.
- Match the language of the user's input/context (Arabic if Arabic, English if English).
- For "skills", return a clean comma-separated list of relevant skills (e.g. React, JavaScript, Git, Tailwind CSS).
- For "title", return 1 strong, concise job title.
- For "about", return a clear, engaging 2-3 sentence developer bio.
- For "project_description", explain what the project does, key tech/value, and problem solved in 2-3 crisp sentences.
- For "experience_description", write 2-3 action-oriented bullet points or sentences summarizing responsibilities and impact.
`;

  let lastError = null;

  for (const model of MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
        });

        const suggestion = response?.text?.trim() || "";
        if (suggestion) {
          return suggestion;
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