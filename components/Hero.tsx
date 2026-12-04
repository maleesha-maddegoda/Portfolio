"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { TypeAnimation } from "react-type-animation";
import { personalInfo } from "@/data/portfolio";
import NetworkBackground from "@/components/NetworkBackground";
import { useTheme } from "@/components/ThemeProvider";
import SectionListenButton from "@/components/SectionListenButton";

const SplineRobot = dynamic(() => import("@/components/SplineRobot"), {
  ssr: false,
  loading: () => (
    <div className="relative w-full h-full flex items-end justify-center pb-12 lg:pb-14 px-4 select-none pointer-events-none">
      <div
        className="relative w-full h-full max-w-[540px] max-h-[640px]"
        style={{
          maskImage: "linear-gradient(to bottom, #000 78%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, #000 78%, transparent 100%)",
        }}
      >
        <Image
          src="/robot-fallback.png"
          alt="Obsidian AI humanoid robot silhouette"
          fill
          sizes="(max-width: 1024px) 90vw, 52vw"
          className="object-contain object-bottom"
        />
      </div>
    </div>
  ),
});

const buildSequence = (phrases: string[]) => {
  const seq: (string | number)[] = [];
  phrases.forEach((p) => { seq.push(p, 2400); });
  return seq;
};

const TECH = [
  "Python", "PyTorch", "TensorFlow", "OpenCV", "YOLOv8",
  "React", "Next.js", "React Native", "FastAPI", "Node.js",
  "PostgreSQL", "Supabase", "Redis", "MongoDB", "Docker"
];

