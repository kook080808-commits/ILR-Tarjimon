import { GoogleGenAI } from "@google/genai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("VITE_GEMINI_API_KEY is not set. Please add it to your .env file.");
}

const ai = new GoogleGenAI({ apiKey });

export async function translateText(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string> {
  if (!text.trim()) return "";

  const prompt = `Translate the following text from ${sourceLang} to ${targetLang}. 
Only provide the translated text, nothing else.

Text: ${text}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        temperature: 0.1, // Lower temperature for more consistent translations
      },
    });

    return response.text || "";
  } catch (error) {
    console.error("Translation error:", error);
    throw error;
  }
}

export async function detectLanguage(text: string): Promise<string> {
  if (!text.trim()) return "Detect Language";

  const prompt = `Detect the language of the following text. Respond with only the name of the language (e.g., "English", "Uzbek", "Russian").

Text: ${text}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    return response.text?.trim() || "Detect Language";
  } catch (error) {
    console.error("Detection error:", error);
    return "Detect Language";
  }
}
