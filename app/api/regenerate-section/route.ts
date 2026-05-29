import { NextRequest, NextResponse } from "next/server";
import { callGemini, GENERATE_MODEL } from "@/lib/gemini";
import { SECTION_REGEN_SYSTEM, buildSectionRegenUserPrompt } from "@/lib/prompts-section";
import { DEFAULT_STYLE_FINGERPRINT } from "@/lib/prompts-style";
import { RegenerateRequest } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

// Schema for a single Field<T> response
const FIELD_SCHEMA_TEXT = {
  type: "object",
  properties: {
    value: { type: "string" },
    source: { type: "string", enum: ["input", "inferred", "default"] },
    note: { type: "string" },
  },
  required: ["value", "source"],
};

const FIELD_SCHEMA_ARRAY = {
  type: "object",
  properties: {
    value: { type: "array", items: { type: "string" } },
    source: { type: "string", enum: ["input", "inferred", "default"] },
    note: { type: "string" },
  },
  required: ["value", "source"],
};

const ARRAY_SECTIONS = new Set([
  "acceptanceCriteria",
  "outOfScope",
  "openQuestions",
]);

export async function POST(req: NextRequest) {
  try {
    const body: RegenerateRequest = await req.json();

    if (!body.section) {
      return NextResponse.json({ error: "section is required" }, { status: 400 });
    }

    const style = body.styleFingerprint || DEFAULT_STYLE_FINGERPRINT;
    const isArray = ARRAY_SECTIONS.has(body.section);

    const responseText = await callGemini({
      model: GENERATE_MODEL,
      systemPrompt: SECTION_REGEN_SYSTEM,
      userPrompt: buildSectionRegenUserPrompt(
        body.bullets,
        style,
        body.currentTicket,
        body.section,
        body.steering
      ),
      responseSchema: isArray ? FIELD_SCHEMA_ARRAY : FIELD_SCHEMA_TEXT,
      temperature: 0.6,
    });

    const field = JSON.parse(responseText);
    return NextResponse.json({ field });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[regenerate-section]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
