"use client";

import { useState } from "react";
import { Plus, X, Wand2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  bullets: string;
  onBulletsChange: (val: string) => void;
  examples: string[];
  onExamplesChange: (vals: string[]) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  isExtractingStyle: boolean;
}

export function InputPanel({
  bullets,
  onBulletsChange,
  examples,
  onExamplesChange,
  onGenerate,
  isGenerating,
  isExtractingStyle,
}: Props) {
  const [showExamples, setShowExamples] = useState(false);

  const addExample = () => {
    onExamplesChange([...examples, ""]);
    setShowExamples(true);
  };

  const updateExample = (i: number, val: string) => {
    const next = [...examples];
    next[i] = val;
    onExamplesChange(next);
  };

  const removeExample = (i: number) => {
    onExamplesChange(examples.filter((_, idx) => idx !== i));
  };

  const canGenerate = bullets.trim().length >= 10 && !isGenerating && !isExtractingStyle;

  return (
    <div className="flex flex-col h-full">
      {/* Bullets input */}
      <div className="mb-6">
        <div className="flex items-baseline justify-between mb-2">
          <label className="font-display text-sm text-[var(--text)] tracking-tight">
            Your brief
          </label>
          <span className="text-[0.6875rem] uppercase tracking-[0.12em] text-[var(--text-subtle)]">
            {bullets.length} chars
          </span>
        </div>
        <textarea
          value={bullets}
          onChange={(e) => onBulletsChange(e.target.value)}
          placeholder="A few bullets or a stream-of-consciousness blurb...

• Users keep complaining the CSV export takes forever
• We should show progress and let them cancel mid-export
• Probably only matters for exports over ~10MB"
          className={cn(
            "w-full min-h-[200px] resize-y rounded-sm",
            "border border-[var(--border)] bg-[var(--bg)] px-4 py-3",
            "font-sans text-sm leading-relaxed",
            "placeholder:text-[var(--text-subtle)]",
            "focus:outline-none focus:border-[var(--accent-amber)] focus:ring-1 focus:ring-[var(--accent-amber)]",
            "transition-colors"
          )}
        />
      </div>

      {/* Examples toggle */}
      <div className="mb-4">
        <button
          onClick={() => setShowExamples(!showExamples)}
          className="flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
        >
          <span>Example tickets</span>
          {examples.length > 0 && (
            <span className="text-[var(--accent-amber)]">
              · {examples.filter((e) => e.trim()).length} loaded
            </span>
          )}
          <span className="text-[var(--text-subtle)]">
            {showExamples ? "−" : "+"}
          </span>
        </button>
        <p className="text-[0.75rem] text-[var(--text-subtle)] mt-1 leading-snug">
          Paste 2–5 well-written tickets from your team. The agent will learn your voice.
        </p>
      </div>

      {showExamples && (
        <div className="space-y-3 mb-6 animate-fade-in">
          {examples.map((ex, i) => (
            <div key={i} className="relative">
              <textarea
                value={ex}
                onChange={(e) => updateExample(i, e.target.value)}
                placeholder={`Example ${i + 1}: paste a complete ticket here...`}
                className={cn(
                  "w-full min-h-[100px] resize-y rounded-sm",
                  "border border-[var(--border)] bg-[var(--bg)] px-3 py-2 pr-9",
                  "font-mono text-[0.75rem] leading-relaxed",
                  "placeholder:text-[var(--text-subtle)] placeholder:font-sans",
                  "focus:outline-none focus:border-[var(--accent-amber)]"
                )}
              />
              <button
                onClick={() => removeExample(i)}
                className="absolute top-2 right-2 p-1 rounded-sm text-[var(--text-subtle)] hover:text-[var(--text)] hover:bg-[var(--bg-elevated)]"
                aria-label="Remove example"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
          <button
            onClick={addExample}
            className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--accent-amber)] transition-colors"
          >
            <Plus className="w-3 h-3" />
            Add example
          </button>
        </div>
      )}

      {!showExamples && examples.length === 0 && (
        <button
          onClick={addExample}
          className="mb-6 flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--accent-amber)] transition-colors"
        >
          <Plus className="w-3 h-3" />
          Add example tickets to teach the agent your team's voice
        </button>
      )}

      <div className="mt-auto editorial-divider mb-5" />

      {/* Generate button */}
      <button
        onClick={onGenerate}
        disabled={!canGenerate}
        className={cn(
          "group relative w-full px-5 py-3 rounded-sm",
          "font-display text-sm font-medium tracking-tight",
          "transition-all duration-200",
          canGenerate
            ? "bg-[var(--text)] text-[var(--bg)] hover:bg-[var(--accent-amber)]"
            : "bg-[var(--bg-elevated)] text-[var(--text-subtle)] cursor-not-allowed"
        )}
      >
        <span className="flex items-center justify-center gap-2">
          {isExtractingStyle ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Reading your style…
            </>
          ) : isGenerating ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Drafting ticket…
            </>
          ) : (
            <>
              <Wand2 className="w-3.5 h-3.5" />
              Generate ticket
            </>
          )}
        </span>
      </button>
    </div>
  );
}
