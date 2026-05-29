"use client";

import { StyleFingerprint } from "@/lib/types";
import { Fingerprint } from "lucide-react";

interface Props {
  fingerprint: StyleFingerprint;
}

export function StyleFingerprintCard({ fingerprint }: Props) {
  return (
    <div className="border border-[var(--border)] bg-[var(--bg-elevated)]/60 rounded-sm p-5 animate-slide-up">
      <div className="flex items-center gap-2 mb-4">
        <Fingerprint className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
        <h3 className="font-display text-base text-[var(--text)]">
          Style fingerprint
        </h3>
        <span className="text-[0.6875rem] uppercase tracking-[0.12em] text-[var(--text-subtle)] ml-auto">
          from {fingerprint.rawCount} example{fingerprint.rawCount === 1 ? "" : "s"}
        </span>
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-[0.8125rem]">
        <Row label="Tone" value={fingerprint.voice.tone} />
        <Row
          label="Person / Tense"
          value={`${fingerprint.voice.person} · ${fingerprint.voice.tense}`}
        />
        <Row label="Summary style" value={fingerprint.structure.summaryStyle} />
        <Row
          label="Acceptance criteria"
          value={fingerprint.structure.acceptanceCriteriaStyle}
        />
        {fingerprint.vocabulary.preferredTerms.length > 0 && (
          <Row
            label="Prefers"
            value={fingerprint.vocabulary.preferredTerms.join(", ")}
          />
        )}
        {fingerprint.vocabulary.avoidedTerms.length > 0 && (
          <Row
            label="Avoids"
            value={fingerprint.vocabulary.avoidedTerms.join(", ")}
          />
        )}
      </dl>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-[0.6875rem] uppercase tracking-[0.12em] text-[var(--text-subtle)]">
        {label}
      </dt>
      <dd className="text-[var(--text-muted)] leading-snug">{value}</dd>
    </div>
  );
}
