import { NextRequest, NextResponse } from "next/server";
import { callGemini, STYLE_MODEL } from "@/lib/gemini";
import {
  STYLE_EXTRACTION_SYSTEM,
  STYLE_SCHEMA,
  buildStyleExtractionUserPrompt,
} from "@/lib/prompts-style";
import { StyleFingerprint } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const exampleTickets: string[] = body.exampleTickets || [];

    if (!Array.isArray(exampleTickets) || exampleTickets.length === 0) {
      return NextResponse.json(
        { error: "exampleTickets must be a non-empty array" },
        { status: 400 }
      );
    }

    const responseText = await callGemini({
      model: STYLE_MODEL,
      systemPrompt: STYLE_EXTRACTION_SYSTEM,
      userPrompt: buildStyleExtractionUserPrompt(exampleTickets),
      responseSchema: STYLE_SCHEMA,
      temperature: 0.2,
    });

    const parsed = JSON.parse(responseText);
    const fingerprint: StyleFingerprint = {
      ...parsed,
      rawCount: exampleTickets.length,
    };

    return NextResponse.json({ fingerprint });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[extract-style]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
