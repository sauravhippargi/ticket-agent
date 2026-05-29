"use client";

import { Sparkles } from "lucide-react";

export function EmptyState() {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center px-8 py-16">
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-[var(--accent-amber)] blur-xl opacity-10" />
        <Sparkles className="relative w-6 h-6 text-[var(--accent-amber)]" />
      </div>
      <h3 className="font-display text-lg text-[var(--text)] mb-2 tracking-tight">
        Your ticket will appear here
      </h3>
      <p className="text-sm text-[var(--text-muted)] max-w-sm leading-relaxed">
        Drop a few bullets on the left. Add example tickets if you want the agent
        to match your team's voice.
      </p>

      <div className="mt-10 pt-6 border-t border-[var(--border)] max-w-xs w-full">
        <p className="text-[0.6875rem] uppercase tracking-[0.18em] text-[var(--text-subtle)] mb-3">
          How it works
        </p>
        <ol className="space-y-2 text-left text-xs text-[var(--text-muted)]">
          <li className="flex gap-2.5">
            <span className="font-mono text-[var(--accent-amber)]">01</span>
            <span>Gemini Pro reads your examples and extracts a style fingerprint</span>
          </li>
          <li className="flex gap-2.5">
            <span className="font-mono text-[var(--accent-amber)]">02</span>
            <span>Gemini Flash drafts a full ticket matching that style</span>
          </li>
          <li className="flex gap-2.5">
            <span className="font-mono text-[var(--accent-amber)]">03</span>
            <span>Every field is tagged with where it came from</span>
          </li>
          <li className="flex gap-2.5">
            <span className="font-mono text-[var(--accent-amber)]">04</span>
            <span>Regenerate sections individually with natural-language steering</span>
          </li>
        </ol>
      </div>
    </div>
  );
}
