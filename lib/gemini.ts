import { GoogleGenAI } from "@google/genai";

/**
 * Model split rationale:
 * - STYLE_MODEL (Pro): Style extraction is a "thinky" task done once per session.
 *   The output is small but needs careful reasoning about voice and structure.
 *   Pro's 50/day free-tier limit is plenty for this use case.
 * - GENERATE_MODEL (Flash): Ticket generation is high-volume and structured.
 *   Flash is fast, cheap on quota (250/day), and excellent at structured output
 *   when given a clear style fingerprint.
 *
 * This split is a deliberate cost/quality optimization, not an arbitrary choice.
 */
export const STYLE_MODEL = "gemini-2.5-pro";
export const GENERATE_MODEL = "gemini-2.5-flash";

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not set. Get a free key at https://aistudio.google.com/apikey and add it to .env.local"
    );
  }
  return new GoogleGenAI({ apiKey });
}

interface CallOptions {
  model: string;
  systemPrompt: string;
  userPrompt: string;
  responseSchema?: object; // Gemini JSON schema for structured output
  temperature?: number;
}

export async function callGemini({
  model,
  systemPrompt,
  userPrompt,
  responseSchema,
  temperature = 0.4,
}: CallOptions): Promise<string> {
  const ai = getClient();

  const config: Record<string, unknown> = {
    systemInstruction: systemPrompt,
    temperature,
  };

  if (responseSchema) {
    config.responseMimeType = "application/json";
    config.responseSchema = responseSchema;
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: userPrompt,
      config,
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini");
    }
    return text;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    // Surface rate-limit errors with a useful message
    if (message.includes("429") || message.toLowerCase().includes("quota")) {
      throw new Error(
        "Hit Gemini's free tier rate limit. Wait a minute or try again tomorrow. " +
          `(Pro: 50/day, Flash: 250/day)`
      );
    }
    throw err;
  }
}
