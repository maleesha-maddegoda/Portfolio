"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { achievements, type Achievement } from "@/data/portfolio";
import SectionHeader from "@/components/SectionHeader";

/** Full-screen certificate viewer: closes on Esc, close button, or click outside */
function CertificateViewer({
  item,
  onClose,
}: {
  item: Achievement;
  onClose: () => void;
}) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;

    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      prevFocus?.focus?.();
    };
  }, [onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title} certificate`}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--overlay-bg)] backdrop-blur-md p-4 sm:p-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      onClick={onClose}
    >
      <button
        ref={closeBtnRef}
        type="button"
        onClick={onClose}
        aria-label="Close certificate"
        className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10 w-11 h-11 flex items-center justify-center border border-[var(--accent)] bg-[var(--surface-primary)] text-[var(--accent)] font-mono text-lg hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] transition-colors shadow-[var(--shadow-card)]"
      >
        ✕
      </button>
      <motion.figure
        className="max-w-5xl w-full"
        initial={{ scale: 0.96, y: 10 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ duration: 0.15 }}
        onClick={(e) => e.stopPropagation()}
      >
        {item.certificate && (
          <div className="relative w-full h-[72vh] max-h-[80vh] bg-[var(--surface-primary)] border border-[var(--border-color)] shadow-[var(--shadow-card)]">
            <Image
              src={item.certificate}
              alt={`${item.title} certificate`}
              fill
              sizes="(max-width: 1024px) 92vw, 960px"
              className="object-contain p-2"
            />
          </div>
        )}
        <figcaption className="mt-3 font-mono text-xs text-[var(--text-secondary)] text-center">
          {[item.title, item.organizer, item.date].filter(Boolean).join(" · ")}
        </figcaption>
      </motion.figure>
    </motion.div>
  );
}

export default function Achievements() {
  const [viewing, setViewing] = useState<Achievement | null>(null);

  return (
    <section id="achievements" className="wrap py-[120px] max-md:py-20 bg-transparent relative">
      <SectionHeader
        title="Achievements"
        subtitle="Competitions, hackathons, and innovation challenges undertaken with distinguished technical results."
        listenSectionId="achievements"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {achievements.map((item, i) => (
          <motion.article
            key={item.title}
            data-voice-cue={
              i === 0
                ? "achievement-nasa"
                : i === 1
                ? "achievement-tensorforge"
                : "achievement-codearena"
            }
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, ease: "easeOut", delay: i * 0.1 }}
            className="group flex flex-col p-6 sm:p-7 max-md:p-5 min-w-0 border border-[var(--border-color)] bg-[var(--surface-primary)] shadow-[var(--shadow-card)] transition-all duration-300 hover:border-[var(--accent)] hover:-translate-y-1 relative"
          >
            <div className="absolute top-1.5 left-1.5 w-2 h-2 border-t-2 border-l-2 border-[var(--border-color)] group-hover:border-[var(--accent)]" />
            <div className="absolute top-1.5 right-1.5 w-2 h-2 border-t-2 border-r-2 border-[var(--border-color)] group-hover:border-[var(--accent)]" />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="px-3 py-1 bg-[var(--accent-highlight)] border border-[var(--border-color)] text-[var(--accent)] font-mono text-xs font-bold uppercase tracking-wider">
                {item.result}
              </span>
              {item.date && (
                <span className="font-mono text-xs text-[var(--text-secondary)]">{item.date}</span>
              )}
            </div>

            <h3 className="mt-4 font-heading text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors leading-snug">
              {item.title}
            </h3>

            <p className="mt-1.5 font-mono text-xs text-[var(--accent)] font-semibold">
              {item.organizer}
              {item.team && <span className="text-[var(--text-secondary)] font-normal"> · Team: {item.team}</span>}
            </p>

            {item.certificate && (
              <button
                type="button"
                onClick={() => setViewing(item)}
                aria-label={`Enlarge ${item.title} certificate`}
                className="mt-5 w-full h-60 sm:h-64 md:h-72 border border-[var(--border-color)] bg-[var(--bg-secondary)] p-2 flex items-center justify-center overflow-hidden cursor-pointer group/cert relative hover:border-[var(--accent)] transition-all duration-300 text-left"
              >
                <div className="relative w-full h-full">
                  <Image
                    src={item.certificate}
                    alt={`${item.title} Certificate`}
                    fill
                    sizes="(max-width: 768px) 92vw, (max-width: 1024px) 45vw, 360px"
                    className="object-contain group-hover/cert:scale-[1.03] transition-transform duration-300"
                  />
                </div>

                <div className="absolute top-1.5 left-1.5 w-2 h-2 border-t border-l border-[var(--border-accent)]" />
                <div className="absolute top-1.5 right-1.5 w-2 h-2 border-t border-r border-[var(--border-accent)]" />
                <div className="absolute bottom-1.5 left-1.5 w-2 h-2 border-b border-l border-[var(--border-accent)]" />
                <div className="absolute bottom-1.5 right-1.5 w-2 h-2 border-b border-r border-[var(--border-accent)]" />

                <span
                  aria-hidden="true"
                  className="absolute bottom-2.5 right-2.5 px-2.5 py-1 bg-[var(--surface-primary)]/95 border border-[var(--accent)] text-[var(--accent)] font-mono text-[10px] font-bold tracking-wider uppercase max-md:opacity-100 md:opacity-0 md:group-hover/cert:opacity-100 transition-opacity flex items-center gap-1.5 shadow-[var(--shadow-card)]"
                >
                  <span>CLICK TO EXPAND</span>
                  <span>⤢</span>
                </span>
              </button>
            )}

            <p className="mt-5 text-sm leading-relaxed text-[var(--text-secondary)]">{item.description}</p>

            {(Boolean(item.certificate) || (item.links?.length ?? 0) > 0) && (
              <div className="mt-auto pt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line-soft)]">
                {item.certificate && (
                  <button
                    type="button"
                    onClick={() => setViewing(item)}
                    className="inline-flex items-center gap-2 px-4 py-2 max-md:min-h-[44px] max-md:w-full max-md:justify-center border border-[var(--accent)] bg-[var(--surface-secondary)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] font-mono text-xs font-bold uppercase tracking-wider transition-all duration-200"
                    aria-label={`View ${item.title} credentials`}
                  >
                    <span>VIEW CREDENTIALS</span>
                    <span className="arrow-nudge">↗</span>
                  </button>
                )}
                {item.links && item.links.length > 0 && (
                  <div className="flex flex-wrap gap-4 font-mono text-xs font-bold">
                    {item.links.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[var(--accent)] hover:text-[var(--text-primary)] transition-colors"
                      >
                        {link.label} <span className="arrow-nudge">↗</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.article>
        ))}
      </div>

      <AnimatePresence>
        {viewing && <CertificateViewer item={viewing} onClose={() => setViewing(null)} />}
      </AnimatePresence>
    </section>
  );
}
