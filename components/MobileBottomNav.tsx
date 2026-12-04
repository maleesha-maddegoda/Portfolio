"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { personalInfo } from "@/data/portfolio";
import { SHOW_ACHIEVEMENTS } from "@/lib/sections";
import { useOptionalVoiceGuide } from "@/components/VoiceGuideProvider";

type SectionId =
  | "home"
  | "about"
  | "projects"
  | "skills"
  | "experience"
  | "achievements"
  | "certifications"
  | "contact";

interface PrimaryItem {
  id: "home" | "about" | "projects" | "skills";
  label: string;
}

interface MoreItem {
  id?: SectionId;
  label: string;
  href?: string;
}

const PRIMARY_ITEMS: PrimaryItem[] = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
];

const MORE_ITEMS: MoreItem[] = [
  { id: "experience", label: "Experience & Education" },
  ...(SHOW_ACHIEVEMENTS
    ? [{ id: "achievements" as const, label: "Achievements" }]
    : []),
  { id: "certifications", label: "Certifications" },
  { id: "contact", label: "Contact" },
  { label: "Download CV", href: personalInfo.resumeLink },
];

const OBSERVED_SECTIONS: SectionId[] = [
  "home",
  "about",
  "projects",
  "skills",
  "experience",
  ...(SHOW_ACHIEVEMENTS ? (["achievements"] as const) : []),
  "certifications",
  "contact",
];

const MORE_SECTION_IDS = new Set<SectionId>([
  "experience",
  "achievements",
  "certifications",
  "contact",
]);

function NavIcon({ name }: { name: PrimaryItem["id"] | "more" }) {
  switch (name) {
    case "home":
      return (
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
        </svg>
      );
    case "about":
      return (
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20a8 8 0 0 1 16 0" />
        </svg>
      );
    case "projects":
      return (
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
          <path d="m10 13-2 2 2 2" />
          <path d="m14 13 2 2-2 2" />
        </svg>
      );
    case "skills":
      return (
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="7" y="7" width="10" height="10" rx="1.5" />
          <path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3" />
        </svg>
      );
    case "more":
      return (
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="4" y="4" width="6" height="6" rx="1.2" />
          <rect x="14" y="4" width="6" height="6" rx="1.2" />
          <rect x="4" y="14" width="6" height="6" rx="1.2" />
          <rect x="14" y="14" width="6" height="6" rx="1.2" />
        </svg>
      );
  }
}

