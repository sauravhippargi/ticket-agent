import { StyleFingerprint } from "./types";

export const STYLE_EXTRACTION_SYSTEM = `You are a senior product manager analyzing a team's ticket-writing style. Your job is to extract a precise, actionable "style fingerprint" from the example tickets provided.

Be specific and observational. Do NOT generalize ("they write clearly") — describe what you actually see ("summaries are imperative verbs of 5-9 words, no terminal punctuation").

If only 1-2 examples are provided, mark the fingerprint as low-confidence in any descriptive fields, and lean on conservative defaults rather than over-fitting to a tiny sample.

Focus on patterns a generator could replicate:
- Voice: tone, person (first/second/third), tense
- Structure: which sections appear, in what order, how each is formatted
- Vocabulary: terms the team uses repeatedly, and terms that would feel off-brand
- Verbatim examples: pick 2-3 of the strongest summary and acceptance-criteria examples to anchor future generation`;

export const STYLE_SCHEMA = {
  type: "object",
  properties: {
    voice: {
      type: "object",
      properties: {
        tone: { type: "string" },
        person: { type: "string", enum: ["first", "second", "third", "mixed"] },
        tense: { type: "string", enum: ["present", "future", "mixed"] },
      },
      required: ["tone", "person", "tense"],
    },
    structure: {
      type: "object",
      properties: {
        summaryStyle: { type: "string" },
        usesUserStory: { type: "boolean" },
        userStoryFormat: { type: "string" },
        acceptanceCriteriaStyle: { type: "string" },
        usesOutOfScope: { type: "boolean" },
        usesOpenQuestions: { type: "boolean" },
      },
      required: [
        "summaryStyle",
        "usesUserStory",
        "acceptanceCriteriaStyle",
        "usesOutOfScope",
        "usesOpenQuestions",
      ],
    },
    vocabulary: {
      type: "object",
      properties: {
        preferredTerms: { type: "array", items: { type: "string" } },
        avoidedTerms: { type: "array", items: { type: "string" } },
      },
      required: ["preferredTerms", "avoidedTerms"],
    },
    examples: {
      type: "object",
      properties: {
        summaryExamples: { type: "array", items: { type: "string" } },
        acExamples: { type: "array", items: { type: "string" } },
      },
      required: ["summaryExamples", "acExamples"],
    },
  },
  required: ["voice", "structure", "vocabulary", "examples"],
};

export function buildStyleExtractionUserPrompt(exampleTickets: string[]): string {
  const formatted = exampleTickets
    .map((t, i) => `<example_ticket index="${i + 1}">\n${t.trim()}\n</example_ticket>`)
    .join("\n\n");

  return `Analyze these ${exampleTickets.length} ticket(s) from a single team and extract their style fingerprint.

${formatted}

Return a JSON object matching the required schema. Be specific and observational, not generic.`;
}

// Default fingerprint used when the PM provides no examples.
// Represents reasonable Jira-style defaults for a B2B SaaS team.
export const DEFAULT_STYLE_FINGERPRINT: StyleFingerprint = {
  voice: {
    tone: "Direct, professional, lightly technical. Focused on the user impact and the change being made.",
    person: "third",
    tense: "present",
  },
  structure: {
    summaryStyle:
      "Imperative or descriptive phrase, 6-10 words, no terminal punctuation. Names the feature or fix, not the implementation.",
    usesUserStory: true,
    userStoryFormat: "As a [user type], I want [capability], so that [benefit].",
    acceptanceCriteriaStyle:
      "Numbered checklist of testable conditions, written in present tense from the user's or system's perspective.",
    usesOutOfScope: true,
    usesOpenQuestions: true,
  },
  vocabulary: {
    preferredTerms: ["user", "we", "should", "must"],
    avoidedTerms: ["awesome", "magical", "delightful"],
  },
  examples: {
    summaryExamples: [],
    acExamples: [],
  },
  rawCount: 0,
};
