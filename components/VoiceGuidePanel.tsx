"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  VOICE_GUIDE_INTRO,
  VOICE_LANGUAGES,
  VOICE_TOUR_SECTIONS,
  type VoiceLanguage,
} from "@/data/voiceGuide";
import { useOptionalVoiceGuide } from "@/components/VoiceGuideProvider";

const LANGUAGE_ORDER: VoiceLanguage[] = ["en", "si", "ta"];
const WAVE_DELAYS = ["0ms", "140ms", "280ms", "100ms", "220ms"];

export default function VoiceGuidePanel() {
  const guide = useOptionalVoiceGuide();
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();

  const isOpen = guide?.isOpen ?? false;
  const setOpen = guide?.setOpen;

  useEffect(() => {
    if (!isOpen || !setOpen) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, setOpen]);

  if (!guide) return null;

  const isSpeaking = guide.status === "speaking";
  const isPaused = guide.status === "paused";
  const isCompleted = guide.status === "completed";
  const isPlaybackActive = isSpeaking || isPaused;

  const overallPercent = Math.max(
    4,
    Math.min(
      100,
      Math.round(
        ((guide.activeSectionIndex + guide.progress / 100) / guide.totalSections) * 100
      )
    )
  );

  const statusBadge = isSpeaking
    ? "SPEAKING"
    : isPaused
    ? "PAUSED"
    : isCompleted
    ? "COMPLETED"
    : guide.status === "error"
    ? "UNAVAILABLE"
    : "READY";

  return (
    <AnimatePresence>
      {guide.isOpen && (
        <motion.aside
          id="voice-guide-panel"
          role="dialog"
          aria-label="Portfolio Voice Guide"
          data-testid="voice-guide-panel"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.98 }}
          animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
          transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeOut" }}
          className="fixed z-[75] top-[80px] right-4 sm:right-6 w-[min(390px,calc(100vw-2rem))] sm:max-h-[calc(100svh-195px)] max-md:top-auto max-md:bottom-[calc(92px+env(safe-area-inset-bottom,0px))] max-md:left-3 max-md:right-3 max-md:w-auto max-md:max-h-[calc(100svh-180px)] overflow-y-auto border border-[var(--border-color)] bg-[var(--surface-primary)] text-[var(--text-primary)] shadow-[var(--shadow-card)]"
        >
          {/* Corner HUD accents */}
          <div className="pointer-events-none absolute top-1.5 left-1.5 w-2 h-2 border-t-2 border-l-2 border-[var(--accent)]" />
          <div className="pointer-events-none absolute top-1.5 right-1.5 w-2 h-2 border-t-2 border-r-2 border-[var(--accent)]" />

          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-3.5">
            <div className="flex items-center gap-3 min-w-0">
              <div
                aria-hidden="true"
                className="grid h-9 w-9 shrink-0 place-items-center border border-[var(--border-accent)] bg-[var(--surface-primary)] text-[var(--accent)]"
              >
                <div className="flex items-center gap-[3px] h-4">
                  {WAVE_DELAYS.map((delay, idx) => (
                    <span
                      key={idx}
                      className={`w-[2.5px] h-4 rounded-full bg-current transition-all ${
                        isSpeaking ? "voice-wave-bar" : "h-1.5 opacity-65"
                      }`}
                      style={isSpeaking ? { animationDelay: delay } : undefined}
                    />
                  ))}
                </div>
              </div>
              <div className="min-w-0">
                <h2 className="font-heading text-sm font-bold leading-tight text-[var(--text-primary)] truncate">
                  Portfolio Voice Guide
                </h2>
                <p className="font-mono text-[11px] text-[var(--accent)] tracking-wide truncate">
                  Maleesha&apos;s Digital Guide
                </p>
              </div>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => guide.setOpen(false)}
              aria-label="Close Portfolio Voice Guide"
              className="grid h-8 w-8 shrink-0 place-items-center border border-[var(--border-color)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            >
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div className="p-4 space-y-4">
            {/* Introduction */}
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {VOICE_GUIDE_INTRO}
            </p>

            {/* Browser Support Fallback */}
            {!guide.isSupported && (
              <div
                role="status"
                className="border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] p-3 text-xs text-[var(--status-warning-text)] font-mono leading-relaxed"
              >
                Web Speech audio synthesis is not available in this browser environment. All written portfolio sections remain fully accessible.
              </div>
            )}

            {/* Current Section Status + Progress */}
            <div className="border border-[var(--border-color)] bg-[var(--surface-secondary)] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                <span
                  data-testid="voice-guide-counter"
                  className="text-[var(--text-muted)] uppercase tracking-wider"
                >
                  Section {guide.activeSectionIndex + 1} of {guide.totalSections}
                </span>
                <span
                  data-testid="voice-guide-status"
                  className={`px-2 py-0.5 border text-[10px] font-bold tracking-widest ${
                    isSpeaking
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]"
                      : isPaused
                      ? "border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning-text)]"
                      : "border-[var(--border-color)] bg-[var(--surface-primary)] text-[var(--accent)]"
                  }`}
                >
                  {statusBadge}
                </span>
              </div>

              <div className="font-heading text-base font-bold text-[var(--text-primary)]">
                {guide.activeSectionTitle}
              </div>

              {guide.activeCue && (
                <div
                  data-testid="voice-guide-active-cue"
                  className="border border-[var(--border-accent)] bg-[var(--accent-highlight)] px-2.5 py-1.5 font-mono text-[10px] leading-snug text-[var(--text-primary)]"
                >
                  <span className="font-bold uppercase tracking-wider text-[var(--accent)]">
                    Spotlight {guide.activeCueIndex + 1}/{guide.activeSectionCues.length}:{" "}
                  </span>
                  <span>{guide.activeCue.label} — {guide.activeCue.summary}</span>
                </div>
              )}

              {/* Section / Narration Progress Bar */}
              <div
                aria-label="Narration progress"
                role="progressbar"
                aria-valuenow={guide.status === "idle" ? 0 : overallPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-1.5 w-full overflow-hidden bg-[var(--border-color)]"
              >
                <div
                  className="h-full bg-[var(--accent)] transition-all duration-300"
                  style={{ width: `${guide.status === "idle" && !isCompleted ? 0 : overallPercent}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[var(--text-muted)]">
                <span>
                  Language: <strong className="text-[var(--text-primary)]">{VOICE_LANGUAGES[guide.language].label}</strong>
                </span>
                {guide.playbackEngine === "studio" ? (
                  <span
                    className="truncate max-w-[200px]"
                    title={VOICE_LANGUAGES[guide.language].studioVoiceLabel}
                  >
                    Voice:{" "}
                    <strong className="text-[var(--accent)]">
                      {VOICE_LANGUAGES[guide.language].studioVoiceLabel}
                    </strong>
                  </span>
                ) : guide.selectedVoice ? (
                  <span className="truncate max-w-[190px]" title={guide.selectedVoice.name}>
                    Voice: <strong className="text-[var(--text-primary)]">{guide.selectedVoice.name}</strong>
                  </span>
                ) : (
                  <span>Voice: Unavailable</span>
                )}
              </div>
            </div>

            {/* Primary Playback Controls */}
            <div className="grid grid-cols-2 gap-2">
              {isSpeaking ? (
                <button
                  type="button"
                  onClick={guide.pause}
                  className="col-span-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[var(--accent)] text-[var(--accent-contrast)] font-mono text-xs font-bold uppercase tracking-wider hover:bg-[var(--accent-secondary)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                >
                  Pause
                </button>
              ) : isPaused ? (
                <button
                  type="button"
                  onClick={guide.resume}
                  className="col-span-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[var(--accent)] text-[var(--accent-contrast)] font-mono text-xs font-bold uppercase tracking-wider hover:bg-[var(--accent-secondary)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                >
                  Resume
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => guide.startTour(guide.activeSectionIndex)}
                  disabled={!guide.isSupported}
                  className="col-span-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[var(--accent)] text-[var(--accent-contrast)] font-mono text-xs font-bold uppercase tracking-wider hover:bg-[var(--accent-secondary)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                >
                  Start Tour
                </button>
              )}

              <button
                type="button"
                data-testid="tour-current-section"
                onClick={() => guide.startSectionTour(guide.activeSectionId)}
                disabled={!guide.isSupported}
                className={`col-span-2 px-3 py-2 border font-mono text-[11px] font-bold uppercase tracking-wider transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
                  guide.mode === "section" && isPlaybackActive
                    ? "border-[var(--accent)] bg-[var(--accent-highlight)] text-[var(--accent)]"
                    : "border-[var(--border-accent)] bg-[var(--surface-secondary)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
                }`}
              >
                {guide.mode === "section" && isPlaybackActive
                  ? `Touring Section: ${guide.activeSectionTitle}`
                  : `Tour This Section Only`}
              </button>

              <button
                type="button"
                onClick={guide.previousSection}
                className="px-3 py-2 border border-[var(--border-color)] bg-[var(--surface-secondary)] text-[var(--text-secondary)] font-mono text-[11px] font-semibold uppercase tracking-wider hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              >
                Previous Section
              </button>

              <button
                type="button"
                onClick={guide.nextSection}
                className="px-3 py-2 border border-[var(--border-color)] bg-[var(--surface-secondary)] text-[var(--text-secondary)] font-mono text-[11px] font-semibold uppercase tracking-wider hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              >
                Next Section
              </button>

              <button
                type="button"
                onClick={guide.replay}
                disabled={!guide.isSupported}
                className="px-3 py-2 border border-[var(--border-color)] bg-[var(--surface-secondary)] text-[var(--text-secondary)] font-mono text-[11px] font-semibold uppercase tracking-wider hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              >
                Replay
              </button>

              <button
                type="button"
                onClick={guide.stop}
                disabled={!isPlaybackActive && guide.status !== "completed"}
                className="px-3 py-2 border border-[var(--border-color)] bg-[var(--surface-secondary)] text-[var(--text-secondary)] font-mono text-[11px] font-semibold uppercase tracking-wider hover:border-[var(--status-error-border)] hover:text-[var(--status-error-text)] transition-colors disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              >
                Stop
              </button>
            </div>

            {/* Section Key Points / In-Section Highlights */}
            {guide.activeSectionCues.length > 0 && (
              <div data-testid="voice-guide-keypoints" className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                    Key Points · {guide.activeSectionCues.length}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={guide.previousCue}
                      aria-label="Previous key point"
                      className="px-2 py-0.5 border border-[var(--border-color)] bg-[var(--surface-secondary)] font-mono text-[10px] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                    >
                      Prev Point
                    </button>
                    <button
                      type="button"
                      onClick={guide.nextCue}
                      aria-label="Next key point"
                      className="px-2 py-0.5 border border-[var(--border-color)] bg-[var(--surface-secondary)] font-mono text-[10px] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                    >
                      Next Point
                    </button>
                  </div>
                </div>
                <div className="space-y-1">
                  {guide.activeSectionCues.map((cue, idx) => {
                    const isCueActive = idx === guide.activeCueIndex;
                    return (
                      <button
                        key={cue.id}
                        type="button"
                        data-testid={`voice-cue-btn-${cue.id}`}
                        onClick={() => guide.jumpToCue(idx, guide.isSupported)}
                        className={`w-full text-left px-2.5 py-1.5 border font-mono text-[10px] transition-colors flex items-center justify-between gap-2 ${
                          isCueActive
                            ? "border-[var(--accent)] bg-[var(--accent-highlight)] text-[var(--accent)] font-bold"
                            : "border-[var(--border-color)] bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        <span className="truncate">
                          0{idx + 1} · {cue.label}
                        </span>
                        {isCueActive && (
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)] animate-pulse"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quick Section Jump Pills */}
            <div>
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                Tour Sections
              </div>
              <div className="flex flex-wrap gap-1.5">
                {VOICE_TOUR_SECTIONS.map((sec, idx) => {
                  const selected = idx === guide.activeSectionIndex;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => guide.startTour(idx)}
                      disabled={!guide.isSupported}
                      className={`px-2 py-1 border font-mono text-[10px] transition-colors ${
                        selected
                          ? "border-[var(--accent)] bg-[var(--accent-highlight)] text-[var(--accent)] font-bold"
                          : "border-[var(--border-color)] bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      0{idx + 1} · {sec.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Language & Device Voice Selector */}
            <div className="space-y-2.5 pt-2 border-t border-[var(--border-color)]">
              <div>
                <span className="block mb-1.5 font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                  Narration Language
                </span>
                <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Narration language">
                  {LANGUAGE_ORDER.map((code) => {
                    const meta = VOICE_LANGUAGES[code];
                    const selected = guide.language === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => guide.setLanguage(code)}
                        aria-pressed={selected}
                        className={`px-2 py-1.5 border font-mono text-[11px] transition-colors ${
                          selected
                            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)] font-bold"
                            : "border-[var(--border-color)] bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        }`}
                      >
                        {meta.nativeLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {guide.isSupported && !guide.isLanguageAvailable && (
                <div
                  role="status"
                  data-testid="voice-availability-notice"
                  className="border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] p-2.5 text-[11px] text-[var(--status-warning-text)] font-mono leading-relaxed space-y-2"
                >
                  <p>
                    {VOICE_LANGUAGES[guide.language].label} ({VOICE_LANGUAGES[guide.language].bcp47}) speech voice was not detected on this device or browser.
                  </p>
                  {guide.availableLanguages.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {guide.availableLanguages.map((avail) => (
                        <button
                          key={avail}
                          type="button"
                          onClick={() => guide.setLanguage(avail)}
                          className="px-2 py-1 border border-[var(--border-accent)] bg-[var(--surface-primary)] text-[var(--accent)] font-mono text-[10px] font-bold uppercase hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] transition-colors"
                        >
                          Switch to {VOICE_LANGUAGES[avail].label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Playback Speed */}
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                  Speed
                </span>
                <div className="flex items-center gap-1" role="group" aria-label="Narration speed">
                  {[0.9, 1, 1.1].map((spd) => {
                    const activeSpeed = Math.abs(guide.playbackRate - spd) < 0.02;
                    return (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => guide.setPlaybackRate(spd)}
                        aria-pressed={activeSpeed}
                        className={`px-2 py-0.5 border font-mono text-[10px] transition-colors ${
                          activeSpeed
                            ? "border-[var(--accent)] bg-[var(--accent-highlight)] text-[var(--accent)] font-bold"
                            : "border-[var(--border-color)] bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
                        }`}
                      >
                        {spd.toFixed(1)}x
                      </button>
                    );
                  })}
                </div>
              </div>

              {(guide.playbackEngine === "studio" || guide.preferBrowserVoice) && (
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                    Voice Source
                  </span>
                  <div className="flex items-center gap-1" role="group" aria-label="Voice engine">
                    <button
                      type="button"
                      onClick={() => guide.setPreferBrowserVoice(false)}
                      aria-pressed={!guide.preferBrowserVoice}
                      className={`px-2 py-0.5 border font-mono text-[10px] transition-colors ${
                        !guide.preferBrowserVoice
                          ? "border-[var(--accent)] bg-[var(--accent-highlight)] text-[var(--accent)] font-bold"
                          : "border-[var(--border-color)] bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
                      }`}
                    >
                      Studio Neural
                    </button>
                    <button
                      type="button"
                      onClick={() => guide.setPreferBrowserVoice(true)}
                      aria-pressed={guide.preferBrowserVoice}
                      className={`px-2 py-0.5 border font-mono text-[10px] transition-colors ${
                        guide.preferBrowserVoice
                          ? "border-[var(--accent)] bg-[var(--accent-highlight)] text-[var(--accent)] font-bold"
                          : "border-[var(--border-color)] bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
                      }`}
                    >
                      Browser
                    </button>
                  </div>
                </div>
              )}

              {guide.playbackEngine === "browser" && guide.matchingVoices.length > 1 && (
                <div>
                  <label
                    htmlFor="voice-guide-voice-select"
                    className="block mb-1 font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)]"
                  >
                    Voice Profile
                  </label>
                  <select
                    id="voice-guide-voice-select"
                    value={guide.selectedVoice?.voiceURI ?? ""}
                    onChange={(e) => guide.setSelectedVoiceURI(e.target.value || null)}
                    className="w-full border border-[var(--border-color)] bg-[var(--surface-secondary)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--accent)] outline-none"
                  >
                    {guide.matchingVoices.map((v, idx) => (
                      <option key={`${v.voiceURI || v.name}::${v.lang}::${idx}`} value={v.voiceURI}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {guide.isRoboticFallbackVoice && (
                <div
                  role="status"
                  className="border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] p-2 font-mono text-[10px] text-[var(--status-warning-text)] leading-relaxed"
                >
                  Using basic OS speech voice ({guide.selectedVoice?.name}). Switch Voice Source to Studio Neural or select a Natural/Google voice for human quality.
                </div>
              )}

              {(guide.error || guide.notice) && guide.isLanguageAvailable && (
                <div
                  role="alert"
                  className="border border-[var(--status-error-border)] bg-[var(--status-error-bg)] p-2.5 font-mono text-[11px] text-[var(--status-error-text)]"
                >
                  {guide.error || guide.notice}
                </div>
              )}

              <label className="flex items-center justify-between gap-2 pt-1 cursor-pointer font-mono text-[11px] text-[var(--text-secondary)]">
                <span>Auto-scroll sections during tour</span>
                <input
                  type="checkbox"
                  checked={guide.autoScroll}
                  onChange={(e) => guide.setAutoScroll(e.target.checked)}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
              </label>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
