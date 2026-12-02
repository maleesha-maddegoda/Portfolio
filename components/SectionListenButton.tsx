"use client";

import { VOICE_SECTION_MAP, type VoiceSectionId } from "@/data/voiceGuide";
import { useOptionalVoiceGuide } from "@/components/VoiceGuideProvider";

export default function SectionListenButton({
  sectionId,
  className = "",
}: {
  sectionId: VoiceSectionId;
  className?: string;
}) {
  const guide = useOptionalVoiceGuide();
  if (!guide) return null;

  const section = VOICE_SECTION_MAP.get(sectionId);
  const title = section?.translations[guide.language]?.title ?? sectionId;

  const isThisSectionActive =
    guide.activeSectionId === sectionId &&
    (guide.status === "speaking" || guide.status === "paused");
  const isSpeakingThis =
    isThisSectionActive && guide.status === "speaking";

  const handleClick = () => {
    if (isThisSectionActive) {
      guide.stop();
    } else {
      guide.listenToSection(sectionId);
    }
  };

  return (
    <button
      type="button"
      data-testid={`listen-section-${sectionId}`}
      onClick={handleClick}
      aria-pressed={isThisSectionActive}
      aria-label={
        isThisSectionActive
          ? `Stop narrating ${title}`
          : `Listen to ${title} section`
      }
      title={isThisSectionActive ? "Stop narration" : `Listen to ${title}`}
      className={`inline-flex items-center gap-2 px-3 py-1.5 border font-mono text-[0.68rem] uppercase tracking-wider transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
        isThisSectionActive
          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)] font-bold shadow-[var(--shadow-card)]"
          : "border-[var(--border-color)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-[var(--accent-highlight)]"
      } ${className}`}
    >
      <span className="flex items-center gap-0.5 h-3" aria-hidden="true">
        {isSpeakingThis ? (
          <>
            <span className="w-[2px] h-2 bg-current animate-pulse" />
            <span className="w-[2px] h-3 bg-current animate-pulse" />
            <span className="w-[2px] h-1.5 bg-current animate-pulse" />
          </>
        ) : (
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          </svg>
        )}
      </span>
      <span>{isThisSectionActive ? "Stop Audio" : "Listen"}</span>
    </button>
  );
}
