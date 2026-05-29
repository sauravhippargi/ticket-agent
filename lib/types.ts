// Source of each field, drives the confidence indicators in the UI.
// "input" = stated by the PM, "inferred" = AI-generated, "default" = template fill-in.
export type FieldSource = "input" | "inferred" | "default";

export interface Field<T> {
  value: T;
  source: FieldSource;
  note?: string; // Optional rationale shown on hover for inferred fields
}

export type IssueType = "Story" | "Bug" | "Task" | "Spike";
export type Priority = "Highest" | "High" | "Medium" | "Low";

export interface Ticket {
  summary: Field<string>;
  issueType: Field<IssueType>;
  priority: Field<Priority>;
  background: Field<string>;
  userStory: Field<string>;
  proposedSolution: Field<string>;
  acceptanceCriteria: Field<string[]>;
  outOfScope: Field<string[]>;
  openQuestions: Field<string[]>;
}

// The "style fingerprint" extracted from example tickets.
// Stored in client state and passed to the generation step.
export interface StyleFingerprint {
  voice: {
    tone: string; // e.g., "Direct, technical, lightly informal"
    person: "first" | "second" | "third" | "mixed";
    tense: "present" | "future" | "mixed";
  };
  structure: {
    summaryStyle: string; // e.g., "Imperative verb, 5-9 words, no period"
    usesUserStory: boolean;
    userStoryFormat?: string;
    acceptanceCriteriaStyle: string; // e.g., "Numbered checklist, testable conditions, present tense"
    usesOutOfScope: boolean;
    usesOpenQuestions: boolean;
  };
  vocabulary: {
    preferredTerms: string[]; // Words/phrases this team uses
    avoidedTerms: string[]; // Words/phrases that feel off-brand
  };
  examples: {
    summaryExamples: string[]; // 2-3 verbatim examples for the generator
    acExamples: string[];
  };
  rawCount: number; // How many examples were analyzed
}

export interface GenerateRequest {
  bullets: string;
  styleFingerprint: StyleFingerprint | null;
  hints?: {
    issueType?: IssueType;
    priority?: Priority;
  };
}

export interface RegenerateRequest {
  bullets: string;
  styleFingerprint: StyleFingerprint | null;
  currentTicket: Ticket;
  section: keyof Ticket;
  steering?: string; // Optional natural-language instruction, e.g., "make this more technical"
}
