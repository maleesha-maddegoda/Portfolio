"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { skills } from "@/data/portfolio";
import { SKILL_ICON_MAP } from "@/data/skillIcons";
import SectionHeader from "@/components/SectionHeader";
import { useTheme } from "@/components/ThemeProvider";
import { useOptionalVoiceGuide } from "@/components/VoiceGuideProvider";

const TOOLKIT_CUE_IDS = [
  "skills-languages",
  "skills-ai-ml",
  "skills-web",
  "skills-databases",
  "skills-tools",
] as const;

export default function Toolkit() {
  const [activeCategory, setActiveCategory] = useState(0);
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const voiceGuide = useOptionalVoiceGuide();
  const voiceTabIndex = voiceGuide?.activeCue?.toolkitTabIndex;
  const activeVoiceHighlightId = voiceGuide?.activeHighlightId ?? null;

  useEffect(() => {
    if (typeof voiceTabIndex === "number" && voiceTabIndex >= 0 && voiceTabIndex < skills.length) {
      const id = window.setTimeout(() => setActiveCategory(voiceTabIndex), 0);
      return () => window.clearTimeout(id);
    }
  }, [voiceTabIndex]);

  return (
    <section id="skills" className="py-[120px] max-md:py-20 bg-[var(--bg-primary)] relative">
      <div className="wrap">
        <SectionHeader
          title="Tech Stack"
          subtitle="Neural network tooling, deep learning frameworks, languages, and full-stack engineering instruments."
          listenSectionId="skills"
        />

        {/* Category tabs */}
        <motion.div
          role="tablist"
          aria-label="Technology skill categories"
          className="flex flex-wrap gap-2.5 mb-10 max-md:mb-7 max-md:flex-nowrap max-md:overflow-x-auto max-md:max-w-full max-md:pb-2 max-md:touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          {skills.map((cat, i) => (
            <button
              key={cat.category}
              type="button"
              role="tab"
              aria-selected={activeCategory === i}
              data-voice-cue={TOOLKIT_CUE_IDS[i]}
              data-voice-highlighted={
                TOOLKIT_CUE_IDS[i] && activeVoiceHighlightId === TOOLKIT_CUE_IDS[i]
                  ? "true"
                  : undefined
              }
              onClick={() => setActiveCategory(i)}
              className={`relative flex items-center gap-2 px-4 py-2 max-md:shrink-0 max-md:whitespace-nowrap max-md:min-h-[44px] font-mono text-xs uppercase tracking-wider border overflow-hidden transition-all duration-200 ${
                activeCategory === i
                  ? "text-[var(--accent-contrast)] font-bold border-[var(--accent)] shadow-[var(--shadow-card)]"
                  : "bg-[var(--surface-primary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              }`}
            >
              {activeCategory === i && (
                <motion.span
                  layoutId="toolkit-tab-pill"
                  className="absolute inset-0 bg-[var(--accent)]"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative z-10">{cat.category}</span>
            </button>
          ))}
        </motion.div>

        {/* Neural Network Skill Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            role="tabpanel"
            aria-label={skills[activeCategory].category}
            data-voice-highlighted={
              TOOLKIT_CUE_IDS[activeCategory] &&
              activeVoiceHighlightId === TOOLKIT_CUE_IDS[activeCategory]
                ? "true"
                : undefined
            }
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-3.5"
          >
            {skills[activeCategory].items.map((skill, i) => {
              const activeColor = isDark
                ? skill.darkBrandColor ?? skill.brandColor
                : skill.brandColor;
              const IconComponent = skill.iconKey ? SKILL_ICON_MAP[skill.iconKey] : undefined;

              return (
                <motion.div
                  key={skill.name}
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: Math.min(i * 0.025, 0.2), duration: 0.2 }}
                  whileHover={{
                    y: -4,
                    borderColor: "var(--accent)",
                  }}
                  className="group relative overflow-hidden min-w-0 flex flex-col items-center justify-center gap-3 p-5 max-md:p-4 bg-[var(--surface-primary)] border border-[var(--border-color)] shadow-[var(--shadow-card)] cursor-default transition-all duration-300"
                >
                  <div className="absolute top-1 left-1 w-1.5 h-1.5 border-t border-l border-[var(--border-color)] group-hover:border-[var(--accent)] transition-colors" />
                  <div className="absolute top-1 right-1 w-1.5 h-1.5 border-t border-r border-[var(--border-color)] group-hover:border-[var(--accent)] transition-colors" />

                  <span aria-hidden="true" className="tile-sweep" />

                  {IconComponent ? (
                    <IconComponent
                      aria-hidden="true"
                      focusable="false"
                      className="relative text-[34px] transition-all duration-300 opacity-90 group-hover:opacity-100 group-hover:scale-110"
                      style={{ color: activeColor }}
                    />
                  ) : skill.iconUrl ? (
                    <Image
                      src={skill.iconUrl}
                      alt=""
                      aria-hidden="true"
                      width={34}
                      height={34}
                      className="relative w-[34px] h-[34px] transition-all duration-300 opacity-90 group-hover:opacity-100 group-hover:scale-110 object-contain"
                    />
                  ) : null}

                  <span className="relative font-mono text-[0.75rem] text-center text-[var(--text-secondary)] tracking-wide leading-tight break-words max-w-full group-hover:text-[var(--text-primary)] transition-colors duration-200">
                    {skill.name}
                  </span>
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
