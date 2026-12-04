import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { ThemeProvider } from "@/components/ThemeProvider";
import { VoiceGuideProvider } from "@/components/VoiceGuideProvider";
import VoiceGuideButton from "@/components/VoiceGuideButton";
import VoiceGuidePanel from "@/components/VoiceGuidePanel";
import SectionListenButton from "@/components/SectionListenButton";
import Nav from "@/components/Nav";
import VeeBot from "@/components/VeeBot";
import ThemeToggle from "@/components/ThemeToggle";
import {
  VOICE_TOUR_SECTIONS,
  formatTextForSpeech,
  splitNarrationSegments,
} from "@/data/voiceGuide";
import { selectPreferredVoice } from "@/hooks/useSpeechSynthesis";
import { createMatchMedia } from "../vitest.setup";

interface MockUtterance {
  text: string;
  lang: string;
  rate: number;
  pitch: number;
  volume: number;
  voice: SpeechSynthesisVoice | null;
  onstart: ((ev: Event) => void) | null;
  onend: ((ev: Event) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
}

function installSpeechMock(voices: Array<Partial<SpeechSynthesisVoice>> = []) {
  const spoken: MockUtterance[] = [];
  const listeners = new Map<string, Set<() => void>>();

  const mockVoices: SpeechSynthesisVoice[] = voices.map((v, i) => ({
    default: i === 0,
    lang: v.lang ?? "en-US",
    localService: v.localService ?? true,
    name: v.name ?? `Mock Voice ${i + 1}`,
    voiceURI: v.voiceURI ?? `mock-voice-${i + 1}`,
  }));

  const cancel = vi.fn(() => {
    const active = spoken[spoken.length - 1];
    if (active?.onerror) {
      active.onerror({ error: "canceled" });
    }
  });
  const pause = vi.fn();
  const resume = vi.fn();

  const speak = vi.fn((u: MockUtterance) => {
    spoken.push(u);
    u.onstart?.(new Event("start"));
  });

  const synthMock = {
    getVoices: vi.fn(() => mockVoices),
    speak,
    cancel,
    pause,
    resume,
    addEventListener: vi.fn((ev: string, cb: () => void) => {
      if (!listeners.has(ev)) listeners.set(ev, new Set());
      listeners.get(ev)!.add(cb);
    }),
    removeEventListener: vi.fn((ev: string, cb: () => void) => {
      listeners.get(ev)?.delete(cb);
    }),
    onvoiceschanged: null as (() => void) | null,
    speaking: false,
    paused: false,
    pending: false,
  };

  class MockSpeechSynthesisUtterance {
    text: string;
    lang = "";
    rate = 1;
    pitch = 1;
    volume = 1;
    voice: SpeechSynthesisVoice | null = null;
    onstart: ((ev: Event) => void) | null = null;
    onend: ((ev: Event) => void) | null = null;
    onerror: ((ev: { error: string }) => void) | null = null;

    constructor(text: string) {
      this.text = text;
    }
  }

  Object.defineProperty(window, "speechSynthesis", {
    configurable: true,
    writable: true,
    value: synthMock,
  });
  Object.defineProperty(globalThis, "SpeechSynthesisUtterance", {
    configurable: true,
    writable: true,
    value: MockSpeechSynthesisUtterance,
  });

  return {
    synthMock,
    speak,
    spoken,
    emitVoicesChanged: (nextVoices: Array<Partial<SpeechSynthesisVoice>>) => {
      mockVoices.splice(
        0,
        mockVoices.length,
        ...nextVoices.map((v, i) => ({
          default: i === 0,
          lang: v.lang ?? "en-US",
          localService: v.localService ?? true,
          name: v.name ?? `Updated Voice ${i + 1}`,
          voiceURI: v.voiceURI ?? `updated-voice-${i + 1}`,
        }))
      );
      listeners.get("voiceschanged")?.forEach((cb) => cb());
    },
    completeCurrent: () => {
      const u = spoken[spoken.length - 1];
      u?.onend?.(new Event("end"));
    },
    failCurrent: (reason = "synthesis-failed") => {
      const u = spoken[spoken.length - 1];
      u?.onerror?.({ error: reason });
    },
  };
}

function renderWithGuide(ui?: React.ReactNode) {
  return render(
    <ThemeProvider>
      <VoiceGuideProvider>
        <Nav />
        <VoiceGuidePanel />
        {ui}
      </VoiceGuideProvider>
    </ThemeProvider>
  );
}

describe("Phase 16 — Interactive Portfolio Voice Guide", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.matchMedia = createMatchMedia();
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("curates all 8 required sections across English, Sinhala, and Tamil while keeping technical names intact", () => {
    expect(VOICE_TOUR_SECTIONS).toHaveLength(8);
    for (const sec of VOICE_TOUR_SECTIONS) {
      expect(sec.translations.en.script.length).toBeGreaterThan(30);
      expect(sec.translations.si.script.length).toBeGreaterThan(20);
      expect(sec.translations.ta.script.length).toBeGreaterThan(20);
    }
    const skillsSec = VOICE_TOUR_SECTIONS.find((s) => s.id === "skills")!;
    for (const lang of ["en", "si", "ta"] as const) {
      expect(skillsSec.translations[lang].script).toContain("PyTorch");
      expect(skillsSec.translations[lang].script).toContain("React");
      expect(skillsSec.translations[lang].script).toContain("YOLOv8");
      expect(skillsSec.translations[lang].script).toContain("PostgreSQL");
    }
    expect(splitNarrationSegments("One sentence. Two sentence! Three sentence?")).toHaveLength(3);
  });

  it("1-6. opens Voice Guide panel, runs tour, pauses, resumes, advances Prev/Next, replays, and stops cleanly", async () => {
    const mock = installSpeechMock([
      { name: "Microsoft Aria Online (Natural)", lang: "en-US", voiceURI: "aria" },
    ]);

    renderWithGuide();

    fireEvent.click(screen.getByTestId("voice-guide-toggle"));
    expect(screen.getByTestId("voice-guide-panel")).toBeInTheDocument();
    expect(screen.getByText(/Maleesha's Digital Guide/i)).toBeInTheDocument();
    expect(screen.getByTestId("voice-guide-counter")).toHaveTextContent(/Section 1 of 8/i);

    // Wait for async voice detection before starting playback
    await waitFor(() => {
      expect(screen.getByTestId("voice-guide-panel")).toHaveTextContent(/Microsoft Aria/i);
    });

    // Start tour
    fireEvent.click(screen.getByRole("button", { name: /^Start Tour$/i }));
    await waitFor(() => {
      expect(mock.speak).toHaveBeenCalled();
      expect(screen.getByTestId("voice-guide-status")).toHaveTextContent("SPEAKING");
    });

    // Pause & Resume
    fireEvent.click(screen.getByRole("button", { name: /^Pause$/i }));
    expect(mock.synthMock.pause).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("voice-guide-status")).toHaveTextContent("PAUSED");

    fireEvent.click(screen.getByRole("button", { name: /^Resume$/i }));
    expect(mock.synthMock.resume).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("voice-guide-status")).toHaveTextContent("SPEAKING");

    // Next Section -> section 2 (About Me)
    fireEvent.click(screen.getByRole("button", { name: /^Next Section$/i }));
    expect(screen.getByTestId("voice-guide-counter")).toHaveTextContent(/Section 2 of 8/i);

    // Previous Section -> back to section 1
    fireEvent.click(screen.getByRole("button", { name: /^Previous Section$/i }));
    expect(screen.getByTestId("voice-guide-counter")).toHaveTextContent(/Section 1 of 8/i);

    // Replay current section
    const prevCalls = mock.speak.mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: /^Replay$/i }));
    expect(mock.speak.mock.calls.length).toBeGreaterThan(prevCalls);

