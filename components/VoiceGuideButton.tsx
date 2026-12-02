"use client";

import { useOptionalVoiceGuide } from "@/components/VoiceGuideProvider";

export default function VoiceGuideButton({ compact = false }: { compact?: boolean }) {
  const guide = useOptionalVoiceGuide();
  if (!guide) return null;

  const isActive = guide.status === "speaking" || guide.status === "paused";
  const isSpeaking = guide.status === "speaking";

  return (
    <button
      type="button"
      data-testid="voice-guide-toggle"
      onClick={guide.toggleOpen}
      aria-expanded={guide.isOpen}
      aria-controls="voice-guide-panel"
      aria-label={guide.isOpen ? "Close Portfolio Voice Guide" : "Open Portfolio Voice Guide"}
      title="Portfolio Voice Guide"
      className={`group relative inline-flex items-center justify-center gap-2 border font-mono font-semibold uppercase tracking-wider transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] whitespace-nowrap shrink-0 ${
        compact ? "w-9 h-9 p-0" : "h-9 px-3 text-[0.72rem]"
      } ${
        guide.isOpen || isActive
          ? "border-[var(--accent)] bg-[var(--accent-highlight)] text-[var(--accent)] shadow-[var(--glow-subtle)]"
          : "border-[var(--border-color)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] hover:-translate-y-0.5"
      }`}
    >
      <span className="relative flex items-center justify-center" aria-hidden="true">
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-transform duration-200 group-hover:scale-110"
        >
          <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
          <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
        </svg>
        {isActive && (
          <span
            className={`absolute -top-1 -right-1 h-2 w-2 rounded-full bg-[var(--accent)] ${
              isSpeaking ? "animate-ping" : ""
            }`}
          />
        )}
      </span>
      {!compact && <span className="hidden xl:inline">Voice Guide</span>}
    </button>
  );
}
