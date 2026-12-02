"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  VOICE_LANGUAGES,
  VOICE_SECTION_MAP,
  VOICE_TOUR_SECTIONS,
  getStudioAudioUrl,
  type VoiceLanguage,
  type VoiceSectionId,
} from "@/data/voiceGuide";
import {
  isLegacyRoboticVoice,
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
export type VoicePlaybackEngine = "studio" | "browser";

const subscribeNoop = () => () => {};

function supportsStudioHtmlAudio(): boolean {
  if (typeof window === "undefined" || typeof window.Audio !== "function") return false;
  const ua = typeof window.navigator?.userAgent === "string" ? window.navigator.userAgent : "";
  const isMockAudio =
    typeof (window.Audio as unknown as { mock?: unknown }).mock !== "undefined";
  if (/jsdom/i.test(ua) && !isMockAudio) return false;
  return true;
}

export interface VoiceGuideContextValue {
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  toggleOpen: () => void;
  mode: VoiceNarrationMode;
  status: SpeechPlaybackStatus;
  playbackEngine: VoicePlaybackEngine;
  preferBrowserVoice: boolean;
  setPreferBrowserVoice: (prefer: boolean) => void;
  playbackRate: number;
  setPlaybackRate: (rate: number) => void;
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
  isRoboticFallbackVoice: boolean;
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
  const [preferBrowserVoice, setPreferBrowserVoiceState] = useState(false);
  const [playbackRate, setPlaybackRateState] = useState(1);

  const [audioStatus, setAudioStatus] = useState<SpeechPlaybackStatus>("idle");
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [studioTemporarilyDisabled, setStudioTemporarilyDisabled] = useState(false);

  const studioCapable = useSyncExternalStore(
    subscribeNoop,
    () => supportsStudioHtmlAudio(),
    () => false
  );
  const playbackEngine: VoicePlaybackEngine =
    studioCapable && !preferBrowserVoice && !studioTemporarilyDisabled ? "studio" : "browser";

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
  const playbackRateRef = useRef(1);
  const playbackEngineRef = useRef<VoicePlaybackEngine>("browser");
  const runTokenRef = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speakSectionAtRef = useRef<
    ((index: number, mode: "tour" | "section", lang?: VoiceLanguage, scroll?: boolean) => void) | null
  >(null);

  useEffect(() => {
    autoScrollRef.current = autoScroll;
  }, [autoScroll]);

  useEffect(() => {
    playbackRateRef.current = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    playbackEngineRef.current = playbackEngine;
  }, [playbackEngine]);

  const teardownAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audioRef.current = null;
    audio.onplaying = null;
    audio.ontimeupdate = null;
    audio.onended = null;
    audio.onerror = null;
    try {
      audio.pause();
      audio.removeAttribute("src");
      if (typeof audio.load === "function") audio.load();
    } catch {
      // ignore teardown errors on partial audio elements
    }
  }, []);

  useEffect(() => {
    return () => {
      teardownAudio();
    };
  }, [teardownAudio]);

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
    teardownAudio();
    setAudioProgress(0);
    setAudioError(null);
    setAudioStatus("idle");
    stopSpeech();
    setAnnouncement("Voice narration stopped.");
  }, [stopSpeech, teardownAudio]);

  const speakWithBrowserEngine = useCallback(
    (
      index: number,
      targetMode: "tour" | "section",
      targetLang: VoiceLanguage,
      token: number
    ) => {
      const section = VOICE_TOUR_SECTIONS[index];
      const localized = section.translations[targetLang];
      const started = speak({
        text: localized.script,
        language: targetLang,
        rate: playbackRateRef.current * 0.96,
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
        setAnnouncement(
          `Narrating section ${index + 1} of ${VOICE_TOUR_SECTIONS.length}: ${localized.title}.`
        );
      }
    },
    [speak]
  );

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
      teardownAudio();
      stopSpeech();
      setAudioError(null);
      setAudioProgress(0);

      if (shouldScroll && autoScrollRef.current) {
        scrollToSectionElement(section.domId);
      }

      notifyVoiceGuideActive();

      if (playbackEngineRef.current === "studio" && studioCapable && !preferBrowserVoice) {
        const audio = new window.Audio(getStudioAudioUrl(section.id, targetLang));
        audio.preload = "auto";
        audio.playbackRate = playbackRateRef.current;
        audioRef.current = audio;
        setAudioStatus("speaking");
        setAnnouncement(
          `Narrating section ${clampedIndex + 1} of ${VOICE_TOUR_SECTIONS.length}: ${localized.title}.`
        );

        const fallbackToBrowserSpeech = () => {
          if (runTokenRef.current !== token) return;
          teardownAudio();
          setAudioStatus("idle");
          setStudioTemporarilyDisabled(true);
          playbackEngineRef.current = "browser";
          speakWithBrowserEngine(clampedIndex, targetMode, targetLang, token);
        };

        audio.onplaying = () => {
          if (runTokenRef.current !== token) return;
          setAudioStatus("speaking");
        };

        audio.ontimeupdate = () => {
          if (runTokenRef.current !== token) return;
          if (Number.isFinite(audio.duration) && audio.duration > 0) {
            const pct = Math.min(100, Math.round((audio.currentTime / audio.duration) * 100));
            setAudioProgress(pct);
          }
        };

        audio.onended = () => {
          if (runTokenRef.current !== token) return;
          teardownAudio();
          setAudioProgress(100);
          if (modeRef.current === "tour") {
            const nextIdx = activeIndexRef.current + 1;
            if (nextIdx < VOICE_TOUR_SECTIONS.length) {
              speakSectionAtRef.current?.(nextIdx, "tour", languageRef.current, true);
            } else {
              modeRef.current = "idle";
              setMode("idle");
              setAudioStatus("completed");
              setTourCompleted(true);
              setAnnouncement("Portfolio voice tour completed.");
            }
          } else {
            modeRef.current = "idle";
            setMode("idle");
            setAudioStatus("completed");
            setAnnouncement(`Finished narrating ${localized.title}.`);
          }
        };

        audio.onerror = () => {
          fallbackToBrowserSpeech();
        };

        try {
          const playPromise = audio.play();
          if (playPromise && typeof playPromise.catch === "function") {
            playPromise.catch((err: unknown) => {
              if (runTokenRef.current !== token) return;
              const errName =
                err && typeof err === "object" && "name" in err
                  ? String((err as { name: string }).name)
                  : "";
              if (errName === "NotAllowedError") {
                teardownAudio();
                modeRef.current = "idle";
                setMode("idle");
                setAudioStatus("error");
                setAudioError(
                  "Audio playback requires a direct click in this browser. Click Start Tour or Listen to play."
                );
                return;
              }
              if (errName === "AbortError") return;
              fallbackToBrowserSpeech();
            });
          }
        } catch {
          fallbackToBrowserSpeech();
        }
        return;
      }

      speakWithBrowserEngine(clampedIndex, targetMode, targetLang, token);
    },
    [preferBrowserVoice, scrollToSectionElement, speakWithBrowserEngine, stopSpeech, studioCapable, teardownAudio]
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

  const activeRawStatus: SpeechPlaybackStatus =
    playbackEngine === "studio" ? audioStatus : speech.status;

  const setPreferBrowserVoice = useCallback(
    (prefer: boolean) => {
      if (activeRawStatus === "speaking" || activeRawStatus === "paused") {
        stop();
      }
      setStudioTemporarilyDisabled(false);
      setPreferBrowserVoiceState(prefer);
    },
    [activeRawStatus, stop]
  );

  const setPlaybackRate = useCallback((rate: number) => {
    const clamped = Math.max(0.85, Math.min(1.25, rate));
    playbackRateRef.current = clamped;
    setPlaybackRateState(clamped);
    if (audioRef.current) {
      audioRef.current.playbackRate = clamped;
    }
  }, []);

  const listenToSection = useCallback(
    (sectionId: VoiceSectionId) => {
      const idx = VOICE_TOUR_SECTIONS.findIndex((s) => s.id === sectionId);
      if (idx === -1) return;
      // If user clicks Listen on the already-active individual section while speaking, toggle off cleanly
      if (
        modeRef.current === "section" &&
        activeIndexRef.current === idx &&
        (activeRawStatus === "speaking" || activeRawStatus === "paused")
      ) {
        stop();
        return;
      }
      speakSectionAt(idx, "section", languageRef.current, false);
    },
    [activeRawStatus, speakSectionAt, stop]
  );

  const pause = useCallback(() => {
    if (activeRawStatus !== "speaking") return;
    if (audioRef.current) {
      try {
        audioRef.current.pause();
      } catch {
        // ignore
      }
      setAudioStatus("paused");
    } else {
      pauseSpeech();
    }
    setAnnouncement("Voice narration paused.");
  }, [activeRawStatus, pauseSpeech]);

  const resume = useCallback(() => {
    if (activeRawStatus !== "paused") return;
    notifyVoiceGuideActive();
    if (audioRef.current) {
      try {
        const res = audioRef.current.play();
        if (res && typeof res.catch === "function") {
          res.catch(() => {
            setAudioError("Unable to resume audio playback in this browser.");
            setAudioStatus("error");
          });
        }
      } catch {
        setAudioError("Unable to resume audio playback in this browser.");
        setAudioStatus("error");
      }
      setAudioStatus("speaking");
    } else {
      resumeSpeech();
    }
    setAnnouncement("Voice narration resumed.");
  }, [activeRawStatus, resumeSpeech]);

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
      activeRawStatus === "speaking" ||
      activeRawStatus === "paused";

    if (isPlayingOrTour) {
      const targetMode = modeRef.current === "section" ? "section" : "tour";
      speakSectionAt(nextIdx, targetMode, languageRef.current, targetMode === "tour");
    } else {
      activeIndexRef.current = nextIdx;
      setActiveIndex(nextIdx);
      setTourCompleted(false);
    }
  }, [activeRawStatus, speakSectionAt]);

  const previousSection = useCallback(() => {
    const prevIdx =
      activeIndexRef.current - 1 >= 0
        ? activeIndexRef.current - 1
        : VOICE_TOUR_SECTIONS.length - 1;
    const isPlayingOrTour =
      modeRef.current === "tour" ||
      activeRawStatus === "speaking" ||
      activeRawStatus === "paused";

    if (isPlayingOrTour) {
      const targetMode = modeRef.current === "section" ? "section" : "tour";
      speakSectionAt(prevIdx, targetMode, languageRef.current, targetMode === "tour");
    } else {
      activeIndexRef.current = prevIdx;
      setActiveIndex(prevIdx);
      setTourCompleted(false);
    }
  }, [activeRawStatus, speakSectionAt]);

  const setLanguage = useCallback(
    (nextLang: VoiceLanguage) => {
      if (nextLang === languageRef.current) return;
      languageRef.current = nextLang;
      setLanguageState(nextLang);
      clearFeedback();
      setAudioError(null);
      if (activeRawStatus === "speaking" || activeRawStatus === "paused") {
        stop();
      }
      setAnnouncement(`Language changed to ${VOICE_LANGUAGES[nextLang].label}.`);
    },
    [activeRawStatus, clearFeedback, stop]
  );

  // Stop Voice Guide and close its panel when MAVIX opens so they never compete or overlap
  useEffect(() => {
    const onMavixActive = () => {
      if (
        modeRef.current !== "idle" ||
        activeRawStatus === "speaking" ||
        activeRawStatus === "paused"
      ) {
        stop();
      }
      setIsOpen(false);
    };
    window.addEventListener(PORTFOLIO_MAVIX_ACTIVE_EVENT, onMavixActive);
    return () => window.removeEventListener(PORTFOLIO_MAVIX_ACTIVE_EVENT, onMavixActive);
  }, [activeRawStatus, stop]);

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
    if (playbackEngine === "studio") return ["en", "si", "ta"];
    return (["en", "si", "ta"] as VoiceLanguage[]).filter(
      (code) => getVoicesForLanguage(code).length > 0
    );
  }, [getVoicesForLanguage, playbackEngine]);

  const activeSection = VOICE_TOUR_SECTIONS[activeIndex] ?? VOICE_TOUR_SECTIONS[0];
  const activeLocalized = activeSection.translations[language];

  const effectiveStatus: SpeechPlaybackStatus =
    tourCompleted && activeRawStatus === "idle" ? "completed" : activeRawStatus;

  const isRoboticFallbackVoice =
    playbackEngine === "browser" && isLegacyRoboticVoice(speech.selectedVoice);

  const value: VoiceGuideContextValue = {
    isOpen,
    setOpen,
    toggleOpen,
    mode,
    status: effectiveStatus,
    playbackEngine,
    preferBrowserVoice,
    setPreferBrowserVoice,
    playbackRate,
    setPlaybackRate,
    language,
    setLanguage,
    activeSectionId: activeSection.id,
    activeSectionIndex: activeIndex,
    totalSections: VOICE_TOUR_SECTIONS.length,
    activeSectionTitle: activeLocalized.title,
    progress: playbackEngine === "studio" ? audioProgress : speech.progress,
    autoScroll,
    setAutoScroll,
    isSupported: playbackEngine === "studio" ? true : speech.isSupported,
    isLanguageAvailable: playbackEngine === "studio" ? true : speech.isLanguageAvailable,
    isRoboticFallbackVoice,
    availableLanguages,
    matchingVoices: speech.matchingVoices,
    selectedVoice: speech.selectedVoice,
    setSelectedVoiceURI: speech.setSelectedVoiceURI,
    error: playbackEngine === "studio" ? audioError : speech.error,
    notice: playbackEngine === "studio" ? null : speech.notice,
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