    // Stop cancels queued utterances and resets status
    fireEvent.click(screen.getByRole("button", { name: /^Stop$/i }));
    expect(mock.synthMock.cancel).toHaveBeenCalled();
    expect(screen.getByTestId("voice-guide-status")).toHaveTextContent("READY");

    // Escape closes panel
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByTestId("voice-guide-panel")).not.toBeInTheDocument();
    });
  });

  it("advances cleanly through queued utterances and transitions to next tour section on completion", async () => {
    const mock = installSpeechMock([{ name: "English Voice", lang: "en-GB", voiceURI: "en-gb" }]);
    renderWithGuide();

    fireEvent.click(screen.getByTestId("voice-guide-toggle"));
    await waitFor(() => {
      expect(screen.getByTestId("voice-guide-panel")).toHaveTextContent(/English Voice/i);
    });
    fireEvent.click(screen.getByRole("button", { name: /^Start Tour$/i }));

    const sec1Count = splitNarrationSegments(VOICE_TOUR_SECTIONS[0].translations.en.script).length;
    for (let i = 0; i < sec1Count; i++) {
      act(() => {
        mock.completeCurrent();
      });
    }

    await waitFor(() => {
      expect(screen.getByTestId("voice-guide-counter")).toHaveTextContent(/Section 2 of 8/i);
    });
  });

  it("7-8. individual section Listen buttons stop active tour cleanly, switch sections, and do not force scroll", async () => {
    const mock = installSpeechMock([{ name: "English Voice", lang: "en-US", voiceURI: "en" }]);
    const scrollSpy = vi.fn();
    Element.prototype.scrollIntoView = scrollSpy;

    renderWithGuide(
      <>
        <SectionListenButton sectionId="projects" />
        <SectionListenButton sectionId="contact" />
      </>
    );

    fireEvent.click(screen.getByTestId("listen-section-projects"));
    expect(mock.speak).toHaveBeenCalled();
    expect(scrollSpy).not.toHaveBeenCalled();

    const firstUtterance = mock.spoken[0];
    expect(firstUtterance.text).toContain("GitHub");

    // Switching directly to Contact cancels Projects and starts Contact
    fireEvent.click(screen.getByTestId("listen-section-contact"));
    expect(mock.synthMock.cancel).toHaveBeenCalled();
    const latestUtterance = mock.spoken[mock.spoken.length - 1];
    expect(latestUtterance.text).toContain("Maleesha Maddegoda");
    expect(scrollSpy).not.toHaveBeenCalled();
  });

  it("9-10. handles language switching, voiceschanged updates, and missing Sinhala/Tamil voice notices without silent cross-language fallback", async () => {
    const mock = installSpeechMock([{ name: "English Desktop", lang: "en-US", voiceURI: "en-1" }]);
    renderWithGuide();

    fireEvent.click(screen.getByTestId("voice-guide-toggle"));
    await waitFor(() => {
      expect(screen.getByTestId("voice-guide-panel")).toHaveTextContent(/English Desktop/i);
    });
    fireEvent.click(screen.getByRole("button", { name: "සිංහල" }));

    expect(screen.getByTestId("voice-availability-notice")).toHaveTextContent(
      /Sinhala \(si-LK\) speech voice was not detected/i
    );
    // Should offer an available language fallback button cleanly
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Switch to English/i })).toBeInTheDocument();
    });

    // Clicking Start Tour with missing Sinhala voice must NOT speak English silently
    const beforeCalls = mock.speak.mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: /^Start Tour$/i }));
    expect(mock.speak.mock.calls.length).toBe(beforeCalls);
    expect(screen.getByTestId("voice-guide-status")).toHaveTextContent("UNAVAILABLE");

    // When voiceschanged announces a si-LK voice, speaking succeeds in Sinhala
    act(() => {
      mock.emitVoicesChanged([
        { name: "English Desktop", lang: "en-US", voiceURI: "en-1" },
        { name: "Sinhala Voice", lang: "si-LK", voiceURI: "si-lk-1" },
      ]);
    });

    await waitFor(() => {
      expect(screen.queryByTestId("voice-availability-notice")).not.toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /^Start Tour$/i }));
    expect(mock.spoken[mock.spoken.length - 1].lang).toBe("si-LK");
  });

  it("11. degrades gracefully when browser lacks Web Speech API", () => {
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      writable: true,
      value: undefined,
    });

    renderWithGuide();
    fireEvent.click(screen.getByTestId("voice-guide-toggle"));

    expect(
      screen.getByText(/Web Speech audio synthesis is not available in this browser environment/i)
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Start Tour$/i })).toBeDisabled();
  });

  it("12-14. stops Voice Guide cleanly on route navigation, MAVIX open, and unmount without clearing MAVIX chat", async () => {
    const mock = installSpeechMock([{ name: "English Voice", lang: "en-US", voiceURI: "en" }]);
    const { unmount } = render(
      <ThemeProvider>
        <VoiceGuideProvider>
          <VoiceGuideButton />
          <VoiceGuidePanel />
          <VeeBot />
        </VoiceGuideProvider>
      </ThemeProvider>
    );

    fireEvent.click(screen.getByTestId("voice-guide-toggle"));
    fireEvent.click(screen.getByRole("button", { name: /^Start Tour$/i }));
    expect(screen.getByTestId("voice-guide-status")).toHaveTextContent("SPEAKING");

    // Route / history navigation stops playback
    act(() => {
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(mock.synthMock.cancel).toHaveBeenCalled();
    expect(screen.getByTestId("voice-guide-status")).toHaveTextContent("READY");

    // Restart Voice Guide, then open MAVIX -> stops Voice Guide and closes its panel without clearing MAVIX history
    fireEvent.click(screen.getByRole("button", { name: /^Start Tour$/i }));
    expect(screen.getByTestId("voice-guide-status")).toHaveTextContent("SPEAKING");

    fireEvent.click(screen.getByRole("button", { name: /Wake up MAVIX/i }));
    expect(screen.getByRole("dialog", { name: /Chat with MAVIX/i })).toBeInTheDocument();
    expect(screen.getByText(/Hi, I'm MAVIX/i)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByTestId("voice-guide-panel")).not.toBeInTheDocument();
    });

    // Re-open Voice Guide (closing MAVIX cleanly), restart, and unmount cancels speech
    fireEvent.click(screen.getByTestId("voice-guide-toggle"));
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: /Chat with MAVIX/i })).not.toBeInTheDocument();
    });
    expect(screen.getByTestId("voice-guide-status")).toHaveTextContent("READY");

    fireEvent.click(screen.getByRole("button", { name: /^Start Tour$/i }));
    const cancelCountBeforeUnmount = mock.synthMock.cancel.mock.calls.length;
    unmount();
    expect(mock.synthMock.cancel.mock.calls.length).toBeGreaterThan(cancelCountBeforeUnmount);
  });

  it("15 & 18. handles failed utterances gracefully and adapts cleanly across Dark/Light themes and reduced motion", async () => {
    window.matchMedia = createMatchMedia((q) => q.includes("prefers-reduced-motion"));
    const mock = installSpeechMock([{ name: "English Voice", lang: "en-US", voiceURI: "en" }]);

    render(
      <ThemeProvider>
        <VoiceGuideProvider>
          <ThemeToggle />
          <VoiceGuideButton />
          <VoiceGuidePanel />
        </VoiceGuideProvider>
      </ThemeProvider>
    );

    fireEvent.click(screen.getByTestId("voice-guide-toggle"));
    fireEvent.click(screen.getByRole("button", { name: /^Start Tour$/i }));

    act(() => {
      mock.failCurrent("audio-busy");
    });

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/Voice narration failed \(audio-busy\)/i);
    });

    // Toggle theme Light <-> Dark with Voice Guide open
    fireEvent.click(screen.getByTestId("theme-toggle"));
    await waitFor(() => {
      expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    });
    expect(screen.getByTestId("voice-guide-panel")).toBeInTheDocument();
  });

  it("deduplicates repeated device voices with identical voiceURI without React key warnings", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    installSpeechMock([
      {
        name: "Microsoft David - English (United States)",
        lang: "en-US",
        voiceURI: "Microsoft David - English (United States)",
      },
      {
        name: "Microsoft David - English (United States)",
        lang: "en-US",
        voiceURI: "Microsoft David - English (United States)",
      },
      {
        name: "Microsoft Zira - English (United States)",
        lang: "en-US",
        voiceURI: "Microsoft Zira - English (United States)",
      },
    ]);

    renderWithGuide();
    fireEvent.click(screen.getByTestId("voice-guide-toggle"));

    const select = await screen.findByLabelText(/Voice Profile/i);
    const options = Array.from(select.querySelectorAll("option"));
    expect(options).toHaveLength(2);
    expect(errorSpy).not.toHaveBeenCalled();

    errorSpy.mockRestore();
  });

  it("ranks neural and Google voices ahead of legacy robotic voices and formats technical acronyms for speech", () => {
    const preferred = selectPreferredVoice(
      [
        {
          name: "Microsoft David - English (United States)",
          lang: "en-US",
          voiceURI: "david",
          localService: true,
        },
        {
          name: "Google US English",
          lang: "en-US",
          voiceURI: "google-en",
          localService: false,
        },
        {
          name: "Microsoft AndrewMultilingual Online (Natural) - English (United States)",
          lang: "en-US",
          voiceURI: "andrew",
          localService: false,
        },
      ],
      "en"
    );
    expect(preferred?.voiceURI).toBe("andrew");

    const formatted = formatTextForSpeech(
      "Undergraduate at SLIIT working with YOLOv8, OpenCV, Next.js, and SQL.",
      "en"
    );
    expect(formatted).toContain("S L I I T");
    expect(formatted).toContain("Yolo v 8");
    expect(formatted).toContain("Open C V");
    expect(formatted).toContain("Next J S");
    expect(formatted).toContain("S Q L");
  });

  it("plays studio neural MP3 tracks with speed adjustment, tour advance, and automatic Web Speech fallback on audio error", async () => {
    const speechMock = installSpeechMock([
      { name: "Microsoft Andrew Online (Natural)", lang: "en-US", voiceURI: "andrew" },
    ]);

    const originalAudio = window.Audio;
    const createdAudios: Array<{
      src: string;
      preload: string;
      playbackRate: number;
      currentTime: number;
      duration: number;
      play: ReturnType<typeof vi.fn>;
      pause: ReturnType<typeof vi.fn>;
      load: ReturnType<typeof vi.fn>;
      removeAttribute: ReturnType<typeof vi.fn>;
      onplaying: (() => void) | null;
      ontimeupdate: (() => void) | null;
      onended: (() => void) | null;
      onerror: (() => void) | null;
    }> = [];

    const AudioMock = vi.fn().mockImplementation(function (this: Record<string, unknown>, src: string) {
      const instance = {
        src,
        preload: "auto",
        playbackRate: 1,
        currentTime: 0,
        duration: 10,
        play: vi.fn(() => {
          instance.onplaying?.();
          return Promise.resolve();
        }),
        pause: vi.fn(),
        load: vi.fn(),
        removeAttribute: vi.fn(),
        onplaying: null as (() => void) | null,
        ontimeupdate: null as (() => void) | null,
        onended: null as (() => void) | null,
        onerror: null as (() => void) | null,
      };
      createdAudios.push(instance);
      return instance;
    });
    Object.defineProperty(window, "Audio", {
      configurable: true,
      writable: true,
      value: AudioMock,
    });

    try {
      renderWithGuide();
      fireEvent.click(screen.getByTestId("voice-guide-toggle"));

      expect(screen.getByTestId("voice-guide-panel")).toHaveTextContent(/Andrew \(Neural Studio\)/i);

      fireEvent.click(screen.getByRole("button", { name: /^Start Tour$/i }));
      expect(createdAudios).toHaveLength(1);
      expect(createdAudios[0].src).toBe("/audio/en/home.mp3");
      expect(screen.getByTestId("voice-guide-status")).toHaveTextContent("SPEAKING");

      // Speed adjustment applies immediately
      fireEvent.click(screen.getByRole("button", { name: "1.1x" }));
      expect(createdAudios[0].playbackRate).toBe(1.1);

      // Pause & Resume drive HTMLAudioElement
      fireEvent.click(screen.getByRole("button", { name: /^Pause$/i }));
      expect(createdAudios[0].pause).toHaveBeenCalled();
      expect(screen.getByTestId("voice-guide-status")).toHaveTextContent("PAUSED");

      fireEvent.click(screen.getByRole("button", { name: /^Resume$/i }));
      expect(createdAudios[0].play).toHaveBeenCalledTimes(2);
      expect(screen.getByTestId("voice-guide-status")).toHaveTextContent("SPEAKING");

      // Audio ended advances automatically to section 2
      act(() => {
        createdAudios[0].onended?.();
      });
      await waitFor(() => {
        expect(createdAudios).toHaveLength(2);
        expect(createdAudios[1].src).toBe("/audio/en/about.mp3");
        expect(screen.getByTestId("voice-guide-counter")).toHaveTextContent(/Section 2 of 8/i);
      });

      // If studio audio errors out, fall back seamlessly to Web Speech synthesis
      act(() => {
        createdAudios[1].onerror?.();
      });
      await waitFor(() => {
        expect(speechMock.speak).toHaveBeenCalled();
      });
    } finally {
      Object.defineProperty(window, "Audio", {
        configurable: true,
        writable: true,
        value: originalAudio,
      });
    }
  });

  it("highlights key points inside a section during full tour and separate section tour", async () => {
    const mock = installSpeechMock([
      { name: "Microsoft Andrew Online (Natural)", lang: "en-US", voiceURI: "andrew" },
    ]);

    renderWithGuide(
      <div>
        <div data-testid="cue-home-identity" data-voice-cue="home-identity" />
        <div data-testid="cue-home-focus" data-voice-cue="home-focus" />
        <div data-testid="cue-about-bio" data-voice-cue="about-bio" />
      </div>
    );

    fireEvent.click(screen.getByTestId("voice-guide-toggle"));

    // Start Tour highlights point 1 (home-identity) immediately
    fireEvent.click(screen.getByRole("button", { name: /^Start Tour$/i }));
    await waitFor(() => {
      expect(screen.getByTestId("cue-home-identity")).toHaveAttribute("data-voice-highlighted", "true");
      expect(screen.getByTestId("voice-guide-active-cue")).toHaveTextContent(/Role & Identity/i);
    });

    // Advancing past first sentence updates highlight to home-focus (50-100%)
    act(() => {
      mock.completeCurrent();
    });
    await waitFor(() => {
      expect(screen.getByTestId("cue-home-focus")).toHaveAttribute("data-voice-highlighted", "true");
      expect(screen.getByTestId("cue-home-identity")).not.toHaveAttribute("data-voice-highlighted");
    });

    // Next Section switches to About Me and highlights about-bio; Stop clears highlights
    fireEvent.click(screen.getByRole("button", { name: /^Next Section$/i }));
    await waitFor(() => {
      expect(screen.getByTestId("cue-about-bio")).toHaveAttribute("data-voice-highlighted", "true");
    });

    // Separate in-section tour & manual Next/Prev Point stepping inside About Me
    fireEvent.click(screen.getByTestId("tour-current-section"));
    expect(screen.getByTestId("tour-current-section")).toHaveTextContent(/Touring Section: About Me/i);
    expect(screen.getByTestId("voice-guide-active-cue")).toHaveTextContent(/Academic Profile/i);

    fireEvent.click(screen.getByRole("button", { name: /Next key point/i }));
    expect(screen.getByTestId("voice-guide-active-cue")).toHaveTextContent(/Key Metrics/i);

    fireEvent.click(screen.getByRole("button", { name: /Previous key point/i }));
    expect(screen.getByTestId("voice-guide-active-cue")).toHaveTextContent(/Academic Profile/i);

    // Clicking a specific key point pill highlights it immediately
    fireEvent.click(screen.getByTestId("voice-cue-btn-about-capabilities"));
    expect(screen.getByTestId("voice-guide-active-cue")).toHaveTextContent(/Core Capabilities/i);

    // Stop clears all active DOM highlights
    fireEvent.click(screen.getByRole("button", { name: /^Stop$/i }));
    await waitFor(() => {
      expect(screen.queryByTestId("voice-guide-active-cue")).not.toBeInTheDocument();
      expect(screen.getByTestId("cue-about-bio")).not.toHaveAttribute("data-voice-highlighted");
    });
  });
});