export default function MobileBottomNav() {
  const [active, setActive] = useState<SectionId>("home");
  const [moreOpen, setMoreOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const voiceGuide = useOptionalVoiceGuide();

  const containerRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const lockTargetRef = useRef<SectionId | null>(null);
  const lockTimerRef = useRef<number | null>(null);
  const visibleRatiosRef = useRef<Map<SectionId, number>>(new Map());
  const moreMenuId = useId();

  const effectiveActive: SectionId =
    voiceGuide &&
    voiceGuide.mode === "tour" &&
    (voiceGuide.status === "speaking" || voiceGuide.status === "paused")
      ? (voiceGuide.activeSectionId as SectionId)
      : active;

  // Track visible sections via IntersectionObserver (no scroll-event thrashing)
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const elements = OBSERVED_SECTIONS.map((id) => ({
      id,
      el: document.getElementById(id),
    })).filter((entry): entry is { id: SectionId; el: HTMLElement } => Boolean(entry.el));

    if (elements.length === 0) return;

    const ratios = visibleRatiosRef.current;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as SectionId;
          ratios.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }

        if (lockTargetRef.current) return;

        let bestId: SectionId | null = null;
        let bestRatio = 0;
        for (const id of OBSERVED_SECTIONS) {
          const ratio = ratios.get(id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }

        if (bestId) {
          setActive((prev) => (prev === bestId ? prev : bestId));
        }
      },
      {
        rootMargin: "-18% 0px -32% 0px",
        threshold: [0, 0.1, 0.25, 0.5, 0.75],
      }
    );

    for (const { el } of elements) {
      observer.observe(el);
    }

    return () => {
      observer.disconnect();
      ratios.clear();
    };
  }, []);

  // Close More sheet on Escape or outside pointer interaction
  useEffect(() => {
    if (!moreOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMoreOpen(false);
        moreButtonRef.current?.focus();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [moreOpen]);

  useEffect(() => {
    return () => {
      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
      }
    };
  }, []);

  const navigateToSection = useCallback(
    (id: SectionId) => {
      setMoreOpen(false);
      setActive(id);

      lockTargetRef.current = id;
      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
      }
      lockTimerRef.current = window.setTimeout(
        () => {
          lockTargetRef.current = null;
        },
        reduceMotion ? 120 : 850
      );

      document.getElementById(id)?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });
    },
    [reduceMotion]
  );

  const isMoreActive = MORE_SECTION_IDS.has(effectiveActive);

  return (
    <>
      {/* Subtle backdrop scrim when More sheet is open */}
      <AnimatePresence>
        {moreOpen && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.16 }}
            onClick={() => setMoreOpen(false)}
            className="fixed inset-0 z-[65] md:hidden bg-black/30 backdrop-blur-[2px]"
          />
        )}
      </AnimatePresence>

      <div
        ref={containerRef}
        data-testid="mobile-bottom-nav-wrapper"
        className="fixed inset-x-0 z-[70] md:hidden flex flex-col items-center px-3 pointer-events-none"
        style={{ bottom: "calc(12px + env(safe-area-inset-bottom, 0px))" }}
      >
        {/* Compact Glassmorphism More Sheet */}
        <AnimatePresence>
          {moreOpen && (
            <motion.div
              id={moreMenuId}
              role="menu"
              aria-label="Additional navigation destinations"
              data-testid="mobile-more-menu"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
              transition={{ duration: reduceMotion ? 0 : 0.18, ease: "easeOut" }}
              className="pointer-events-auto w-full max-w-[520px] mb-2.5 rounded-2xl border border-[var(--border-accent)] bg-[var(--nav-bg)] backdrop-blur-xl shadow-[0_14px_36px_rgba(0,0,0,0.45),0_0_24px_var(--accent-glow)] p-2 overflow-hidden"
            >
              <div className="flex items-center justify-between px-3 py-1.5 mb-1 border-b border-[var(--border-subtle)] font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                <span>NAVIGATION // MORE</span>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    moreButtonRef.current?.focus();
                  }}
                  aria-label="Close more menu"
                  className="px-1.5 py-0.5 text-[var(--text-secondary)] hover:text-[var(--accent)]"
                >
                  ESC
                </button>
              </div>

              <div className="grid grid-cols-1 gap-1">
                {MORE_ITEMS.map((item) => {
                  if (item.href) {
                    return (
                      <a
                        key={item.label}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        role="menuitem"
                        onClick={() => setMoreOpen(false)}
                        className="flex items-center justify-between min-h-[44px] px-3.5 py-2 rounded-xl font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent)] bg-[var(--accent-highlight)] border border-[var(--border-accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
                      >
                        <span>{item.label}</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    );
                  }

                  const itemId = item.id!;
                  const selected = effectiveActive === itemId;

                  return (
                    <button
                      key={itemId}
                      type="button"
                      role="menuitem"
                      onClick={() => navigateToSection(itemId)}
                      className={`flex items-center justify-between min-h-[44px] px-3.5 py-2 rounded-xl font-mono text-xs uppercase tracking-wider text-left transition-colors ${
                        selected
                          ? "bg-[var(--accent-highlight)] text-[var(--accent)] font-bold border border-[var(--border-accent)]"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]/70 border border-transparent"
                      }`}
                    >
                      <span>{item.label}</span>
                      {selected && (
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] shadow-[0_0_8px_var(--accent)]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Glassmorphism Pill Dock */}
        <nav
          aria-label="Mobile navigation"
          data-testid="mobile-bottom-nav"
          className="pointer-events-auto w-full max-w-[520px] h-[66px] rounded-full border border-[var(--border-accent)] bg-[var(--nav-bg)] backdrop-blur-xl shadow-[0_12px_32px_rgba(0,0,0,0.45),0_0_22px_var(--accent-glow)] px-1.5 flex items-center justify-between gap-1"
        >
          {PRIMARY_ITEMS.map((item) => {
            const isSelected = effectiveActive === item.id && !moreOpen;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateToSection(item.id)}
                aria-current={effectiveActive === item.id ? "location" : undefined}
                className={`relative flex-1 min-w-0 min-h-[48px] h-[52px] rounded-full flex flex-col items-center justify-center gap-1 px-1 font-mono text-[10px] leading-none tracking-wide transition-colors duration-200 ${
                  isSelected
                    ? "text-[var(--accent)] font-bold"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="mobile-bottom-nav-active"
                    aria-hidden="true"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 420, damping: 34 }
                    }
                    className="absolute inset-0 rounded-full bg-[var(--accent-highlight)] border border-[var(--border-accent)] shadow-[0_0_14px_var(--glow-subtle)]"
                  />
                )}
                <span className="relative z-10 flex items-center justify-center">
                  <NavIcon name={item.id} />
                </span>
                <span className="relative z-10 truncate max-w-full">{item.label}</span>
              </button>
            );
          })}

          <button
            ref={moreButtonRef}
            type="button"
            onClick={() => setMoreOpen((prev) => !prev)}
            aria-expanded={moreOpen}
            aria-controls={moreMenuId}
            aria-haspopup="menu"
            className={`relative flex-1 min-w-0 min-h-[48px] h-[52px] rounded-full flex flex-col items-center justify-center gap-1 px-1 font-mono text-[10px] leading-none tracking-wide transition-colors duration-200 ${
              moreOpen || isMoreActive
                ? "text-[var(--accent)] font-bold"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            {(moreOpen || isMoreActive) && (
              <motion.span
                layoutId="mobile-bottom-nav-active"
                aria-hidden="true"
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 420, damping: 34 }
                }
                className="absolute inset-0 rounded-full bg-[var(--accent-highlight)] border border-[var(--border-accent)] shadow-[0_0_14px_var(--glow-subtle)]"
              />
            )}
            <span className="relative z-10 flex items-center justify-center">
              <NavIcon name="more" />
            </span>
            <span className="relative z-10 truncate max-w-full">More</span>
          </button>
        </nav>
      </div>
    </>
  );
}
