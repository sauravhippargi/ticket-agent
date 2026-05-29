"use client";

import { FieldSource } from "@/lib/types";
import { cn } from "@/lib/utils";

interface SourceIndicatorProps {
  source: FieldSource;
  note?: string;
  className?: string;
}

const CONFIG = {
  input: {
    label: "From your input",
    glyph: "●",
    color: "text-[var(--accent-moss)]",
    bg: "bg-moss-tint/40",
  },
  inferred: {
    label: "Inferred",
    glyph: "◐",
    color: "text-[var(--accent-amber)]",
    bg: "bg-amber-tint/50",
  },
  default: {
    label: "Template default",
    glyph: "○",
    color: "text-ink-400",
    bg: "bg-cream-100",
  },
} as const;

export function SourceIndicator({ source, note, className }: SourceIndicatorProps) {
  const config = CONFIG[source];

  return (
    <span
      className={cn(
        "group relative inline-flex items-center gap-1.5 select-none cursor-help",
        className
      )}
    >
      <span className={cn("text-[0.875rem] leading-none", config.color)}>
        {config.glyph}
      </span>
      <span
        className={cn(
          "text-[0.6875rem] uppercase tracking-[0.12em] font-medium",
          config.color
        )}
      >
        {config.label}
      </span>
      {note && (
        <span
          role="tooltip"
          className="absolute left-0 top-full mt-1.5 z-20 hidden group-hover:block max-w-xs whitespace-normal rounded-sm border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-[0.75rem] leading-snug text-[var(--text-muted)] shadow-sm normal-case tracking-normal font-normal"
        >
          {note}
        </span>
      )}
    </span>
  );
}
