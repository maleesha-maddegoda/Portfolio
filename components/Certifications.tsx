"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { certifications } from "@/data/portfolio";
import SectionHeader from "@/components/SectionHeader";

export default function Certifications() {
  return (
    <section id="certifications" className="wrap py-[120px] max-md:py-20 bg-transparent relative">
      <SectionHeader
        title="Licenses & Certifications"
        subtitle="Verified credentials issued by Google Cloud, Cisco Networking Academy, SLIIT, and University of Moratuwa."
        listenSectionId="certifications"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {certifications.map((cert, i) => {
          const body = (
            <div className="flex flex-col h-full justify-between min-w-0">
              <div className="min-w-0">
                <div className="flex justify-between items-center font-mono text-[0.72rem] text-[var(--text-secondary)] pb-3 border-b border-[var(--border-color)]">
                  <span className="font-semibold text-[var(--accent)] uppercase tracking-wider">
                    {cert.issuer ?? "Official Credential"}
                  </span>
                  <span>{cert.date ?? `REC::0${i + 1}`}</span>
                </div>

                <div className="relative w-full aspect-[1.414/1] mt-5 overflow-hidden bg-[var(--surface-secondary)] border border-[var(--border-color)] flex items-center justify-center p-4 group-hover:border-[var(--accent)] transition-colors">
                  {cert.image ? (
                    <Image
                      src={cert.image}
                      alt={cert.title}
                      fill
                      sizes="(max-width: 768px) 92vw, (max-width: 1024px) 45vw, 360px"
                      className="object-contain p-4 group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="flex w-full h-full items-center justify-center text-[var(--text-secondary)] font-mono text-xs">
                      [CREDENTIAL_RECORD]
                    </div>
                  )}
                </div>

                <h3 className="font-heading text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors mt-5 mb-1.5 leading-snug">
                  {cert.title}
                </h3>

                {cert.credentialId ? (
                  <p className="font-mono text-xs text-[var(--text-secondary)] mb-4 break-words">
                    ID: <span className="text-[var(--text-primary)]">{cert.credentialId}</span>
                  </p>
                ) : (
                  <div className="mb-4" />
                )}
              </div>

              {cert.link && (
                <div className="font-mono text-xs font-bold text-[var(--accent)] pt-4 mt-auto border-t border-[var(--line-soft)] flex items-center justify-between">
                  <span>VERIFY CREDENTIAL</span>
                  <span className="arrow-nudge">↗</span>
                </div>
              )}
            </div>
          );

          return (
            <motion.div
              key={cert.title}
              data-voice-cue={
                i === 0 ? "cert-sliit" : i <= 3 ? "cert-google" : "cert-cisco-uom"
              }
              initial={{ opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, ease: "easeOut", delay: i * 0.08 }}
              className="flex"
            >
              {cert.link ? (
                <a
                  href={cert.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative w-full flex flex-col p-6 max-md:p-5 border border-[var(--border-color)] bg-[var(--surface-primary)] shadow-[var(--shadow-card)] transition-all duration-300 hover:border-[var(--accent)] hover:-translate-y-1"
                >
                  <div className="absolute top-1.5 left-1.5 w-2 h-2 border-t-2 border-l-2 border-[var(--border-color)] group-hover:border-[var(--accent)]" />
                  <div className="absolute top-1.5 right-1.5 w-2 h-2 border-t-2 border-r-2 border-[var(--border-color)] group-hover:border-[var(--accent)]" />
                  {body}
                </a>
              ) : (
                <div className="group relative w-full flex flex-col p-6 max-md:p-5 border border-[var(--border-color)] bg-[var(--surface-primary)] shadow-[var(--shadow-card)]">
                  {body}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