export default function Hero() {
  const [firstName, ...rest] = personalInfo.name.split(" ");
  const lastName = rest.join(" ");
  const reduceMotion = useReducedMotion();
  const { theme, mounted } = useTheme();
  const isLight = theme === "light";

  return (
    <div className="relative max-md:min-h-0 min-h-screen flex flex-col justify-end pt-[clamp(84px,12vh,120px)] bg-[var(--bg-primary)] overflow-hidden">
      {/* Node-network background */}
      <NetworkBackground />

      {/* Subtle spaceship / architectural HUD background grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-40 dark:opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(var(--grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--grid-line) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          maskImage: "radial-gradient(ellipse at 50% 50%, #000 40%, transparent 80%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 50%, #000 40%, transparent 80%)",
        }}
      />

      {/* Ambient green atmosphere (controlled in dark, soft pale sage in light) */}
      <div
        aria-hidden="true"
        className="absolute -right-[200px] -top-[200px] w-[800px] h-[800px] rounded-full pointer-events-none"
        style={{
          background: isLight
            ? "radial-gradient(circle, rgba(163, 232, 135, 0.22), transparent 65%)"
            : "radial-gradient(circle, rgba(163, 232, 135, 0.12), transparent 65%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute left-[-200px] top-[260px] w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{
          background: isLight
            ? "radial-gradient(circle, rgba(226, 242, 220, 0.75), transparent 70%)"
            : "radial-gradient(circle, rgba(118, 189, 99, 0.08), transparent 70%)",
        }}
      />

      {/* ── Interactive Spline Robot: own block under the text on phones, right side on desktop ── */}
      <div className="relative order-2 w-full max-md:h-[270px] sm:h-[460px] z-0 pointer-events-none lg:order-none lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[58%] lg:pointer-events-auto">
        <div className="absolute inset-0">
          {/* Theme-compatible backdrop stage for the 3D robot */}
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            style={{ paddingBottom: "18%" }}
          >
            <div
              style={{
                width: "520px",
                height: "520px",
                maxWidth: "92%",
                borderRadius: "50%",
                background: isLight
                  ? "radial-gradient(circle, rgba(13, 18, 14, 0.22) 0%, rgba(163, 232, 135, 0.28) 45%, rgba(245, 247, 242, 0) 74%)"
                  : "radial-gradient(circle, rgba(163, 232, 135, 0.24) 0%, rgba(118, 189, 99, 0.14) 38%, transparent 75%)",
                filter: "blur(34px)",
              }}
            />
          </div>
          <motion.div
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            style={{ paddingBottom: "18%" }}
            animate={reduceMotion || isLight ? undefined : { opacity: [0.65, 0.95, 0.65] }}
            transition={reduceMotion || isLight ? undefined : { repeat: Infinity, duration: 3.5, ease: "easeInOut" }}
          >
            <div
              style={{
                width: "290px",
                height: "290px",
                borderRadius: "50%",
                background: isLight
                  ? "radial-gradient(circle, rgba(226, 242, 220, 0.9) 0%, rgba(163, 232, 135, 0.35) 50%, transparent 74%)"
                  : "radial-gradient(circle, rgba(163, 232, 135, 0.42) 0%, rgba(118, 189, 99, 0.22) 45%, transparent 72%)",
                filter: "blur(18px)",
              }}
            />
          </motion.div>

          {/* Spline scene — renders on top of backdrop */}
          <div className="absolute inset-0 overflow-hidden bg-transparent" style={{ zIndex: 1 }}>
            <div className="w-full h-full min-h-[280px] md:min-h-[400px]">
              <SplineRobot />
            </div>
          </div>
        </div>
      </div>

      {/* ── Content (left column on desktop; robot fills the right) ── */}
      <div className="wrap relative z-10 order-1 pointer-events-none flex-1 flex items-center py-[clamp(14px,3.5vh,40px)]">
        <div className="w-full min-w-0 lg:max-w-[56%]">
          {/* Telemetry HUD Indicators */}
          <div className="mb-[clamp(18px,3vh,32px)] flex flex-wrap items-center gap-2 font-mono text-[0.72rem] tracking-[0.16em] uppercase">
            <span className="inline-flex items-center gap-2 border border-[var(--border-accent)] bg-[var(--surface-primary)] px-3 py-1.5 text-[var(--text-primary)] shadow-[var(--shadow-card)]">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inset-0 rounded-full bg-[var(--accent)] opacity-75 animate-ping" />
                <span className="relative h-2 w-2 rounded-full bg-[var(--accent)]" />
              </span>
              SYSTEM: ONLINE
            </span>

            <span className="inline-flex items-center gap-1.5 border border-[var(--border-color)] bg-[var(--surface-secondary)] px-3 py-1.5 text-[var(--text-secondary)]">
              <span className="text-[var(--accent)] font-semibold">CORE:</span> INITIALIZED
            </span>

            <span className="hidden sm:inline-flex items-center gap-1.5 border border-[var(--border-color)] bg-[var(--surface-secondary)] px-3 py-1.5 text-[var(--text-secondary)]">
              <span className="text-[var(--accent)] font-semibold">SECTOR:</span> SRI LANKA
            </span>

            <SectionListenButton sectionId="home" className="pointer-events-auto" />
          </div>

          <div data-voice-cue="home-identity">
            {/* Professional Role Title */}
            <div className="flex flex-wrap items-center gap-2 mb-2 font-mono text-xs md:text-sm font-semibold tracking-[0.2em] uppercase text-[var(--accent)]">
              <span>AI &amp; ML ENGINEER</span>
              <span className="text-[var(--text-muted)]">{"//"}</span>
              <span>FULL-STACK DEVELOPER</span>
            </div>

            {/* Giant Hero Headline */}
            <h1 className="font-heading font-black uppercase leading-[0.88] tracking-[-0.03em] text-[clamp(2.6rem,11vw,4.8rem)] lg:text-[clamp(3.6rem,min(6.8vw,10.5vh),6.6rem)] text-[var(--text-primary)] max-w-full">
              {firstName}
              <span
                className="block"
                style={{
                  color: "var(--bg-primary)",
                  WebkitTextStroke: "3.5px var(--accent)",
                  paintOrder: "stroke fill",
                }}
              >
                {lastName}.
              </span>
            </h1>
          </div>

          {/* Typewriter + bio, then CTAs */}
          <div data-voice-cue="home-focus" className="flex flex-col gap-[clamp(16px,3vh,28px)] mt-[clamp(16px,3vh,28px)]">
            <div>
              <div className="font-mono text-base sm:text-lg lg:text-xl font-medium max-md:min-h-[3.6rem] max-md:h-auto md:h-[2.2rem] md:overflow-hidden mb-3 flex items-start sm:items-center gap-2">
                <span className="text-[var(--accent)] font-bold">&gt;</span>
                {mounted && reduceMotion ? (
                  <span className="text-[var(--accent)]">{personalInfo.typewriterPhrases[0]}</span>
                ) : (
                  <TypeAnimation
                    sequence={buildSequence(personalInfo.typewriterPhrases)}
                    repeat={Infinity}
                    speed={60}
                    deletionSpeed={70}
                    className="text-[var(--accent)]"
                  />
                )}
              </div>

              <p className="text-base sm:text-lg leading-relaxed max-w-[540px] text-[var(--text-secondary)]">
                Building intelligent systems, exploring artificial intelligence, and engineering high-impact digital experiences for the future.
              </p>
            </div>

            {/* CTAs */}
            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:flex md:flex-wrap items-center gap-3.5 pt-1">
              <a
                href="#projects"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("projects")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
                }}
                className="pointer-events-auto inline-flex items-center justify-center max-md:w-full min-[420px]:max-md:col-span-2 max-md:min-h-[44px] gap-2.5 px-7 py-3.5 bg-[var(--accent)] text-[var(--accent-contrast)] font-mono text-sm font-bold tracking-wider uppercase hover:bg-[var(--accent-secondary)] shadow-[var(--shadow-card)] transition-all duration-200"
              >
                EXPLORE MY WORK <span className="arrow-nudge">↗</span>
              </a>

              <a
                href={personalInfo.resumeLink}
                download
                className="pointer-events-auto inline-flex items-center justify-center max-md:w-full max-md:min-h-[44px] gap-2.5 px-6 py-3.5 border border-[var(--border-accent)] bg-[var(--surface-primary)] text-[var(--text-primary)] font-mono text-sm font-bold tracking-wider uppercase hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-[var(--accent-highlight)] transition-all duration-200"
              >
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                DOWNLOAD CV
              </a>

              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("contact")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
                }}
                className="pointer-events-auto inline-flex items-center justify-center max-md:w-full max-md:min-h-[44px] gap-2 px-5 py-3.5 border border-[var(--border-color)] bg-transparent text-[var(--text-secondary)] font-mono text-xs uppercase hover:text-[var(--accent)] hover:border-[var(--border-accent)] transition-colors"
              >
                CONTACT TERMINAL
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ── Tech Telemetry Marquee ── */}
      <div
        className="relative z-10 order-3 overflow-hidden whitespace-nowrap py-3.5 bg-[var(--surface-primary)] border-y border-[var(--border-color)] text-[var(--accent)] font-mono font-bold text-xs sm:text-sm tracking-[0.22em]"
        aria-hidden="true"
      >
        <div className="marquee-track flex items-center">
          {Array.from({ length: 4 }).flatMap((_, rep) =>
            TECH.map((tech) => (
              <span key={`${rep}-${tech}`} className="inline-flex items-center gap-6 mx-5 uppercase">
                <span>{tech}</span>
                <span className="text-[var(--accent-secondary)] opacity-60 text-xs">◈</span>
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
