"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  VOICE_LANGUAGES,
  VOICE_SECTION_MAP,
  VOICE_TOUR_SECTIONS,
  type VoiceLanguage,
  type VoiceSectionId,
} from "@/data/voiceGuide";
import {
  useSpeechSynthesis,
  type SpeechPlaybackStatus,
  type SpeechVoiceInfo,
} from "@/hooks/useSpeechSynthesis";
import {
  PORTFOLIO_MAVIX_ACTIVE_EVENT,
  notifyVoiceGuideActive,
} from "@/lib/voiceEvents";
import { prefersReducedMotion } from "@/lib/webgl";

export type VoiceNarrationMode = "idle" | "tour" | "section";

export interface VoiceGuideContextValue {
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  toggleOpen: () => void;
  mode: VoiceNarrationMode;
  status: SpeechPlaybackStatus;
  language: VoiceLanguage;
  setLanguage: (lang: VoiceLanguage) => void;
  activeSectionId: VoiceSectionId;
  activeSectionIndex: number;
  totalSections: number;
  activeSectionTitle: string;
  progress: number;
  autoScroll: boolean;
  setAutoScroll: (enabled: boolean) => void;
  isSupported: boolean;
  isLanguageAvailable: boolean;
  availableLanguages: VoiceLanguage[];
  matchingVoices: SpeechVoiceInfo[];
  selectedVoice: SpeechVoiceInfo | null;
  setSelectedVoiceURI: (uri: string | null) => void;
  error: string | null;
  notice: string | null;
  announcement: string;
  startTour: (startIndex?: number) => void;
  listenToSection: (sectionId: VoiceSectionId) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  replay: () => void;
  nextSection: () => void;
  previousSection: () => void;
}

const VoiceGuideContext = createContext<VoiceGuideContextValue | null>(null);

export function useVoiceGuide(): VoiceGuideContextValue {
  const ctx = useContext(VoiceGuideContext);
  if (!ctx) {
    throw new Error("useVoiceGuide must be used inside <VoiceGuideProvider>");
  }
  return ctx;
}

/** Optional hook safe for components rendered standalone in isolated tests */
export function useOptionalVoiceGuide(): VoiceGuideContextValue | null {
  return useContext(VoiceGuideContext);
}

