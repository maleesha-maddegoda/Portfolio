"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  VOICE_LANGUAGES,
  formatTextForSpeech,
  splitNarrationSegments,
  type VoiceLanguage,
} from "@/data/voiceGuide";

export type SpeechPlaybackStatus = "idle" | "speaking" | "paused" | "completed" | "error";

export interface SpeechVoiceInfo {
  voiceURI: string;
  name: string;
  lang: string;
  localService: boolean;
}

export interface SpeakOptions {
  text: string;
  language: VoiceLanguage;
  voiceURI?: string | null;
  rate?: number;
  pitch?: number;
  volume?: number;
  startRatio?: number;
  onSegmentProgress?: (completed: number, total: number) => void;
  onComplete?: () => void;
  onError?: (reason: string) => void;
}

export interface UseSpeechSynthesisReturn {
  isSupported: boolean;
  status: SpeechPlaybackStatus;
  voices: SpeechVoiceInfo[];
  matchingVoices: SpeechVoiceInfo[];
  selectedVoice: SpeechVoiceInfo | null;
  isLanguageAvailable: boolean;
  progress: number;
  error: string | null;
  notice: string | null;
  setSelectedVoiceURI: (uri: string | null) => void;
  getVoicesForLanguage: (language: VoiceLanguage) => SpeechVoiceInfo[];
  speak: (options: SpeakOptions) => boolean;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  clearFeedback: () => void;
}

function getSpeechSynthesisApi(): SpeechSynthesis | null {
  if (typeof window === "undefined") return null;
  if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
    return null;
  }
  return window.speechSynthesis ?? null;
}

export function normalizeVoiceInfo(v: SpeechSynthesisVoice): SpeechVoiceInfo {
  return {
    voiceURI: v.voiceURI,
    name: v.name,
    lang: v.lang,
    localService: Boolean(v.localService),
  };
}

/**
 * Deduplicate browser voice entries that expose identical `voiceURI` (and lang)
 * so React option lists and selectors never hit duplicate-key collisions.
 */
