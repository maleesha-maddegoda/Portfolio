"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { personalInfo } from "@/data/portfolio";
import { SECTIONS } from "@/lib/sections";
import ThemeToggle from "@/components/ThemeToggle";
import VoiceGuideButton from "@/components/VoiceGuideButton";
import { useOptionalVoiceGuide } from "@/components/VoiceGuideProvider";

const NAV_ITEMS = SECTIONS;

export default function Nav() {
  const [active, setActive] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const voiceGuide = useOptionalVoiceGuide();

  const effectiveActive =
    voiceGuide &&
    voiceGuide.mode === "tour" &&
    (voiceGuide.status === "speaking" || voiceGuide.status === "paused")
      ? voiceGuide.activeSectionId
      : active;

  const { scrollYProgress } = useScroll();
  const scrollProgress = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    let raf = 0;
    const updateNav = () => {
      raf = 0;
      setScrolled(window.scrollY > 40);

      const sections = NAV_ITEMS.map((item) => {
        const el = document.getElementById(item.id);
        if (!el) return { id: item.id, top: Infinity };
        return { id: item.id, top: Math.abs(el.getBoundingClientRect().top) };
      });

      const homeEl = document.getElementById("home");
      if (homeEl) {
        sections.push({ id: "home", top: Math.abs(homeEl.getBoundingClientRect().top) });
      }

      const closest = sections.reduce((a, b) => (a.top < b.top ? a : b));
      setActive((prev) => (prev === closest.id ? prev : closest.id));
    };

    const handleScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateNav);
    };

    updateNav();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setMenuOpen(false);
  };

  return (
    <nav
      aria-label="Primary navigation"
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 border-b ${
        scrolled
          ? "backdrop-blur-xl border-[var(--border-color)] bg-[var(--nav-bg)] shadow-[var(--shadow-card)]"
          : "border-transparent bg-transparent"
      }`}
    >
      {/* Scroll progress indicator */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[var(--accent)] to-[var(--accent-secondary)] origin-left"
        style={{ scaleX: scrollProgress }}
      />

      <div className="wrap flex items-center justify-between h-[74px] gap-3">
        {/* Logo */}
        <button
          type="button"
          onClick={() => scrollTo("home")}
          aria-label="Return to top"
          className="shrink-0 inline-flex items-center gap-1 font-mono font-bold text-lg tracking-tight text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors group whitespace-nowrap"
        >
          <span className="text-[var(--accent)]/80 group-hover:text-[var(--accent)] transition-colors">&lt;</span>
          <span>
            MM<span className="text-[var(--accent)]">/</span>
          </span>
          <span className="text-[var(--accent)]/80 group-hover:text-[var(--accent)] transition-colors">&gt;</span>
        </button>

        {/* Telemetry status badge (shown at tablet widths where nav links collapse into drawer) */}
        <div className="hidden md:flex xl:hidden items-center gap-2 px-3 py-1 bg-[var(--surface-primary)] border border-[var(--border-color)] text-[0.7rem] font-mono tracking-widest text-[var(--text-secondary)] whitespace-nowrap shrink-0">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inset-0 rounded-full bg-[var(--accent)] opacity-75 animate-ping" />
            <span className="relative h-2 w-2 rounded-full bg-[var(--accent)]" />
          </span>
          <span className="text-[var(--accent)] font-semibold">SYSTEM: ONLINE</span>
          <span className="text-[var(--text-muted)]">•</span>
          <span>AVAILABLE</span>
        </div>

        {/* Desktop Links */}
        <div className="hidden xl:flex items-center gap-2 min-w-0">
          <ul className="flex items-center gap-0.5 font-mono text-[0.77rem]">
            {NAV_ITEMS.map(({ id, label }) => {
              const isActive = effectiveActive === id;
              return (
                <li key={id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => scrollTo(id)}
                    className={`relative px-2.5 py-1.5 transition-colors duration-200 uppercase tracking-wider whitespace-nowrap ${
                      isActive
                        ? "text-[var(--accent)] font-semibold"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--accent-highlight)]"
                    }`}
                  >
                    {label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        className="absolute left-2 right-2 bottom-0 h-0.5 bg-[var(--accent)]"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          <a
            href={personalInfo.resumeLink}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-2 shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-[var(--border-accent)] bg-[var(--surface-primary)] text-[0.76rem] font-mono font-bold tracking-wider text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] transition-all duration-200"
          >
            [ CV / RESUME ]
            <svg className="arrow-nudge shrink-0" aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17l9.2-9.2M17 17V7H7" />
            </svg>
          </a>
        </div>

        {/* Voice Guide + Single Theme Toggle + Mobile Hamburger */}
        <div className="shrink-0 flex items-center gap-2">
          <VoiceGuideButton />
          <ThemeToggle />
          <button
            id="mobile-menu-btn"
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Close mobile menu" : "Open mobile menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            className="hidden md:inline-flex xl:hidden p-2 text-[var(--accent)] border border-[var(--border-color)] bg-[var(--surface-primary)] hover:bg-[var(--accent-highlight)] transition-colors"
          >
            {menuOpen ? (
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" y1="6" x2="20" y2="6" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="18" x2="20" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-nav-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="hidden md:block xl:hidden overflow-hidden border-t border-[var(--border-color)] bg-[var(--bg-primary)] shadow-[var(--shadow-card)]"
          >
            <div className="wrap py-4 flex flex-col gap-1 font-mono text-[0.85rem]">
              {NAV_ITEMS.map(({ id, label }, i) => (
                <motion.button
                  key={id}
                  type="button"
                  onClick={() => scrollTo(id)}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04, duration: 0.2 }}
                  className={`text-left py-2.5 border-b border-[var(--border-subtle)] transition-colors ${
                    effectiveActive === id
                      ? "text-[var(--accent)] font-bold"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {label}
                </motion.button>
              ))}
              <motion.a
                href={personalInfo.resumeLink}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: NAV_ITEMS.length * 0.04, duration: 0.2 }}
                className="mt-3 px-4 py-2 border border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)] font-bold text-[0.82rem] flex items-center justify-center gap-2 w-full"
              >
                DOWNLOAD CV <span className="arrow-nudge">↗</span>
              </motion.a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
