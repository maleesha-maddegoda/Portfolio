"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { experience, education } from "@/data/portfolio";
import SectionHeader from "@/components/SectionHeader";

export default function Experience() {
  return (
    <section id="experience" className="wrap py-[120px] max-md:py-20 bg-transparent relative">
      <SectionHeader
        title="Experience & Education"
        subtitle="Mission logs, engineering objectives, and academic trajectories in Artificial Intelligence and Computing."
        listenSectionId="experience"
      />

      <div className="grid lg:grid-cols-[0.95fr_1.05fr] gap-12 max-md:gap-10">
        {/* ── Industry Experience / Active Mission ── */}
        <div className="lg:sticky lg:top-[100px] self-start min-w-0">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-1.5 h-1.5 bg-[var(--accent)]" />
            <h3 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
              ACTIVE_MISSION_BROADCAST
            </h3>
          </div>

          <div className="space-y-4">
            {experience.map((item, i) => (
              <motion.div
                key={item.role}
                data-voice-cue="experience-internship"
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                className="bg-[var(--surface-primary)] border border-[var(--border-color)] p-7 max-md:p-5 md:p-9 relative shadow-[var(--shadow-card)]"
              >
                <div className="absolute top-2 left-2 w-2.5 h-2.5 border-t-2 border-l-2 border-[var(--accent)]" />
                <div className="absolute top-2 right-2 w-2.5 h-2.5 border-t-2 border-r-2 border-[var(--accent)]" />
                <div className="absolute bottom-2 left-2 w-2.5 h-2.5 border-b-2 border-l-2 border-[var(--accent)]" />
                <div className="absolute bottom-2 right-2 w-2.5 h-2.5 border-b-2 border-r-2 border-[var(--accent)]" />

                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <span className="inline-block font-mono text-[0.72rem] font-semibold bg-[var(--accent-highlight)] border border-[var(--border-color)] text-[var(--accent)] px-2.5 py-1">
                    {item.period}
                  </span>
                  {item.type === "seeking" && (
                    <span className="flex items-center gap-1.5 font-mono text-[0.7rem] font-semibold text-[var(--accent)] tracking-widest">
                      <span className="relative flex h-2 w-2" aria-hidden="true">
                        <span className="absolute inset-0 rounded-full bg-[var(--accent)] opacity-75 animate-ping" />
                        <span className="relative h-2 w-2 rounded-full bg-[var(--accent)]" />
                      </span>
                      SEEKING ROLE
                    </span>
                  )}
                </div>

                <h4 className="font-heading text-2xl font-bold text-[var(--text-primary)] mb-2">{item.role}</h4>
                <p className="font-mono text-sm text-[var(--text-secondary)] mb-4">
                  {item.company}
                </p>
                <p className="text-sm text-[var(--text-secondary)] mb-6 leading-relaxed">{item.description}</p>

                <ul className="mb-6 space-y-2.5 border-t border-[var(--border-color)] pt-4">
                  {item.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2 text-sm text-[var(--text-primary)] leading-relaxed">
                      <span className="text-[var(--accent)] text-xs mt-1" aria-hidden="true">◈</span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-mono text-xs px-2.5 py-1 bg-[var(--accent-highlight)] border border-[var(--border-color)] text-[var(--accent)] font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── Academic Journey ── */}
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-1.5 h-1.5 bg-[var(--accent)]" />
            <h3 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
              TRAJECTORY_LOG::ACADEMIC
            </h3>
          </div>

          <div className="border-t border-[var(--border-color)] max-md:border-l max-md:border-[var(--border-color)] max-md:pl-5 max-md:ml-1.5">
            {education.map((item, i) => (
              <motion.div
                key={item.degree}
                data-voice-cue={i === 0 ? "experience-sliit" : "experience-mrc"}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="relative grid md:grid-cols-[140px_1fr] gap-4 md:gap-6 py-8 max-md:py-6 border-b border-[var(--border-color)] group min-w-0"
              >
                <span
                  aria-hidden="true"
                  className="md:hidden absolute -left-[25px] top-7 h-2.5 w-2.5 rounded-full bg-[var(--accent)] ring-4 ring-[var(--bg-primary)]"
                />
                <div className="flex flex-col items-start gap-3 min-w-0">
                  <span className="font-mono text-xs font-bold text-[var(--accent)] tracking-wider">{item.period}</span>
                  {item.logo && (
                    <div className="p-2 bg-[var(--surface-primary)] border border-[var(--border-color)] rounded shadow-[var(--shadow-card)]">
                      <Image
                        src={item.logo}
                        alt=""
                        aria-hidden="true"
                        width={64}
                        height={56}
                        className="h-14 w-auto max-w-[80px] object-contain"
                      />
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <h4 className="font-heading text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                    {item.degree}
                  </h4>
                  <p className="font-mono text-xs text-[var(--accent)] font-semibold mt-1 mb-2.5">{item.institution}</p>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{item.description}</p>

                  <div className="flex flex-wrap gap-2 mt-4">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="font-mono text-[0.72rem] px-2.5 py-1 border border-[var(--border-color)] text-[var(--text-secondary)] bg-[var(--surface-primary)] transition-all hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
