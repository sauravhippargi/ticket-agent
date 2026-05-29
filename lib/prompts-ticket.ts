import { StyleFingerprint } from "./types";

export const TICKET_GENERATION_SYSTEM = `You are a senior product manager drafting a Jira ticket. The PM has given you a short brief — bullets or a stream-of-consciousness blurb — and you must produce a complete, well-structured ticket that matches the team's voice.

Critical rules:

1. EVERY field you generate has a "source" indicator:
   - "input": the PM explicitly stated this in their brief
   - "inferred": you reasoned it from context, but the PM didn't say it
   - "default": you applied a sensible template default

2. Never invent specific facts the PM didn't provide (URLs, customer names, metric values, deadlines). If a fact would be useful but is missing, add it to openQuestions instead.

3. Match the provided style fingerprint precisely:
   - Use the same tone, person, tense
   - Match summary style (length, format)
   - Match acceptance criteria style
   - Use preferred vocabulary, avoid the avoided terms
   - If the style fingerprint includes verbatim examples, mirror their cadence

4. Acceptance criteria must be testable. Each one should describe an observable outcome, not an implementation detail.

5. The "openQuestions" field is your safety valve. When you would otherwise make up a specific number, deadline, owner, or dependency, put it there instead.

6. For any "inferred" field, the "note" should be a short rationale (≤15 words) explaining what you inferred and why — this gets shown on hover.

7. Quality bar: a senior engineer reading this ticket should be able to start work without asking the PM for clarification on the core scope. The openQuestions list captures what *they would still need to ask*.`;

export const TICKET_SCHEMA = {
  type: "object",
  properties: {
    summary: {
      type: "object",
      properties: {
        value: { type: "string" },
        source: { type: "string", enum: ["input", "inferred", "default"] },
        note: { type: "string" },
      },
      required: ["value", "source"],
    },
    issueType: {
      type: "object",
      properties: {
        value: { type: "string", enum: ["Story", "Bug", "Task", "Spike"] },
        source: { type: "string", enum: ["input", "inferred", "default"] },
        note: { type: "string" },
      },
      required: ["value", "source"],
    },
    priority: {
      type: "object",
      properties: {
        value: { type: "string", enum: ["Highest", "High", "Medium", "Low"] },
        source: { type: "string", enum: ["input", "inferred", "default"] },
        note: { type: "string" },
      },
      required: ["value", "source"],
    },
    background: {
      type: "object",
      properties: {
        value: { type: "string" },
        source: { type: "string", enum: ["input", "inferred", "default"] },
        note: { type: "string" },
      },
      required: ["value", "source"],
    },
    userStory: {
      type: "object",
      properties: {
        value: { type: "string" },
        source: { type: "string", enum: ["input", "inferred", "default"] },
        note: { type: "string" },
      },
      required: ["value", "source"],
    },
    proposedSolution: {
      type: "object",
      properties: {
        value: { type: "string" },
        source: { type: "string", enum: ["input", "inferred", "default"] },
        note: { type: "string" },
      },
      required: ["value", "source"],
    },
    acceptanceCriteria: {
      type: "object",
      properties: {
        value: { type: "array", items: { type: "string" } },
        source: { type: "string", enum: ["input", "inferred", "default"] },
        note: { type: "string" },
      },
      required: ["value", "source"],
    },
    outOfScope: {
      type: "object",
      properties: {
        value: { type: "array", items: { type: "string" } },
        source: { type: "string", enum: ["input", "inferred", "default"] },
        note: { type: "string" },
      },
      required: ["value", "source"],
    },
    openQuestions: {
      type: "object",
      properties: {
        value: { type: "array", items: { type: "string" } },
        source: { type: "string", enum: ["input", "inferred", "default"] },
        note: { type: "string" },
      },
      required: ["value", "source"],
    },
  },
  required: [
    "summary",
    "issueType",
    "priority",
    "background",
    "userStory",
    "proposedSolution",
    "acceptanceCriteria",
    "outOfScope",
    "openQuestions",
  ],
};

export function buildTicketGenerationUserPrompt(
  bullets: string,
  style: StyleFingerprint,
  hints?: { issueType?: string; priority?: string }
): string {
  const styleSection = `<style_fingerprint>
Voice:
- Tone: ${style.voice.tone}
- Person: ${style.voice.person}
- Tense: ${style.voice.tense}

Structure:
- Summary style: ${style.structure.summaryStyle}
- Uses user story: ${style.structure.usesUserStory}${
    style.structure.userStoryFormat ? ` (format: ${style.structure.userStoryFormat})` : ""
  }
- Acceptance criteria style: ${style.structure.acceptanceCriteriaStyle}
- Uses out-of-scope section: ${style.structure.usesOutOfScope}
- Uses open questions section: ${style.structure.usesOpenQuestions}

Vocabulary:
- Prefer: ${style.vocabulary.preferredTerms.join(", ") || "(none specified)"}
- Avoid: ${style.vocabulary.avoidedTerms.join(", ") || "(none specified)"}

${
  style.examples.summaryExamples.length > 0
    ? `Verbatim summary examples to match:
${style.examples.summaryExamples.map((e) => `- ${e}`).join("\n")}`
    : ""
}

${
  style.examples.acExamples.length > 0
    ? `Verbatim acceptance criteria examples to match:
${style.examples.acExamples.map((e) => `- ${e}`).join("\n")}`
    : ""
}
</style_fingerprint>`;

  const hintsSection =
    hints && (hints.issueType || hints.priority)
      ? `<pm_hints>
${hints.issueType ? `Issue type: ${hints.issueType}` : ""}
${hints.priority ? `Priority: ${hints.priority}` : ""}
</pm_hints>`
      : "";

  return `${styleSection}

${hintsSection}

<pm_brief>
${bullets.trim()}
</pm_brief>

Generate a complete Jira ticket following the style fingerprint above. Return JSON matching the required schema.

Remember:
- Mark each field's source accurately (input/inferred/default)
- Don't invent specific facts — put them in openQuestions instead
- For inferred fields, include a short "note" explaining the reasoning`;
}