export function VoiceGuideProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<VoiceNarrationMode>("idle");
  const [language, setLanguageState] = useState<VoiceLanguage>("en");
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoScroll, setAutoScroll] = useState(true);
  const [tourCompleted, setTourCompleted] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const speech = useSpeechSynthesis(language);
  const {
    speak,
    stop: stopSpeech,
    pause: pauseSpeech,
    resume: resumeSpeech,
    clearFeedback,
    getVoicesForLanguage,
  } = speech;

  const modeRef = useRef<VoiceNarrationMode>("idle");
  const activeIndexRef = useRef(0);
  const languageRef = useRef<VoiceLanguage>("en");
  const autoScrollRef = useRef(true);
  const runTokenRef = useRef(0);
  const speakSectionAtRef = useRef<
    ((index: number, mode: "tour" | "section", lang?: VoiceLanguage, scroll?: boolean) => void) | null
  >(null);

  useEffect(() => {
    autoScrollRef.current = autoScroll;
  }, [autoScroll]);

  const scrollToSectionElement = useCallback((domId: string) => {
    if (typeof document === "undefined") return;
    const target = document.getElementById(domId);
    if (!target || typeof target.scrollIntoView !== "function") return;
    target.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }, []);

  const stop = useCallback(() => {
    runTokenRef.current += 1;
    modeRef.current = "idle";
    setMode("idle");
    setTourCompleted(false);
    stopSpeech();
    setAnnouncement("Voice narration stopped.");
  }, [stopSpeech]);

  const speakSectionAt = useCallback(
    (
      index: number,
      targetMode: "tour" | "section",
      targetLang: VoiceLanguage = languageRef.current,
      shouldScroll = targetMode === "tour"
    ) => {
      const clampedIndex = Math.max(0, Math.min(VOICE_TOUR_SECTIONS.length - 1, index));
      const section = VOICE_TOUR_SECTIONS[clampedIndex];
      const localized = section.translations[targetLang];
      const token = runTokenRef.current + 1;
      runTokenRef.current = token;

      modeRef.current = targetMode;
      activeIndexRef.current = clampedIndex;
      setMode(targetMode);
      setActiveIndex(clampedIndex);
      setTourCompleted(false);

      if (shouldScroll && autoScrollRef.current) {
        scrollToSectionElement(section.domId);
      }

      notifyVoiceGuideActive();

      const started = speak({
        text: localized.script,
        language: targetLang,
        onComplete: () => {
          if (runTokenRef.current !== token) return;
          if (modeRef.current === "tour") {
            const nextIdx = activeIndexRef.current + 1;
            if (nextIdx < VOICE_TOUR_SECTIONS.length) {
              speakSectionAtRef.current?.(nextIdx, "tour", languageRef.current, true);
            } else {
              modeRef.current = "idle";
              setMode("idle");
              setTourCompleted(true);
              setAnnouncement("Portfolio voice tour completed.");
            }
          } else {
            modeRef.current = "idle";
            setMode("idle");
            setAnnouncement(`Finished narrating ${localized.title}.`);
          }
        },
        onError: () => {
          if (runTokenRef.current !== token) return;
          modeRef.current = "idle";
          setMode("idle");
        },
      });

      if (!started) {
        modeRef.current = "idle";
        setMode("idle");
      } else {
        setAnnouncement(`Narrating section ${clampedIndex + 1} of ${VOICE_TOUR_SECTIONS.length}: ${localized.title}.`);
      }
    },
    [scrollToSectionElement, speak]
  );

  useEffect(() => {
    speakSectionAtRef.current = speakSectionAt;
  }, [speakSectionAt]);

  const startTour = useCallback(
    (startIndex = activeIndexRef.current) => {
      const idx = tourCompleted ? 0 : startIndex;
      speakSectionAt(idx, "tour", languageRef.current, true);
    },
    [speakSectionAt, tourCompleted]
  );

  const listenToSection = useCallback(
    (sectionId: VoiceSectionId) => {
      const idx = VOICE_TOUR_SECTIONS.findIndex((s) => s.id === sectionId);
      if (idx === -1) return;
      // If user clicks Listen on the already-active individual section while speaking, toggle off cleanly
      if (
        modeRef.current === "section" &&
        activeIndexRef.current === idx &&
        (speech.status === "speaking" || speech.status === "paused")
      ) {
        stop();
        return;
      }
      speakSectionAt(idx, "section", languageRef.current, false);
    },
    [speakSectionAt, speech.status, stop]
  );

  const pause = useCallback(() => {
    if (speech.status !== "speaking") return;
    pauseSpeech();
    setAnnouncement("Voice narration paused.");
  }, [pauseSpeech, speech.status]);

  const resume = useCallback(() => {
    if (speech.status !== "paused") return;
    notifyVoiceGuideActive();
    resumeSpeech();
    setAnnouncement("Voice narration resumed.");
  }, [resumeSpeech, speech.status]);

  const replay = useCallback(() => {
    const targetMode: "tour" | "section" = modeRef.current === "tour" ? "tour" : "section";
    speakSectionAt(activeIndexRef.current, targetMode, languageRef.current, false);
  }, [speakSectionAt]);

  const nextSection = useCallback(() => {
    const nextIdx =
      activeIndexRef.current + 1 < VOICE_TOUR_SECTIONS.length
        ? activeIndexRef.current + 1
        : 0;
    const isPlayingOrTour =
      modeRef.current === "tour" ||
      speech.status === "speaking" ||
      speech.status === "paused";

    if (isPlayingOrTour) {
      const targetMode = modeRef.current === "section" ? "section" : "tour";
      speakSectionAt(nextIdx, targetMode, languageRef.current, targetMode === "tour");
    } else {
      activeIndexRef.current = nextIdx;
      setActiveIndex(nextIdx);
      setTourCompleted(false);
    }
  }, [speakSectionAt, speech.status]);

  const previousSection = useCallback(() => {
    const prevIdx =
      activeIndexRef.current - 1 >= 0
        ? activeIndexRef.current - 1
        : VOICE_TOUR_SECTIONS.length - 1;
    const isPlayingOrTour =
      modeRef.current === "tour" ||
      speech.status === "speaking" ||
      speech.status === "paused";

    if (isPlayingOrTour) {
      const targetMode = modeRef.current === "section" ? "section" : "tour";
      speakSectionAt(prevIdx, targetMode, languageRef.current, targetMode === "tour");
    } else {
      activeIndexRef.current = prevIdx;
      setActiveIndex(prevIdx);
      setTourCompleted(false);
    }
  }, [speakSectionAt, speech.status]);

  const setLanguage = useCallback(
    (nextLang: VoiceLanguage) => {
      if (nextLang === languageRef.current) return;
      languageRef.current = nextLang;
      setLanguageState(nextLang);
      clearFeedback();
      if (speech.status === "speaking" || speech.status === "paused") {
        stop();
      }
      setAnnouncement(`Language changed to ${VOICE_LANGUAGES[nextLang].label}.`);
    },
    [clearFeedback, speech.status, stop]
  );

  // Stop Voice Guide and close its panel when MAVIX opens so they never compete or overlap
  useEffect(() => {
    const onMavixActive = () => {
      if (modeRef.current !== "idle" || speech.status === "speaking" || speech.status === "paused") {
        stop();
      }
      setIsOpen(false);
    };
    window.addEventListener(PORTFOLIO_MAVIX_ACTIVE_EVENT, onMavixActive);
    return () => window.removeEventListener(PORTFOLIO_MAVIX_ACTIVE_EVENT, onMavixActive);
  }, [speech.status, stop]);

  const setOpen = useCallback((open: boolean) => {
    setIsOpen(open);
    if (open) {
      window.setTimeout(() => notifyVoiceGuideActive(), 0);
    }
  }, []);

  const toggleOpen = useCallback(() => {
    const next = !isOpen;
    setIsOpen(next);
    if (next) {
      window.setTimeout(() => notifyVoiceGuideActive(), 0);
    }
  }, [isOpen]);

  // Cancel active narration cleanly on route/history navigation or unload
  useEffect(() => {
    const handleNavigation = () => {
      if (modeRef.current !== "idle") {
        stop();
      }
    };
    window.addEventListener("popstate", handleNavigation);
    window.addEventListener("hashchange", handleNavigation);
    window.addEventListener("pagehide", handleNavigation);
    return () => {
      window.removeEventListener("popstate", handleNavigation);
      window.removeEventListener("hashchange", handleNavigation);
      window.removeEventListener("pagehide", handleNavigation);
    };
  }, [stop]);

  const availableLanguages = useMemo<VoiceLanguage[]>(() => {
    return (["en", "si", "ta"] as VoiceLanguage[]).filter(
      (code) => getVoicesForLanguage(code).length > 0
    );
  }, [getVoicesForLanguage]);

  const activeSection = VOICE_TOUR_SECTIONS[activeIndex] ?? VOICE_TOUR_SECTIONS[0];
  const activeLocalized = activeSection.translations[language];

  const effectiveStatus: SpeechPlaybackStatus =
    tourCompleted && speech.status === "idle" ? "completed" : speech.status;

  const value: VoiceGuideContextValue = {
    isOpen,
    setOpen,
    toggleOpen,
    mode,
    status: effectiveStatus,
    language,
    setLanguage,
    activeSectionId: activeSection.id,
    activeSectionIndex: activeIndex,
    totalSections: VOICE_TOUR_SECTIONS.length,
    activeSectionTitle: activeLocalized.title,
    progress: speech.progress,
    autoScroll,
    setAutoScroll,
    isSupported: speech.isSupported,
    isLanguageAvailable: speech.isLanguageAvailable,
    availableLanguages,
    matchingVoices: speech.matchingVoices,
    selectedVoice: speech.selectedVoice,
    setSelectedVoiceURI: speech.setSelectedVoiceURI,
    error: speech.error,
    notice: speech.notice,
    announcement,
    startTour,
    listenToSection,
    pause,
    resume,
    stop,
    replay,
    nextSection,
    previousSection,
  };

  return (
    <VoiceGuideContext.Provider value={value}>
      {children}
      {/* Screen-reader live state announcement */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </VoiceGuideContext.Provider>
  );
}

export { VOICE_SECTION_MAP };
