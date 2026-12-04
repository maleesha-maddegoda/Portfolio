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
  type VoiceHighlightCue,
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
  activeSectionCues: VoiceHighlightCue[];
  activeCue: VoiceHighlightCue | null;
  activeCueIndex: number;
  activeHighlightId: string | null;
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
  startSectionTour: (sectionId?: VoiceSectionId) => void;
  listenToSection: (sectionId: VoiceSectionId) => void;
  jumpToCue: (cueIndex: number, autoPlay?: boolean) => void;
  nextCue: () => void;
  previousCue: () => void;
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
  const [manualCueIndex, setManualCueIndex] = useState<number | null>(null);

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
  const pendingAudioSeekRatioRef = useRef<number | null>(null);
  const highlightedElementsRef = useRef<Element[]>([]);
  const forceScrollNextHighlightRef = useRef(false);
  const speakSectionAtRef = useRef<
    | ((
        index: number,
        mode: "tour" | "section",
        lang?: VoiceLanguage,
        scroll?: boolean,
        startRatio?: number
      ) => void)
    | null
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
    pendingAudioSeekRatioRef.current = null;
    setMode("idle");
    setManualCueIndex(null);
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
      token: number,
      startRatio = 0
    ) => {
      const section = VOICE_TOUR_SECTIONS[index];
      const localized = section.translations[targetLang];
      const started = speak({
        text: localized.script,
        language: targetLang,
        rate: playbackRateRef.current * 0.96,
        startRatio,
        onComplete: () => {
          if (runTokenRef.current !== token) return;
          if (modeRef.current === "tour") {
            const nextIdx = activeIndexRef.current + 1;
            if (nextIdx < VOICE_TOUR_SECTIONS.length) {
              speakSectionAtRef.current?.(nextIdx, "tour", languageRef.current, true);
            } else {
              modeRef.current = "idle";
              setMode("idle");
              setManualCueIndex(null);
              setTourCompleted(true);
              setAnnouncement("Portfolio voice tour completed.");
            }
          } else {
            modeRef.current = "idle";
            setMode("idle");
            setManualCueIndex(null);
            setAnnouncement(`Finished narrating ${localized.title}.`);
          }
        },
        onError: () => {
          if (runTokenRef.current !== token) return;
          modeRef.current = "idle";
          setMode("idle");
          setManualCueIndex(null);
        },
      });

      if (!started) {
        modeRef.current = "idle";
        setMode("idle");
        setManualCueIndex(null);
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
      shouldScroll = targetMode === "tour",
      startRatio = 0
    ) => {
      const clampedIndex = Math.max(0, Math.min(VOICE_TOUR_SECTIONS.length - 1, index));
      const section = VOICE_TOUR_SECTIONS[clampedIndex];
      const localized = section.translations[targetLang];
      const token = runTokenRef.current + 1;
      runTokenRef.current = token;
      const clampedRatio = Math.max(0, Math.min(0.95, startRatio));

      modeRef.current = targetMode;
      activeIndexRef.current = clampedIndex;
      pendingAudioSeekRatioRef.current = clampedRatio > 0 ? clampedRatio : null;
      setMode(targetMode);
      setActiveIndex(clampedIndex);
      setManualCueIndex(null);
      setTourCompleted(false);
      teardownAudio();
      stopSpeech();
      setAudioError(null);
      setAudioProgress(Math.round(clampedRatio * 100));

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

        const applyPendingSeek = () => {
          const ratio = pendingAudioSeekRatioRef.current;
          if (ratio !== null && Number.isFinite(audio.duration) && audio.duration > 0) {
            pendingAudioSeekRatioRef.current = null;
            try {
              audio.currentTime = Math.min(audio.duration - 0.1, ratio * audio.duration);
            } catch {
              // ignore seek error before metadata
            }
          }
        };

        const fallbackToBrowserSpeech = () => {
          if (runTokenRef.current !== token) return;
          teardownAudio();
          setAudioStatus("idle");
          setStudioTemporarilyDisabled(true);
          playbackEngineRef.current = "browser";
          speakWithBrowserEngine(clampedIndex, targetMode, targetLang, token, clampedRatio);
        };

        audio.onplaying = () => {
          if (runTokenRef.current !== token) return;
          applyPendingSeek();
          setAudioStatus("speaking");
        };

        audio.ontimeupdate = () => {
          if (runTokenRef.current !== token) return;
          applyPendingSeek();
          if (Number.isFinite(audio.duration) && audio.duration > 0) {
            const pct = Math.min(100, Math.round((audio.currentTime / audio.duration) * 100));
            setAudioProgress(pct);
          }
        };

        audio.onended = () => {
          if (runTokenRef.current !== token) return;
          teardownAudio();
          setAudioProgress(100);
          setManualCueIndex(null);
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

      speakWithBrowserEngine(clampedIndex, targetMode, targetLang, token, clampedRatio);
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

  const startSectionTour = useCallback(
    (sectionId?: VoiceSectionId) => {
      const idx = sectionId
        ? VOICE_TOUR_SECTIONS.findIndex((s) => s.id === sectionId)
        : activeIndexRef.current;
      if (idx === -1) return;
      forceScrollNextHighlightRef.current = true;
      speakSectionAt(idx, "section", languageRef.current, true);
    },
    [speakSectionAt]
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
      setManualCueIndex(null);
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
      setManualCueIndex(null);
      setTourCompleted(false);
    }
  }, [activeRawStatus, speakSectionAt]);

  const jumpToCue = useCallback(
    (cueIndex: number, autoPlay = false) => {
      const section = VOICE_TOUR_SECTIONS[activeIndexRef.current] ?? VOICE_TOUR_SECTIONS[0];
      const cues = section.cues;
      if (cues.length === 0) return;

      const clampedCue = Math.max(0, Math.min(cues.length - 1, cueIndex));
      const cue = cues[clampedCue];
      forceScrollNextHighlightRef.current = true;
      setManualCueIndex(clampedCue);
      setAnnouncement(`Highlighting ${cue.label}: ${cue.summary}`);

      const isCurrentlyPlaying =
        activeRawStatus === "speaking" || activeRawStatus === "paused";

      if (isCurrentlyPlaying || autoPlay) {
        const ratio = Math.max(0, Math.min(0.95, cue.startPct / 100));
        if (audioRef.current && Number.isFinite(audioRef.current.duration) && audioRef.current.duration > 0) {
          try {
            audioRef.current.currentTime = ratio * audioRef.current.duration;
          } catch {
            // ignore seek error
          }
          setAudioProgress(cue.startPct);
          if (activeRawStatus === "paused") {
            resume();
          }
          return;
        }
        const targetMode = modeRef.current === "tour" ? "tour" : "section";
        speakSectionAt(activeIndexRef.current, targetMode, languageRef.current, false, ratio);
        setManualCueIndex(clampedCue);
      }
    },
    [activeRawStatus, resume, speakSectionAt]
  );

  const nextCue = useCallback(() => {
    const section = VOICE_TOUR_SECTIONS[activeIndexRef.current] ?? VOICE_TOUR_SECTIONS[0];
    if (section.cues.length === 0) return;
    const progressPct = playbackEngineRef.current === "studio" ? audioProgress : speech.progress;
    const isPlaybackActive = activeRawStatus === "speaking" || activeRawStatus === "paused";
    const autoIdx = isPlaybackActive
      ? section.cues.findIndex(
          (c, i) => progressPct >= c.startPct && (progressPct < c.endPct || i === section.cues.length - 1)
        )
      : -1;
    const currentIdx = manualCueIndex ?? (autoIdx >= 0 ? autoIdx : -1);
    const nextIdx = currentIdx + 1 < section.cues.length ? currentIdx + 1 : 0;
    jumpToCue(nextIdx, isPlaybackActive);
  }, [activeRawStatus, audioProgress, jumpToCue, manualCueIndex, speech.progress]);

  const previousCue = useCallback(() => {
    const section = VOICE_TOUR_SECTIONS[activeIndexRef.current] ?? VOICE_TOUR_SECTIONS[0];
    if (section.cues.length === 0) return;
    const progressPct = playbackEngineRef.current === "studio" ? audioProgress : speech.progress;
    const isPlaybackActive = activeRawStatus === "speaking" || activeRawStatus === "paused";
    const autoIdx = isPlaybackActive
      ? section.cues.findIndex(
          (c, i) => progressPct >= c.startPct && (progressPct < c.endPct || i === section.cues.length - 1)
        )
      : -1;
    const currentIdx = manualCueIndex ?? (autoIdx >= 0 ? autoIdx : 0);
    const prevIdx = currentIdx - 1 >= 0 ? currentIdx - 1 : section.cues.length - 1;
    jumpToCue(prevIdx, isPlaybackActive);
  }, [activeRawStatus, audioProgress, jumpToCue, manualCueIndex, speech.progress]);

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
  const activeSectionCues = activeSection.cues;
  const activeProgress = playbackEngine === "studio" ? audioProgress : speech.progress;

  const effectiveStatus: SpeechPlaybackStatus =
    tourCompleted && activeRawStatus === "idle" ? "completed" : activeRawStatus;

  const isPlaybackRunning =
    effectiveStatus === "speaking" || effectiveStatus === "paused";

  const computedCueIndex = useMemo(() => {
    if (!isPlaybackRunning || activeSectionCues.length === 0) return -1;
    const found = activeSectionCues.findIndex(
      (cue, idx) =>
        activeProgress >= cue.startPct &&
        (activeProgress < cue.endPct || idx === activeSectionCues.length - 1)
    );
    return found >= 0 ? found : 0;
  }, [activeProgress, activeSectionCues, isPlaybackRunning]);

  // Keep manual cue override until playback advances naturally past it
  const resolvedCueIndex =
    manualCueIndex !== null && (!isPlaybackRunning || computedCueIndex <= manualCueIndex)
      ? manualCueIndex
      : computedCueIndex;

  const activeCue =
    resolvedCueIndex >= 0 && resolvedCueIndex < activeSectionCues.length
      ? activeSectionCues[resolvedCueIndex]
      : null;
  const activeHighlightId = activeCue?.id ?? null;

  // Apply and clean up DOM spotlight highlights on matching [data-voice-cue] elements
  useEffect(() => {
    for (const el of highlightedElementsRef.current) {
      el.removeAttribute("data-voice-highlighted");
    }
    highlightedElementsRef.current = [];

    if (!activeHighlightId || typeof document === "undefined") {
      forceScrollNextHighlightRef.current = false;
      return;
    }

    const targets = Array.from(
      document.querySelectorAll(`[data-voice-cue="${activeHighlightId}"]`)
    );
    for (const el of targets) {
      el.setAttribute("data-voice-highlighted", "true");
    }
    highlightedElementsRef.current = targets;

    const shouldForce = forceScrollNextHighlightRef.current;
    forceScrollNextHighlightRef.current = false;

    if (targets.length > 0 && (autoScrollRef.current || shouldForce)) {
      const first = targets[0];
      const rect = first.getBoundingClientRect();
      const topSafe = 88;
      const bottomSafe = window.innerHeight - 96;
      const comfortablyVisible = rect.top >= topSafe && rect.bottom <= bottomSafe;

      if (shouldForce || !comfortablyVisible) {
        if (typeof first.scrollIntoView === "function") {
          first.scrollIntoView({
            behavior: prefersReducedMotion() ? "auto" : "smooth",
            block: "center",
          });
        }
      }
    }

    return () => {
      for (const el of highlightedElementsRef.current) {
        el.removeAttribute("data-voice-highlighted");
      }
      highlightedElementsRef.current = [];
    };
  }, [activeHighlightId]);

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
    activeSectionCues,
    activeCue,
    activeCueIndex: resolvedCueIndex,
    activeHighlightId,
    progress: activeProgress,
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
    startSectionTour,
    listenToSection,
    jumpToCue,
    nextCue,
    previousCue,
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
