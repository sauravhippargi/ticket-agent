"use client";

import { useState } from "react";
import { InputPanel } from "@/components/input-panel";
import { TicketDisplay } from "@/components/ticket-display";
import { StyleFingerprintCard } from "@/components/style-fingerprint-card";
import { EmptyState } from "@/components/empty-state";
import { Ticket, StyleFingerprint } from "@/lib/types";

export default function Home() {
  const [bullets, setBullets] = useState("");
  const [examples, setExamples] = useState<string[]>([]);
  const [fingerprint, setFingerprint] = useState<StyleFingerprint | null>(null);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [regeneratingSection, setRegeneratingSection] = useState<keyof Ticket | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setError(null);
    setTicket(null);

    try {
      // Stage 1: Extract style (only if examples provided and not already cached)
      let currentFingerprint = fingerprint;
      const validExamples = examples.filter((e) => e.trim().length > 50);

      if (validExamples.length > 0 && !currentFingerprint) {
        setIsExtracting(true);
        const styleRes = await fetch("/api/extract-style", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ exampleTickets: validExamples }),
        });
        if (!styleRes.ok) {
          const { error } = await styleRes.json();
          throw new Error(error || "Failed to extract style");
        }
        const { fingerprint: extracted } = await styleRes.json();
        currentFingerprint = extracted;
        setFingerprint(extracted);
        setIsExtracting(false);
      }

      // Stage 2: Generate ticket
      setIsGenerating(true);
      const ticketRes = await fetch("/api/generate-ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bullets,
          styleFingerprint: currentFingerprint,
        }),
      });
      if (!ticketRes.ok) {
        const { error } = await ticketRes.json();
        throw new Error(error || "Failed to generate ticket");
      }
      const { ticket: generated } = await ticketRes.json();
      setTicket(generated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsExtracting(false);
      setIsGenerating(false);
    }
  };

  const handleRegenerateSection = async (section: keyof Ticket, steering?: string) => {
    if (!ticket) return;
    setError(null);
    setRegeneratingSection(section);

    try {
      const res = await fetch("/api/regenerate-section", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bullets,
          styleFingerprint: fingerprint,
          currentTicket: ticket,
          section,
          steering,
        }),
      });
      if (!res.ok) {
        const { error } = await res.json();
        throw new Error(error || "Regeneration failed");
      }
      const { field } = await res.json();
      setTicket({ ...ticket, [section]: field });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setRegeneratingSection(null);
    }
  };

  // Reset fingerprint when examples change so we re-extract on next generation
  const handleExamplesChange = (next: string[]) => {
    setExamples(next);
    setFingerprint(null);
  };

  return (
    <main className="min-h-screen paper-texture">
      {/* Header */}
      <header className="border-b border-[var(--border)] bg-[var(--bg)]">
        <div className="max-w-[1400px] mx-auto px-8 py-5 flex items-center justify-between">
          <div className="flex items-baseline gap-3">
            <h1 className="font-display text-xl tracking-tight text-[var(--text)]">
              Ticket Agent
            </h1>
            <span className="text-[0.6875rem] uppercase tracking-[0.18em] text-[var(--text-subtle)]">
              Bullets → polished Jira tickets
            </span>
          </div>
          <div className="flex items-center gap-4 text-[0.6875rem] uppercase tracking-[0.12em] text-[var(--text-subtle)]">
            <span>Gemini 2.5 Pro + Flash</span>
            <span>·</span>
            <a
              href="https://github.com"
              className="hover:text-[var(--text)] transition-colors"
            >
              Source
            </a>
          </div>
        </div>
      </header>

      {/* Error banner */}
      {error && (
        <div className="border-b border-[var(--accent-amber)] bg-amber-tint/40 px-8 py-2.5 text-sm text-[var(--text)] animate-fade-in">
          <div className="max-w-[1400px] mx-auto flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={() => setError(null)}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main grid */}
      <div className="max-w-[1400px] mx-auto px-8 py-10 grid grid-cols-12 gap-10">
        {/* Left: input */}
        <section className="col-span-12 lg:col-span-5">
          <div className="sticky top-10">
            <InputPanel
              bullets={bullets}
              onBulletsChange={setBullets}
              examples={examples}
              onExamplesChange={handleExamplesChange}
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
              isExtractingStyle={isExtracting}
            />
            {fingerprint && (
              <div className="mt-6">
                <StyleFingerprintCard fingerprint={fingerprint} />
              </div>
            )}
          </div>
        </section>

        {/* Right: ticket output */}
        <section className="col-span-12 lg:col-span-7 min-h-[600px]">
          {ticket ? (
            <TicketDisplay
              ticket={ticket}
              onRegenerateSection={handleRegenerateSection}
              regeneratingSection={regeneratingSection}
            />
          ) : (
            <EmptyState />
          )}
        </section>
      </div>

      <footer className="border-t border-[var(--border)] mt-20 py-6 text-center text-xs text-[var(--text-subtle)]">
        Portfolio project · Built with Next.js & Gemini · Made for product managers
      </footer>
    </main>
  );
}