function dedupeDeviceVoices(deviceVoices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  const seen = new Set<string>();
  const unique: SpeechSynthesisVoice[] = [];
  for (const voice of deviceVoices) {
    const key = voice.voiceURI || `${voice.name}::${voice.lang}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(voice);
  }
  return unique;
}

/**
 * Matches device voices strictly against the requested language family without
 * silently falling back to an unrelated language.
 */
export function filterVoicesForLanguage(
  voices: SpeechVoiceInfo[],
  language: VoiceLanguage
): SpeechVoiceInfo[] {
  const prefixes = VOICE_LANGUAGES[language].matchPrefixes;
  return voices.filter((voice) => {
    const normalizedLang = voice.lang.toLowerCase();
    return prefixes.some(
      (prefix) => normalizedLang === prefix || normalizedLang.startsWith(`${prefix}-`)
    );
  });
}

export function isLegacyRoboticVoice(voice: SpeechVoiceInfo | null): boolean {
  if (!voice) return false;
  if (/natural|neural|online|google|enhanced|premium/i.test(voice.name)) return false;
  return /microsoft (david|zira|mark|hazel|george|susan|richard|ravi|heera|kalpana|valluvar)|espeak|festival/i.test(
    voice.name
  );
}

function scoreVoiceNaturalness(voice: SpeechVoiceInfo, exactBcp: string): number {
  const name = voice.name.toLowerCase();
  let score = 0;

  if (/natural|neural|multilingual/.test(name)) score += 45;
  else if (/online/.test(name)) score += 35;
  else if (/google|enhanced|premium|siri/.test(name)) score += 30;
  else if (/ava|andrew|emma|brian|aria|jenny|ryan|libby|sonia|samantha|daniel|karen/.test(name)) score += 22;

  if (name.includes("andrew") || name.includes("ava")) score += 6;
  if (voice.lang.toLowerCase() === exactBcp) score += 12;
  if (!voice.localService) score += 4;
  if (isLegacyRoboticVoice(voice)) score -= 25;

  return score;
}

export function selectPreferredVoice(
  voices: SpeechVoiceInfo[],
  language: VoiceLanguage,
  preferredURI?: string | null
): SpeechVoiceInfo | null {
  const candidates = filterVoicesForLanguage(voices, language);
  if (candidates.length === 0) return null;

  if (preferredURI) {
    const exactMatch = candidates.find((v) => v.voiceURI === preferredURI);
    if (exactMatch) return exactMatch;
  }

  const exactBcp = VOICE_LANGUAGES[language].bcp47.toLowerCase();
  let bestVoice = candidates[0];
  let bestScore = scoreVoiceNaturalness(bestVoice, exactBcp);

  for (let i = 1; i < candidates.length; i++) {
    const candidate = candidates[i];
    const score = scoreVoiceNaturalness(candidate, exactBcp);
    if (score > bestScore) {
      bestVoice = candidate;
      bestScore = score;
    }
  }

  return bestVoice;
}

const subscribeNoop = () => () => {};

export function useSpeechSynthesis(activeLanguage: VoiceLanguage = "en"): UseSpeechSynthesisReturn {
  const isSupported = useSyncExternalStore(
    subscribeNoop,
    () => Boolean(getSpeechSynthesisApi()),
    () => false
  );
  const [status, setStatus] = useState<SpeechPlaybackStatus>("idle");
  const [voices, setVoices] = useState<SpeechVoiceInfo[]>([]);
  const [voiceByLang, setVoiceByLang] = useState<Partial<Record<VoiceLanguage, string>>>({});
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const sessionIdRef = useRef(0);
  const statusRef = useRef<SpeechPlaybackStatus>("idle");
  const rawVoicesRef = useRef<SpeechSynthesisVoice[]>([]);

  const updateStatus = useCallback((next: SpeechPlaybackStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const syncVoices = useCallback(() => {
    const synth = getSpeechSynthesisApi();
    if (!synth) {
      setVoices([]);
      rawVoicesRef.current = [];
      return;
    }

    try {
      const deviceVoices = dedupeDeviceVoices(synth.getVoices() || []);
      rawVoicesRef.current = deviceVoices;
      setVoices(deviceVoices.map(normalizeVoiceInfo));
    } catch {
      setVoices([]);
      rawVoicesRef.current = [];
    }
  }, []);

  useEffect(() => {
    const synth = getSpeechSynthesisApi();
    if (!synth) return;

    const initTimer = window.setTimeout(syncVoices, 0);
    const onVoicesChanged = () => syncVoices();
    if (typeof synth.addEventListener === "function") {
      synth.addEventListener("voiceschanged", onVoicesChanged);
    } else {
      synth.onvoiceschanged = onVoicesChanged;
    }

    return () => {
      window.clearTimeout(initTimer);
      if (typeof synth.removeEventListener === "function") {
        synth.removeEventListener("voiceschanged", onVoicesChanged);
      } else if (synth.onvoiceschanged === onVoicesChanged) {
        synth.onvoiceschanged = null;
      }
    };
  }, [syncVoices]);

  const stop = useCallback(() => {
    sessionIdRef.current += 1;
    const synth = getSpeechSynthesisApi();
    if (synth) {
      try {
        synth.cancel();
      } catch {
        // Ignore cancellation failures on partially torn-down tabs
      }
    }
    setProgress(0);
    setError(null);
    updateStatus("idle");
  }, [updateStatus]);

  // Ensure active audio stops cleanly on unmount
  useEffect(() => {
    return () => {
      sessionIdRef.current += 1;
      const synth = getSpeechSynthesisApi();
      if (synth) {
        try {
          synth.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const getVoicesForLanguage = useCallback(
    (language: VoiceLanguage) => filterVoicesForLanguage(voices, language),
    [voices]
  );

  const setSelectedVoiceURI = useCallback(
    (uri: string | null) => {
      setVoiceByLang((prev) => {
        const next = { ...prev };
        if (uri) next[activeLanguage] = uri;
        else delete next[activeLanguage];
        return next;
      });
    },
    [activeLanguage]
  );

  const speak = useCallback(
    (options: SpeakOptions): boolean => {
      const synth = getSpeechSynthesisApi();
      if (!synth) {
        setError("Speech synthesis is not supported in this browser.");
        updateStatus("error");
        options.onError?.("Speech synthesis is not supported in this browser.");
        return false;
      }

      // Refresh voice list synchronously if voices loaded lazily before voiceschanged fired
      let currentVoices = voices;
      let currentRawVoices = rawVoicesRef.current;
      if (currentVoices.length === 0) {
        try {
          const fresh = dedupeDeviceVoices(synth.getVoices() || []);
          if (fresh.length > 0) {
            currentRawVoices = fresh;
            rawVoicesRef.current = fresh;
            currentVoices = fresh.map(normalizeVoiceInfo);
            setVoices(currentVoices);
          }
        } catch {
          // ignore
        }
      }

      const matching = filterVoicesForLanguage(currentVoices, options.language);
      const requestedVoiceURI = options.voiceURI ?? voiceByLang[options.language] ?? null;

      if (matching.length === 0) {
        const langMeta = VOICE_LANGUAGES[options.language];
        const msg =
          currentVoices.length === 0
            ? `No speech voices are currently available for ${langMeta.label} on this device.`
            : `${langMeta.label} (${langMeta.bcp47}) voice is unavailable on this browser or OS. Switch to English or install a ${langMeta.label} system voice.`;
        sessionIdRef.current += 1;
        try {
          synth.cancel();
        } catch {
          // ignore
        }
        setNotice(msg);
        setError(msg);
        updateStatus("error");
        options.onError?.(msg);
        return false;
      }

      const chosenInfo = selectPreferredVoice(currentVoices, options.language, requestedVoiceURI);
      const chosenRawVoice = chosenInfo
        ? currentRawVoices.find((v) => v.voiceURI === chosenInfo.voiceURI) ?? null
        : null;

      if (requestedVoiceURI && chosenInfo && chosenInfo.voiceURI !== requestedVoiceURI) {
        setNotice(`Preferred voice unavailable; using ${chosenInfo.name}.`);
      } else {
        setNotice(null);
      }

      const preparedSpeech = formatTextForSpeech(options.text, options.language);
      const segments = splitNarrationSegments(preparedSpeech);
      if (segments.length === 0) {
        updateStatus("completed");
        setProgress(100);
        options.onComplete?.();
        return true;
      }

      const nextSessionId = sessionIdRef.current + 1;
      sessionIdRef.current = nextSessionId;

      try {
        synth.cancel();
      } catch {
        // ignore
      }

      const startIndex =
        typeof options.startRatio === "number" && options.startRatio > 0
          ? Math.min(segments.length - 1, Math.max(0, Math.floor(options.startRatio * segments.length)))
          : 0;

      setError(null);
      setProgress(Math.round((startIndex / segments.length) * 100));
      updateStatus("speaking");

      const speakAtIndex = (index: number) => {
        if (sessionIdRef.current !== nextSessionId) return;

        if (index >= segments.length) {
          setProgress(100);
          updateStatus("completed");
          options.onComplete?.();
          return;
        }

        const utterance = new SpeechSynthesisUtterance(segments[index]);
        utterance.lang = chosenRawVoice?.lang || VOICE_LANGUAGES[options.language].bcp47;
        utterance.rate = options.rate ?? 0.96;
        utterance.pitch = options.pitch ?? 1.0;
        utterance.volume = options.volume ?? 1.0;
        if (chosenRawVoice) {
          utterance.voice = chosenRawVoice;
        }

        utterance.onstart = () => {
          if (sessionIdRef.current !== nextSessionId) return;
          if (statusRef.current === "paused") return;
          updateStatus("speaking");
        };

        utterance.onend = () => {
          if (sessionIdRef.current !== nextSessionId) return;
          const completedCount = index + 1;
          const pct = Math.round((completedCount / segments.length) * 100);
          setProgress(pct);
          options.onSegmentProgress?.(completedCount, segments.length);
          speakAtIndex(index + 1);
        };

        utterance.onerror = (event) => {
          if (sessionIdRef.current !== nextSessionId) return;
          const reason = event?.error || "interrupted";
          if (reason === "canceled" || reason === "interrupted") {
            return;
          }
          const errMsg =
            reason === "not-allowed"
              ? "Audio playback requires a direct click in this browser. Click Start Tour or Listen to play."
              : `Voice narration failed (${reason}).`;
          setError(errMsg);
          updateStatus("error");
          options.onError?.(errMsg);
        };

        synth.speak(utterance);
      };

      speakAtIndex(startIndex);
      return true;
    },
    [updateStatus, voiceByLang, voices]
  );

  const pause = useCallback(() => {
    const synth = getSpeechSynthesisApi();
    if (!synth || statusRef.current !== "speaking") return;
    try {
      synth.pause();
      updateStatus("paused");
    } catch {
      // ignore
    }
  }, [updateStatus]);

  const resume = useCallback(() => {
    const synth = getSpeechSynthesisApi();
    if (!synth || statusRef.current !== "paused") return;
    try {
      synth.resume();
      updateStatus("speaking");
    } catch {
      // ignore
    }
  }, [updateStatus]);

  const clearFeedback = useCallback(() => {
    setError(null);
    setNotice(null);
  }, []);

  const matchingVoices = filterVoicesForLanguage(voices, activeLanguage);
  const selectedVoice = selectPreferredVoice(
    voices,
    activeLanguage,
    voiceByLang[activeLanguage] ?? null
  );

  return {
    isSupported,
    status,
    voices,
    matchingVoices,
    selectedVoice,
    isLanguageAvailable: matchingVoices.length > 0,
    progress,
    error,
    notice,
    setSelectedVoiceURI,
    getVoicesForLanguage,
    speak,
    pause,
    resume,
    stop,
    clearFeedback,
  };
}
