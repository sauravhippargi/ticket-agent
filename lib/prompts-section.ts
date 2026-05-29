import { Ticket, StyleFingerprint } from "./types";

export const SECTION_REGEN_SYSTEM = `You are revising a single section of a Jira ticket. The rest of the ticket stays the same — you only return a replacement for the requested section.

Rules:
1. Match the style fingerprint precisely (tone, person, tense, format).
2. Stay consistent with the other sections of the ticket — don't contradict them.
3. If the user has given steering instructions ("make this more technical", "shorter", "add more detail about X"), follow them.
4. Maintain the source-tracking discipline: mark the new value as "input", "inferred", or "default", and add a note for inferred fields.
5. Never invent specific facts the PM didn't provide. Surface them as needs in openQuestions only.`;

export function buildSectionRegenUserPrompt(
  bullets: string,
  style: StyleFingerprint,
  currentTicket: Ticket,
  section: keyof Ticket,
  steering?: string
): string {
  const otherSections = Object.entries(currentTicket)
    .filter(([key]) => key !== section)
    .map(([key, field]) => {
      const value = Array.isArray(field.value)
        ? field.value.map((v: string, i: number) => `  ${i + 1}. ${v}`).join("\n")
        : field.value;
      return `[${key}]\n${value}`;
    })
    .join("\n\n");

  return `<style_fingerprint>
Tone: ${style.voice.tone}
Person: ${style.voice.person}, Tense: ${style.voice.tense}
Summary style: ${style.structure.summaryStyle}
AC style: ${style.structure.acceptanceCriteriaStyle}
Prefer: ${style.vocabulary.preferredTerms.join(", ")}
Avoid: ${style.vocabulary.avoidedTerms.join(", ")}
</style_fingerprint>

<pm_brief>
${bullets.trim()}
</pm_brief>

<current_ticket_other_sections>
${otherSections}
</current_ticket_other_sections>

${
  steering
    ? `<user_steering>
${steering}
</user_steering>`
    : ""
}

Regenerate ONLY the "${section}" section. Return a JSON object with the same schema as that field had originally:
{
  "value": <string or string[]>,
  "source": "input" | "inferred" | "default",
  "note": <optional short rationale if inferred>
}`;
}
