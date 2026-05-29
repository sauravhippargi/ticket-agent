import { NextRequest, NextResponse } from "next/server";
import { callGemini, GENERATE_MODEL } from "@/lib/gemini";
import {
  TICKET_GENERATION_SYSTEM,
  TICKET_SCHEMA,
  buildTicketGenerationUserPrompt,
} from "@/lib/prompts-ticket";
import { DEFAULT_STYLE_FINGERPRINT } from "@/lib/prompts-style";
import { GenerateRequest, Ticket } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body: GenerateRequest = await req.json();

    if (!body.bullets || body.bullets.trim().length < 10) {
      return NextResponse.json(
        { error: "Please provide at least a sentence describing the ticket." },
        { status: 400 }
      );
    }

    const style = body.styleFingerprint || DEFAULT_STYLE_FINGERPRINT;

    const responseText = await callGemini({
      model: GENERATE_MODEL,
      systemPrompt: TICKET_GENERATION_SYSTEM,
      userPrompt: buildTicketGenerationUserPrompt(body.bullets, style, body.hints),
      responseSchema: TICKET_SCHEMA,
      temperature: 0.5,
    });

    const ticket: Ticket = JSON.parse(responseText);
    return NextResponse.json({ ticket });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[generate-ticket]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
