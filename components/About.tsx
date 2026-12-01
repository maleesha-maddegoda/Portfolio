"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { personalInfo, heroStats } from "@/data/portfolio";
import { PRELOADER_DONE_EVENT, isPreloaderDone } from "@/lib/webgl";
import SectionHeader from "@/components/SectionHeader";

/** Subtle cyber loading skeleton while WebGL and Rapier WASM initialize */
function LanyardSkeleton() {
  return (
    <div className="w-full h-full min-h-[460px] md:min-h-[500px] flex flex-col items-center justify-center relative overflow-visible select-none">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-2 border-[#a3e635]/20 border-t-[#a3e635] rounded-full animate-spin" />
        <div className="font-mono text-xs text-[#a3e635] tracking-[0.2em] flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#a3e635] animate-pulse" />
          <span>INITIALIZING 3D LANYARD...</span>
        </div>
      </div>
    </div>
  );
}

// Dynamically import 3D Physics Lanyard with SSR disabled to prevent WASM/window errors
const Lanyard = dynamic(() => import("@/components/Lanyard"), {
  ssr: false,
  loading: () => <LanyardSkeleton />,
});

const fadeUp = {
  hidden: { opacity: 0, y: 25 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

const RECENT = [
  "Python / PyTorch", "React / Next.js",
  "FastAPI / Node.js", "OpenCV / YOLOv8",
  "PostgreSQL / MongoDB", "Scikit-Learn / SciPy",
  "LLMs & Generative AI", "Docker / Cloud Deploy",
  "TypeScript / REST APIs",
];

export default function About() {
  const lanyardHostRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [preloaderReady, setPreloaderReady] = useState(false);

  useEffect(() => {
    if (isPreloaderDone()) {
      const id = window.setTimeout(() => setPreloaderReady(true), 0);
      return () => window.clearTimeout(id);
    }

    const onDone = () => setPreloaderReady(true);
    window.addEventListener(PRELOADER_DONE_EVENT, onDone, { once: true });
    const safety = window.setTimeout(() => setPreloaderReady(true), 2500);
    return () => {
      window.removeEventListener(PRELOADER_DONE_EVENT, onDone);
      window.clearTimeout(safety);
    };
  }, []);

  useEffect(() => {
    const el = lanyardHostRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const id = window.setTimeout(() => setInView(true), 0);
      return () => window.clearTimeout(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "320px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="about" className="wrap py-[120px] relative">
      <SectionHeader
        title="About Me"
        subtitle="Identity profile and technical capabilities of an AI & ML Engineer and Full-Stack Developer."
      />

      <div className="grid grid-cols-2 lg:grid-cols-12 gap-4">

        {/* ── Left Column: 3D Physics Lanyard hanging directly from horizontal line ── */}
        <motion.div
          className="col-span-2 lg:col-span-4 lg:row-span-2 flex flex-col justify-start relative lg:-mt-14 z-20 overflow-visible"
          custom={0}
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {/* 3D Physics Lanyard Canvas Container hanging flush from the <hr> / border-b */}
          <div
            ref={lanyardHostRef}
            className="relative w-full h-[520px] md:h-[560px] overflow-visible touch-pan-y"
            style={{ touchAction: "pan-y" }}
          >
            {inView && preloaderReady ? <Lanyard /> : <LanyardSkeleton />}
          </div>

          {/* ── HUD Telemetry Core Stack Tray ── */}
          <div className="mt-2 px-3.5 py-2.5 bg-[#0C130F] border border-[rgba(163,230,53,0.2)] shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
            <div className="flex items-center justify-between font-mono text-[0.62rem] text-[#778379] uppercase tracking-widest mb-1.5">
              <span className="text-[#a3e635]">CORE CAPABILITIES:</span>
              <span>ACTIVE MATRIX</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <span className="px-2 py-0.5 bg-[#101812] border border-[rgba(163,230,53,0.25)] text-[0.66rem] font-mono text-[#D4FFAD]">Computer Vision</span>
              <span className="px-2 py-0.5 bg-[#101812] border border-[rgba(163,230,53,0.25)] text-[0.66rem] font-mono text-[#F5F8F4]">YOLOv8</span>
              <span className="px-2 py-0.5 bg-[#101812] border border-[rgba(163,230,53,0.25)] text-[0.66rem] font-mono text-[#a3e635]">FastAPI</span>
              <span className="px-2 py-0.5 bg-[#101812] border border-[rgba(163,230,53,0.25)] text-[0.66rem] font-mono text-[#F5F8F4]">Node.js</span>
              <span className="px-2 py-0.5 bg-[#101812] border border-[rgba(163,230,53,0.25)] text-[0.66rem] font-mono text-[#8CFF72]">TypeScript</span>
              <span className="px-2 py-0.5 bg-[#101812] border border-[rgba(163,230,53,0.25)] text-[0.66rem] font-mono text-[#D4FFAD]">PostgreSQL</span>
            </div>
          </div>

          <div className="px-4 py-3 bg-[#050806] font-mono text-[0.72rem] tracking-wider text-[#AAB6AA] flex justify-between items-center border border-t-0 border-[rgba(163,230,53,0.2)]">
            <span className="text-[#F5F8F4] font-semibold">{personalInfo.university}</span>
            <span className="text-[#a3e635]">{personalInfo.specialization}</span>
          </div>
        </motion.div>

        {/* ── Bio Terminal Cell ── */}
        <motion.div
          className="col-span-2 lg:col-span-8 p-7 md:p-9 bg-[#0C130F] border border-[rgba(183,255,69,0.2)] relative shadow-[0_4px_30px_rgba(0,0,0,0.5)]"
          custom={1}
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {/* Top-right corner tag */}
          <div className="absolute top-3 right-4 font-mono text-[0.68rem] tracking-[0.2em] uppercase text-[#B7FF45]/60">
            {"// TERMINAL_LOG"}
          </div>

          <div className="flex items-center gap-2 mb-3 font-mono text-xs text-[#B7FF45]">
            <span>&gt;</span>
            <span className="uppercase tracking-widest">AUTHENTICATED USER INTRO</span>
          </div>

          <h3 className="font-heading text-[clamp(1.6rem,2.8vw,2.3rem)] leading-[1.1] tracking-[-0.025em] font-bold text-[#F5F8F4] mb-5">
            Engineering intelligence. Crafting{" "}
            <span className="text-[#B7FF45]">scalable systems.</span>
          </h3>

          <p className="text-[#AAB6AA] text-[1rem] sm:text-[1.05rem] mb-4 leading-relaxed max-w-[700px]">
            {personalInfo.bio}
          </p>

          <p className="text-[#AAB6AA] text-[0.95rem] leading-relaxed max-w-[700px]">
            Actively seeking an internship opportunity for 2026 where I can deploy robust machine learning pipelines, optimize computational workloads, and deliver production-grade software in an innovative engineering environment.
          </p>
        </motion.div>

        {/* ── Stat HUD Panels ── */}
        {heroStats.map((stat, i) => (
          <motion.div
            key={stat.label}
            custom={i + 2}
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="col-span-1 lg:col-span-2 min-h-[140px] p-5 bg-[#0C130F] border border-[rgba(183,255,69,0.2)] relative flex flex-col justify-between transition-all duration-300 hover:border-[#B7FF45] hover:shadow-[0_0_20px_rgba(183,255,69,0.15)] group"
          >
            <div className="flex items-center justify-between font-mono text-[0.68rem] tracking-widest text-[#778379] uppercase">
              <span>STAT::0{i + 1}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#B7FF45]/40 group-hover:bg-[#B7FF45] transition-colors" />
            </div>

            <b className="font-heading text-[clamp(1.4rem,2.2vw,2rem)] leading-[1] tracking-[-0.03em] font-extrabold text-[#F5F8F4] group-hover:text-[#B7FF45] transition-colors mt-2">
              {stat.value}
            </b>

            <span className="font-mono text-[0.75rem] text-[#AAB6AA] tracking-wide mt-1">
              {stat.label}
            </span>
          </motion.div>
        ))}

        {/* ── Active Neural-Network Tooling ── */}
        <motion.div
          className="col-span-2 lg:col-span-12 p-6 md:p-7 bg-[#090E0B] border border-[rgba(183,255,69,0.2)]"
          custom={6}
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-[rgba(183,255,69,0.15)] font-mono text-[0.75rem] tracking-[0.2em] uppercase text-[#B7FF45]">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 bg-[#B7FF45] rounded-full animate-ping" />
              ACTIVE NEURAL CAPABILITIES &amp; CORE TECH:
            </span>
            <span className="hidden sm:inline text-[#778379]">READY TO DEPLOY</span>
          </div>

          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2">
            {RECENT.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2.5 py-2 border-b border-white/5 text-[0.92rem] font-mono text-[#F5F8F4] transition-colors hover:text-[#B7FF45]"
              >
                <span className="text-[#B7FF45] font-bold text-xs">◈</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
