"use client";

import { useState } from "react";
import { Ticket, Field } from "@/lib/types";
import { SourceIndicator } from "./source-indicator";
import { cn } from "@/lib/utils";
import {
  RefreshCw,
  Copy,
  Check,
  ChevronDown,
  ChevronRight,
  Loader2,
} from "lucide-react";

interface Props {
  ticket: Ticket;
  onRegenerateSection: (section: keyof Ticket, steering?: string) => Promise<void>;
  regeneratingSection: keyof Ticket | null;
}

const SECTION_ORDER: Array<{
  key: keyof Ticket;
  label: string;
  type: "text" | "array" | "badge";
}> = [
  { key: "summary", label: "Summary", type: "text" },
  { key: "issueType", label: "Type", type: "badge" },
  { key: "priority", label: "Priority", type: "badge" },
  { key: "background", label: "Background", type: "text" },
  { key: "userStory", label: "User story", type: "text" },
  { key: "proposedSolution", label: "Proposed solution", type: "text" },
  { key: "acceptanceCriteria", label: "Acceptance criteria", type: "array" },
  { key: "outOfScope", label: "Out of scope", type: "array" },
  { key: "openQuestions", label: "Open questions", type: "array" },
];

export function TicketDisplay({ ticket, onRegenerateSection, regeneratingSection }: Props) {
  const [copied, setCopied] = useState(false);

  const copyAsMarkdown = () => {
    const md = ticketToMarkdown(ticket);
    navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="animate-slide-up">
      {/* Header with copy action */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-[var(--border)]">
        <div>
          <div className="text-[0.6875rem] uppercase tracking-[0.18em] text-[var(--text-subtle)] mb-1">
            Generated ticket
          </div>
          <h2 className="font-display text-xl text-[var(--text)] tracking-tight">
            Ready for handoff
          </h2>
        </div>
        <button
          onClick={copyAsMarkdown}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs",
            "border border-[var(--border)] hover:border-[var(--accent-amber)]",
            "text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
          )}
        >
          {copied ? (
            <>
              <Check className="w-3 h-3" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              Copy as Markdown
            </>
          )}
        </button>
      </div>

      {/* Sections */}
      <div className="space-y-7">
        {SECTION_ORDER.map(({ key, label, type }) => {
          const field = ticket[key];
          const isRegenerating = regeneratingSection === key;
          return (
            <Section
              key={key}
              label={label}
              field={field}
              type={type}
              isRegenerating={isRegenerating}
              onRegenerate={(steering) => onRegenerateSection(key, steering)}
            />
          );
        })}
      </div>
    </div>
  );
}

interface SectionProps {
  label: string;
  field: Field<unknown>;
  type: "text" | "array" | "badge";
  isRegenerating: boolean;
  onRegenerate: (steering?: string) => Promise<void>;
}

function Section({ label, field, type, isRegenerating, onRegenerate }: SectionProps) {
  const [showSteering, setShowSteering] = useState(false);
  const [steering, setSteering] = useState("");

  const handleRegen = async () => {
    await onRegenerate(steering.trim() || undefined);
    setSteering("");
    setShowSteering(false);
  };

  return (
    <div className="group">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <h3 className="font-display text-[0.9375rem] text-[var(--text)] tracking-tight">
            {label}
          </h3>
          <SourceIndicator source={field.source} note={field.note} />
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => setShowSteering(!showSteering)}
            className="p-1.5 rounded-sm text-[var(--text-subtle)] hover:text-[var(--text)] hover:bg-[var(--bg-elevated)] transition-colors"
            title="Steer regeneration"
          >
            {showSteering ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
          </button>
          <button
            onClick={() => onRegenerate()}
            disabled={isRegenerating}
            className="p-1.5 rounded-sm text-[var(--text-subtle)] hover:text-[var(--text)] hover:bg-[var(--bg-elevated)] transition-colors disabled:opacity-50"
            title="Regenerate"
          >
            {isRegenerating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {showSteering && (
        <div className="mb-3 animate-fade-in">
          <div className="flex gap-2">
            <input
              type="text"
              value={steering}
              onChange={(e) => setSteering(e.target.value)}
              placeholder={`How should I change "${label.toLowerCase()}"? e.g., "more technical", "shorter"`}
              className="flex-1 px-3 py-1.5 rounded-sm border border-[var(--border)] bg-[var(--bg)] text-xs focus:outline-none focus:border-[var(--accent-amber)]"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleRegen();
              }}
            />
            <button
              onClick={handleRegen}
              disabled={isRegenerating}
              className="px-3 py-1.5 rounded-sm bg-[var(--text)] text-[var(--bg)] text-xs hover:bg-[var(--accent-amber)] transition-colors disabled:opacity-50"
            >
              {isRegenerating ? "…" : "Regenerate"}
            </button>
          </div>
        </div>
      )}

      <div className={cn("transition-opacity", isRegenerating && "opacity-40")}>
        <SectionContent field={field} type={type} />
      </div>
    </div>
  );
}

function SectionContent({ field, type }: { field: Field<unknown>; type: "text" | "array" | "badge" }) {
  if (type === "badge") {
    return (
      <span className="inline-block px-2.5 py-1 rounded-sm bg-[var(--bg-elevated)] border border-[var(--border)] text-xs font-medium text-[var(--text)]">
        {field.value as string}
      </span>
    );
  }

  if (type === "array") {
    const arr = field.value as string[];
    if (arr.length === 0) {
      return (
        <p className="text-sm text-[var(--text-subtle)] italic">
          (none)
        </p>
      );
    }
    return (
      <ol className="space-y-1.5">
        {arr.map((item, i) => (
          <li key={i} className="flex gap-3 text-sm leading-relaxed text-[var(--text-muted)]">
            <span className="text-[var(--text-subtle)] font-mono text-[0.75rem] mt-0.5 w-5 text-right shrink-0">
              {i + 1}.
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <p className="text-sm leading-relaxed text-[var(--text-muted)] whitespace-pre-wrap">
      {field.value as string}
    </p>
  );
}

function ticketToMarkdown(t: Ticket): string {
  const lines: string[] = [];
  lines.push(`# ${t.summary.value}`);
  lines.push("");
  lines.push(`**Type:** ${t.issueType.value}  **Priority:** ${t.priority.value}`);
  lines.push("");
  lines.push("## Background");
  lines.push(t.background.value);
  lines.push("");
  lines.push("## User story");
  lines.push(t.userStory.value);
  lines.push("");
  lines.push("## Proposed solution");
  lines.push(t.proposedSolution.value);
  lines.push("");
  lines.push("## Acceptance criteria");
  t.acceptanceCriteria.value.forEach((ac, i) => lines.push(`${i + 1}. ${ac}`));
  lines.push("");
  if (t.outOfScope.value.length > 0) {
    lines.push("## Out of scope");
    t.outOfScope.value.forEach((s) => lines.push(`- ${s}`));
    lines.push("");
  }
  if (t.openQuestions.value.length > 0) {
    lines.push("## Open questions");
    t.openQuestions.value.forEach((q) => lines.push(`- ${q}`));
  }
  return lines.join("\n");
}
