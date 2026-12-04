"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { personalInfo } from "@/data/portfolio";
import AlienPursuit from "@/components/AlienPursuit";
import SectionListenButton from "@/components/SectionListenButton";

const rowClass =
  "flex items-center justify-between gap-4 max-md:gap-3 py-3.5 max-md:min-h-[48px] border-b border-[var(--border-color)] font-mono text-sm text-[var(--text-primary)] transition-all duration-200 hover:pl-2 max-md:hover:pl-0 hover:text-[var(--accent)]";
const rowValue = "min-w-0 font-mono text-xs text-[var(--text-secondary)] truncate text-right";

const inputClass =
  "w-full bg-[var(--surface-secondary)] border border-[var(--border-color)] px-4 py-3.5 text-sm font-mono text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none transition-all duration-200 focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]";
const labelClass = "grid gap-1.5 font-mono text-xs text-[var(--text-secondary)] uppercase tracking-wider";

const displayUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export function validateContactInput(fields: {
  name: string;
  email: string;
  message: string;
}): string | null {
  const name = fields.name.trim();
  const email = fields.email.trim();
  const message = fields.message.trim();

  if (name.length < 2 || name.length > 100) {
    return "Please enter your name (2 to 100 characters).";
  }
  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return "Please enter a valid email address.";
  }
  if (message.length < 10 || message.length > 5000) {
    return "Please enter a message between 10 and 5,000 characters.";
  }
  return null;
}

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    message: "",
    bot_field: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState<string>("");

  const copyTimerRef = useRef<number | null>(null);
  const statusTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (statusTimerRef.current !== null) window.clearTimeout(statusTimerRef.current);
    };
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = personalInfo.email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2500);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormState((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (status === "error") {
      setStatus("idle");
      setFeedback("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;

    const validationError = validateContactInput(formState);
    if (validationError) {
      setStatus("error");
      setFeedback(validationError);
      return;
    }

    setStatus("sending");
    setFeedback("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({
          name: formState.name.trim(),
          email: formState.email.trim(),
          message: formState.message.trim(),
          bot_field: formState.bot_field,
        }),
      });

      const data: { ok?: boolean; error?: string; message?: string } = await response
        .json()
        .catch(() => ({}));

      if (response.ok && data.ok) {
        setStatus("success");
        setFeedback("Transmission confirmed. Thank you for reaching out!");
        setFormState({ name: "", email: "", message: "", bot_field: "" });
        if (statusTimerRef.current !== null) window.clearTimeout(statusTimerRef.current);
        statusTimerRef.current = window.setTimeout(() => {
          setStatus("idle");
          setFeedback("");
        }, 5000);
      } else {
        setStatus("error");
        setFeedback(
          data.error || "Transmission error. Please try again or reach out directly via email."
        );
      }
    } catch {
      setStatus("error");
      setFeedback("Network transmission error. Please reach out directly via email.");
    }
  };

  return (
    <div id="contact" className="flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] relative">
      <section className="relative w-full flex-1 flex flex-col justify-center pt-[120px] pb-[130px] max-md:pt-20 max-md:pb-16 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -right-[250px] -bottom-[250px] w-[700px] h-[700px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, var(--glow-subtle), transparent 70%)" }}
        />

        <div className="wrap relative z-10">
          <motion.div
            className="mb-14"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
          >
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-[var(--accent)]" />
                <span className="font-mono text-xs uppercase tracking-[0.25em] text-[var(--accent)] font-semibold">
                  TRANSMISSION_FREQUENCY::OPEN
                </span>
                <span className="h-px w-8 bg-[var(--border-color)] ml-1" />
              </div>
              <SectionListenButton sectionId="contact" />
            </div>

            <h2 className="font-heading text-[clamp(2.4rem,6.5vw,5rem)] leading-[0.92] tracking-[-0.04em] font-extrabold uppercase mb-4 text-[var(--text-primary)]">
              LET&apos;S BUILD SOMETHING{" "}
              <span className="text-[var(--accent)] block sm:inline">FROM THE FUTURE.</span>
            </h2>

            <p className="font-mono text-sm text-[var(--text-secondary)] max-w-xl">
              Open communication channel. Transmit your message, proposal, or inquiry directly into the terminal console.
            </p>
          </motion.div>

          <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-2 gap-12 lg:gap-x-16 max-md:gap-8 items-start">
            {/* Details & Links */}
            <motion.div
              data-voice-cue="contact-links"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-[var(--surface-primary)] p-8 max-md:p-5 min-w-0 border border-[var(--border-color)] relative shadow-[var(--shadow-card)]"
            >
              <div className="absolute top-1.5 left-1.5 w-2 h-2 border-t-2 border-l-2 border-[var(--accent)]" />
              <div className="absolute top-1.5 right-1.5 w-2 h-2 border-t-2 border-r-2 border-[var(--accent)]" />

              <div className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent)] mb-4 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-ping" aria-hidden="true" />
                <span>TERMINAL_TELEMETRY</span>
              </div>

              <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-4">
                I am currently seeking internship roles in <strong className="text-[var(--text-primary)]">Artificial Intelligence</strong>, <strong className="text-[var(--text-primary)]">Machine Learning</strong>, and <strong className="text-[var(--text-primary)]">Full-Stack Engineering</strong>.
              </p>

              <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-8">
                Whether you have an opportunity, a technical collaboration, or want to discuss machine learning architectures — frequency channels are open.
              </p>

              <div className="border-t border-[var(--border-color)]">
                <button
                  type="button"
                  onClick={copyEmail}
                  title="Copy email to clipboard"
                  className={`${rowClass} w-full text-left`}
                >
                  <span className="text-[var(--accent)] font-semibold shrink-0">EMAIL</span>
                  <span className={rowValue}>
                    {copied ? (
                      <span className="text-[var(--accent)] font-bold">COPIED TO CLIPBOARD ◈</span>
                    ) : (
                      `${personalInfo.email} ⧉`
                    )}
                  </span>
                </button>

                <a
                  href={personalInfo.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={rowClass}
                >
                  <span className="text-[var(--accent)] font-semibold shrink-0">GITHUB</span>
                  <span className={rowValue}>{displayUrl(personalInfo.github)} <span className="arrow-nudge">↗</span></span>
                </a>

                <a
                  href={personalInfo.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={rowClass}
                >
                  <span className="text-[var(--accent)] font-semibold shrink-0">LINKEDIN</span>
                  <span className={rowValue}>{displayUrl(personalInfo.linkedin)} <span className="arrow-nudge">↗</span></span>
                </a>

                <a
                  href={personalInfo.resumeLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={rowClass}
                >
                  <span className="text-[var(--accent)] font-semibold shrink-0">RESUME / CV</span>
                  <span className={rowValue}>PDF_DOWNLOAD ↓</span>
                </a>
              </div>
            </motion.div>

            {/* Transmission Form */}
            <motion.form
              data-voice-cue="contact-form"
              onSubmit={handleSubmit}
              noValidate
              className="bg-[var(--surface-primary)] p-8 max-md:p-5 min-w-0 border border-[var(--border-color)] relative shadow-[var(--shadow-card)] grid gap-4"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <div className="absolute top-1.5 left-1.5 w-2 h-2 border-t-2 border-l-2 border-[var(--accent)]" />
              <div className="absolute top-1.5 right-1.5 w-2 h-2 border-t-2 border-r-2 border-[var(--accent)]" />

              <div className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent)] mb-2 flex items-center gap-2">
                <span>&gt;</span>
                <span>COMMS_TRANSMITTER</span>
              </div>

              <input
                type="text"
                name="bot_field"
                value={formState.bot_field}
                onChange={handleInputChange}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              <label htmlFor="contact-name" className={labelClass}>
                <span>IDENTIFIER / NAME</span>
                <input
                  type="text"
                  id="contact-name"
                  name="name"
                  value={formState.name}
                  onChange={handleInputChange}
                  placeholder="Enter your name or entity"
                  required
                  minLength={2}
                  maxLength={100}
                  className={inputClass}
                />
              </label>

              <label htmlFor="contact-email" className={labelClass}>
                <span>FREQUENCY ADDRESS / EMAIL</span>
                <input
                  type="email"
                  id="contact-email"
                  name="email"
                  value={formState.email}
                  onChange={handleInputChange}
                  placeholder="name@domain.com"
                  required
                  maxLength={254}
                  className={inputClass}
                />
              </label>

              <label htmlFor="contact-message" className={labelClass}>
                <span>PAYLOAD / MESSAGE</span>
                <textarea
                  id="contact-message"
                  name="message"
                  value={formState.message}
                  onChange={handleInputChange}
                  placeholder="Transmit your message here..."
                  required
                  minLength={10}
                  maxLength={5000}
                  className={`${inputClass} min-h-[130px] resize-y`}
                />
              </label>

              {feedback && (
                <div
                  role={status === "error" ? "alert" : "status"}
                  aria-live="polite"
                  className={`p-3 border font-mono text-xs leading-relaxed ${
                    status === "error"
                      ? "border-[var(--status-error-border)] bg-[var(--status-error-bg)] text-[var(--status-error-text)]"
                      : "border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-text)]"
                  }`}
                >
                  <p>{feedback}</p>
                  {status === "error" && (
                    <a
                      href={`mailto:${personalInfo.email}`}
                      className="inline-block mt-1.5 text-[var(--accent)] underline font-bold"
                    >
                      Send directly to {personalInfo.email} ↗
                    </a>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={status === "sending"}
                className="mt-2 inline-flex items-center justify-center gap-2.5 px-7 py-4 max-md:w-full max-md:min-h-[48px] bg-[var(--accent)] text-[var(--accent-contrast)] font-mono text-sm font-bold tracking-wider uppercase hover:bg-[var(--accent-secondary)] shadow-[var(--shadow-card)] transition-all duration-200 disabled:opacity-50"
              >
                {status === "sending" ? (
                  <span>ENCRYPTING &amp; TRANSMITTING...</span>
                ) : status === "success" ? (
                  <>
                    <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>TRANSMISSION CONFIRMED!</span>
                  </>
                ) : (
                  <>
                    <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <line x1="22" y1="2" x2="11" y2="13"></line>
                      <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                    </svg>
                    <span>TRANSMIT MESSAGE</span>
                  </>
                )}
              </button>
            </motion.form>
          </div>
        </div>
      </section>

      <AlienPursuit />

      <footer className="border-t border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] py-6 max-md:pb-[calc(104px+env(safe-area-inset-bottom,0px))] font-mono text-xs">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <p className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-[var(--accent)] rounded-full" aria-hidden="true" />
            <span>SYSTEM STATUS: OPERATIONAL</span>
            <span className="text-[var(--text-muted)]">{"//"}</span>
            <span>ENGINEERED BY <strong className="text-[var(--accent)] font-semibold">{personalInfo.name.toUpperCase()}</strong></span>
          </p>

          <p className="text-[var(--text-secondary)]">© {new Date().getFullYear()} · ALL RIGHTS RESERVED</p>

          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="inline-flex items-center gap-2 max-md:min-h-[44px] text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors"
          >
            <span>RETURN TO TOP</span>
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 19V5m-6 6 6-6 6 6" />
            </svg>
          </a>
        </div>
      </footer>
    </div>
  );
}
