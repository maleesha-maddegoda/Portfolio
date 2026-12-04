"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  featuredProjects,
  minorProjects,
  type MinorProject,
} from "@/data/portfolio";
import SectionHeader from "@/components/SectionHeader";
import { useOptionalVoiceGuide } from "@/components/VoiceGuideProvider";

function GitHubIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
    </svg>
  );
}

function ExternalLinkIcon() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

const categories = ["AI / ML", "Web Development", "Mobile App", "Fullstack", "Design"] as const;
type Filter = "All" | (typeof categories)[number];
const filters: Filter[] = ["All", ...categories];

function normalizeRepoKey(githubUrl: string, title: string): string {
  return (githubUrl || title).trim().toLowerCase().replace(/\/+$/, "");
}

const CURATED_POSTER_BY_KEY = new Map<string, string>(
  featuredProjects.map((fp) => [normalizeRepoKey(fp.github, fp.title), fp.imageUrl])
);

const CURATED_FALLBACK_BY_KEY = new Map<string, MinorProject>(
  minorProjects.map((mp) => [normalizeRepoKey(mp.github, mp.title), mp])
);

function isValidProjectItem(item: unknown): item is MinorProject {
  if (!item || typeof item !== "object") return false;
  const p = item as Record<string, unknown>;
  return (
    typeof p.title === "string" &&
    p.title.length > 0 &&
    typeof p.description === "string" &&
    Array.isArray(p.tags) &&
    typeof p.github === "string"
  );
}

function enrichAndDeduplicate(projects: MinorProject[]): MinorProject[] {
  const seen = new Set<string>();
  const out: MinorProject[] = [];

  for (const project of projects) {
    const key = normalizeRepoKey(project.github, project.title);
    if (!key || seen.has(key)) continue;
    seen.add(key);

    const curated = CURATED_FALLBACK_BY_KEY.get(key);
    const curatedImage = CURATED_POSTER_BY_KEY.get(key);

    out.push({
      ...curated,
      ...project,
      description: curated?.description || project.description,
      tags: curated && curated.tags.length > 0 ? curated.tags : project.tags,
      category: curated?.category || project.category,
      imageUrl: project.imageUrl || curated?.imageUrl || curatedImage,
      live: project.live || curated?.live,
    });
  }

  return out;
}

/**
 * Renders either the static curated showcase banner for flagship repositories
 * or an auto-generated high-contrast HUD showcase card for any public repo synced from GitHub.
 */
function ProjectShowcaseBanner({ project }: { project: MinorProject }) {
  const key = normalizeRepoKey(project.github, project.title);
  const posterUrl =
    project.imageUrl ||
    CURATED_FALLBACK_BY_KEY.get(key)?.imageUrl ||
    CURATED_POSTER_BY_KEY.get(key);

  if (posterUrl) {
    return (
      <div className="relative overflow-hidden rounded-xl aspect-[1400/860] bg-[#080B09] border border-[var(--border-color)] group-hover:border-[var(--accent)] transition-all duration-500 shadow-[var(--shadow-card)]">
        <Image
          src={posterUrl}
          alt={`${project.title} interactive interface showcase`}
          fill
          sizes="(max-width: 1024px) 100vw, 58vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[var(--accent)]/10 opacity-30 transition-opacity duration-500 group-hover:opacity-0"
        />
        <span aria-hidden="true" className="shine-sweep" />
      </div>
    );
  }

  const repoDisplay = project.github.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  const hostDisplay = project.live
    ? project.live.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")
    : repoDisplay;

  return (
    <div
      data-testid="dynamic-repo-showcase"
      className="relative overflow-hidden rounded-xl aspect-[1400/860] max-md:aspect-auto max-md:min-h-[210px] bg-[#080B09] border border-[var(--border-color)] group-hover:border-[var(--accent)] transition-all duration-500 shadow-[var(--shadow-card)] p-5 max-md:p-4 max-md:gap-3 sm:p-7 flex flex-col justify-between text-[#F4F7F2]"
    >
      {/* Ambient neural grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(420px circle at 20% 25%, rgba(163, 232, 135, 0.16), transparent 65%), linear-gradient(rgba(163, 232, 135, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(163, 232, 135, 0.04) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 36px 36px, 36px 36px",
        }}
      />

      {/* Top row: Category pill + Star badge */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-[rgba(163,232,135,0.35)] bg-[rgba(163,232,135,0.12)] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#A3E887]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#A3E887]" aria-hidden="true" />
          {project.category} {"//"} GITHUB REPO
        </span>
        {project.stars !== undefined && project.stars > 0 && (
          <span className="rounded-full border border-[#263428] bg-[#111811] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#A3E887]">
            ★ {project.stars}
          </span>
        )}
      </div>

      {/* Center browser / repository telemetry preview frame */}
      <div className="relative z-10 my-auto rounded-lg border border-[#263428] bg-[#0D120E]/95 overflow-hidden shadow-xl">
        <div className="flex items-center justify-between border-b border-[#263428] bg-[#111811] px-3.5 py-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-[#ef4444]/75" />
            <span className="h-2 w-2 rounded-full bg-[#eab308]/75" />
            <span className="h-2 w-2 rounded-full bg-[#22c55e]/75" />
          </div>
          <span className="truncate max-w-[70%] rounded-full border border-[#263428] bg-[#080B09] px-3 py-0.5 font-mono text-[10px] text-[#879486]">
            {hostDisplay}
          </span>
          <span className="font-mono text-[9px] text-[#A3E887]">PUBLIC</span>
        </div>

        <div className="p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-mono text-xs sm:text-sm font-bold tracking-tight text-[#A3E887]">
              &gt; repo::{project.github.replace(/\/+$/, "").split("/").pop() || "repository"}
            </div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#879486]">
              {project.live ? "LIVE DEPLOYMENT READY" : "ACTIVE SOURCE TREE"}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded border border-[#263428] bg-[#111811] p-3">
              <div className="font-mono text-[9px] uppercase tracking-wider text-[#879486]">
                DOMAIN SECTOR
              </div>
              <div className="mt-1 font-mono text-xs font-semibold text-[#F4F7F2]">
                {project.category}
              </div>
            </div>
            <div className="rounded border border-[#263428] bg-[#111811] p-3">
              <div className="font-mono text-[9px] uppercase tracking-wider text-[#879486]">
                SYNC STATUS
              </div>
              <div className="mt-1 font-mono text-xs font-semibold text-[#A3E887]">
                VERIFIED REPO
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {project.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded border border-[#263428] bg-[#111811] px-2 py-0.5 font-mono text-[10px] text-[#D6F7C8]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom repository path strip */}
      <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-[11px] text-[#879486]">
        <span className="truncate">◈ {repoDisplay}</span>
        <span className="shrink-0 text-[#A3E887]">SOURCE ↗</span>
      </div>

      <span aria-hidden="true" className="shine-sweep" />
    </div>
  );
}

export default function Projects({
  initialProjects = [],
}: {
  initialProjects?: MinorProject[];
}) {
  const fallbackList = enrichAndDeduplicate(
    initialProjects.length > 0 ? initialProjects : minorProjects
  );
  const [activeFilter, setActiveFilter] = useState<Filter>("All");
  const [githubProjects, setGithubProjects] = useState<MinorProject[]>(fallbackList);
  const [syncState, setSyncState] = useState<"syncing" | "live" | "cached" | "error">(
    "syncing"
  );
  const [syncError, setSyncError] = useState<string | null>(null);
  const inFlightRef = useRef(false);
  const reduceMotion = useReducedMotion();
  const voiceGuide = useOptionalVoiceGuide();
  const activeVoiceHighlightId = voiceGuide?.activeHighlightId ?? null;

  useEffect(() => {
    if (!activeVoiceHighlightId || !activeVoiceHighlightId.startsWith("project-")) return;
    if (activeFilter !== "All") {
      const id = window.setTimeout(() => setActiveFilter("All"), 0);
      return () => window.clearTimeout(id);
    }
  }, [activeFilter, activeVoiceHighlightId]);

  const loadGitHubProjects = useCallback(
    async (signal?: AbortSignal, forceRefresh = false) => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;

      try {
        const endpoint = forceRefresh
          ? "/api/github-projects?refresh=1"
          : "/api/github-projects";
        const res = await fetch(endpoint, { signal, cache: "no-store" });
      if (!res.ok) {
        throw new Error(`Sync request failed (${res.status})`);
      }
      const data: unknown = await res.json();
      const parsed = data as {
        success?: boolean;
        source?: string;
        error?: string;
        projects?: unknown[];
      };

      const validProjects = Array.isArray(parsed.projects)
        ? enrichAndDeduplicate(parsed.projects.filter(isValidProjectItem))
        : [];

      if (validProjects.length > 0) {
        setGithubProjects(validProjects);
      }

      if (parsed.source === "github" && parsed.success) {
        setSyncState("live");
        setSyncError(null);
      } else {
        setSyncState("cached");
        setSyncError(parsed.error ?? null);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setSyncState("error");
      setSyncError("Could not reach live GitHub sync. Displaying verified local project archive.");
    } finally {
      inFlightRef.current = false;
    }
  }, []);

  const handleRetrySync = () => {
    setSyncState("syncing");
    setSyncError(null);
    void loadGitHubProjects(undefined, true);
  };

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 10000);

    const startTimer = window.setTimeout(() => {
      void loadGitHubProjects(controller.signal).finally(() => {
        window.clearTimeout(timer);
      });
    }, 0);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(timer);
      controller.abort();
      inFlightRef.current = false;
    };
  }, [loadGitHubProjects]);

  const allProjects = githubProjects.length > 0 ? githubProjects : fallbackList;

  const filteredProjects =
    activeFilter === "All"
      ? allProjects
      : allProjects.filter((p) => p.category === activeFilter);

  return (
    <section id="projects" className="py-[120px] max-md:py-20 bg-[var(--bg-primary)] relative">
      <div className="wrap">
        <SectionHeader
          title="Projects"
          subtitle="Curated spacecraft systems and intelligent architectures spanning deep learning, computer vision, and full-stack engineering."
          listenSectionId="projects"
        />

        {allProjects.length === 0 ? (
          <div className="w-full p-10 sm:p-14 border border-[var(--border-color)] bg-[var(--surface-primary)] relative overflow-hidden text-center max-w-3xl mx-auto my-8 shadow-[var(--shadow-card)]">
            <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mb-3">
              Projects Archive Unavailable
            </h3>
            <p className="text-[var(--text-secondary)] text-sm sm:text-base max-w-xl mx-auto leading-relaxed mb-6 font-sans">
              Explore all public repositories directly on GitHub.
            </p>
            <a
              href="https://github.com/maleesha-maddegoda"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-6 py-3 border border-[var(--accent)] bg-[var(--surface-secondary)] text-[var(--accent)] font-mono text-xs font-bold uppercase tracking-wider hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] transition-all duration-300"
            >
              <GitHubIcon />
              <span>EXPLORE GITHUB DIRECTLY</span>
              <span className="arrow-nudge">↗</span>
            </a>
          </div>
        ) : (
          <>
            {/* Live GitHub Sync Telemetry + Category Filter Controls */}
            <div data-voice-cue="projects-sync" className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14 pb-6 max-md:mb-10 max-md:pb-5 border-b border-[var(--border-color)]">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--accent)] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--accent)]"></span>
                  </span>
                  <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent)] font-semibold">
                    DATABASE_ARCHIVE //{" "}
                    {syncState === "live"
                      ? "LIVE GITHUB SYNC"
                      : syncState === "syncing"
                      ? "SYNCING LIVE..."
                      : "LOCAL ARCHIVE"}
                  </span>
                  {(syncState === "error" || syncState === "cached") && (
                    <button
                      type="button"
                      onClick={handleRetrySync}
                      className="ml-2 px-2 py-0.5 border border-[var(--border-accent)] bg-[var(--surface-primary)] text-[var(--accent)] font-mono text-[10px] font-bold uppercase tracking-wider hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] transition-colors"
                    >
                      RETRY SYNC
                    </button>
                  )}
                </div>
                <h3 className="font-heading text-2xl md:text-3xl font-bold text-[var(--text-primary)]">
                  Repositories &amp; Machine Learning Models
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  {syncError ||
                    "Synchronized directly from public GitHub repositories across various architectures and frameworks."}
                </p>
              </div>

              {/* Category Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filter projects by category"
                className="flex flex-wrap gap-2 max-md:flex-nowrap max-md:overflow-x-auto max-md:max-w-full max-md:pb-2 max-md:touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {filters.map((f) => (
                  <button
                    key={f}
                    type="button"
                    role="tab"
                    aria-selected={activeFilter === f}
                    onClick={() => setActiveFilter(f)}
                    className={`relative font-mono text-xs uppercase tracking-wider px-3.5 py-2 max-md:shrink-0 max-md:whitespace-nowrap max-md:min-h-[44px] border overflow-hidden transition-all duration-200 ${
                      activeFilter === f
                        ? "text-[var(--accent-contrast)] font-bold border-[var(--accent)] shadow-[var(--shadow-card)]"
                        : "border-[var(--border-color)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    }`}
                  >
                    {activeFilter === f && (
                      <motion.span
                        layoutId="projects-filter-tab"
                        className="absolute inset-0 bg-[var(--accent)]"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="relative z-10">{f}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Unified Alternating Overlapping Showcase List */}
            {filteredProjects.length === 0 ? (
              <div className="p-8 border border-[var(--border-color)] bg-[var(--surface-primary)] text-center font-mono text-sm text-[var(--text-secondary)]">
                No repositories found in category{" "}
                <span className="text-[var(--accent)] font-semibold">&quot;{activeFilter}&quot;</span>.
                Select &quot;All&quot; to view all repositories.
              </div>
            ) : (
              <div data-testid="projects-archive-grid" className="space-y-24 lg:space-y-28 max-md:space-y-14">
                <AnimatePresence mode="popLayout">
                  {filteredProjects.map((project, idx) => {
                    const isReversed = idx % 2 === 1;
                    const num = String(idx + 1).padStart(2, "0");
                    const repoSlug =
                      project.github.replace(/\/+$/, "").split("/").pop()?.toLowerCase() || "";
                    const projectCueId = repoSlug ? `project-${repoSlug}` : undefined;
                    const isVoiceHighlighted =
                      Boolean(projectCueId) && activeVoiceHighlightId === projectCueId;

                    return (
                      <motion.article
                        layout
                        key={project.github || project.title}
                        data-voice-cue={projectCueId}
                        data-voice-highlighted={isVoiceHighlighted ? "true" : undefined}
                        initial={{ opacity: 0, y: 28 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ duration: reduceMotion ? 0 : 0.35, ease: "easeOut" }}
                        className="group/row grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-0 min-w-0"
                      >
                        {/* Left/Right Showcase Visual Banner */}
                        <a
                          href={project.live ?? project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.live ? "Open live site" : "View code"}: ${project.title}`}
                          className={`group relative block min-w-0 lg:row-start-1 ${
                            isReversed
                              ? "lg:col-start-6 lg:col-end-13"
                              : "lg:col-start-1 lg:col-end-8"
                          }`}
                        >
                          <ProjectShowcaseBanner project={project} />
                        </a>

                        {/* Overlapping Editorial Content Column */}
                        <div
                          className={`relative z-10 min-w-0 lg:row-start-1 flex flex-col gap-4 ${
                            isReversed
                              ? "lg:col-start-1 lg:col-end-7 lg:items-start lg:text-left"
                              : "lg:col-start-7 lg:col-end-13 lg:items-end lg:text-right"
                          }`}
                        >
                          <div className="flex flex-wrap items-center gap-3 font-mono text-xs tracking-wider text-[var(--accent)] font-semibold">
                            {isReversed ? (
                              <>
                                <span>{num}</span>
                                <span
                                  className="h-px w-10 bg-[var(--border-accent)]"
                                  aria-hidden="true"
                                />
                                <span>{project.category}</span>
                              </>
                            ) : (
                              <>
                                <span>{project.category}</span>
                                <span
                                  className="h-px w-10 bg-[var(--border-accent)]"
                                  aria-hidden="true"
                                />
                                <span>{num}</span>
                              </>
                            )}
                          </div>

                          <h3 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)] transition-colors duration-300 group-hover/row:text-[var(--accent)]">
                            <a
                              href={project.live ?? project.github}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:underline underline-offset-4"
                            >
                              {project.title}
                            </a>
                          </h3>

                          <div className="w-full rounded-xl p-5 max-md:p-4 sm:p-6 bg-[var(--surface-elevated)]/95 backdrop-blur-md border border-[var(--border-color)] shadow-[var(--shadow-card)]">
                            <p className="text-[var(--text-secondary)] text-sm sm:text-[0.94rem] leading-relaxed">
                              {project.description}
                            </p>
                          </div>

                          <ul
                            aria-label={`${project.title} tech stack`}
                            className={`flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-xs text-[var(--text-muted)] ${
                              isReversed ? "lg:justify-start" : "lg:justify-end"
                            }`}
                          >
                            {project.tags.map((tag) => (
                              <li
                                key={tag}
                                className="transition-colors duration-200 hover:text-[var(--accent)]"
                              >
                                {tag}
                              </li>
                            ))}
                          </ul>

                          <div
                            className={`flex items-center gap-4 pt-1 ${
                              isReversed ? "lg:justify-start" : "lg:justify-end"
                            }`}
                          >
                            {project.stars !== undefined && project.stars > 0 && (
                              <span className="flex items-center gap-1 font-mono text-xs text-[var(--accent)] bg-[var(--surface-primary)] px-2.5 py-1 border border-[var(--border-color)] rounded-md">
                                <span aria-hidden="true">★</span>
                                <span>{project.stars}</span>
                              </span>
                            )}
                            <a
                              href={project.github}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${project.title} source code on GitHub`}
                              title="GitHub Repository"
                              className="p-2 max-md:min-w-[44px] max-md:min-h-[44px] inline-flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--accent)] hover:bg-[var(--accent-highlight)] transition-all duration-200"
                            >
                              <GitHubIcon />
                            </a>
                            {project.live && (
                              <a
                                href={project.live}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${project.title} live site`}
                                title="Open Live Deployment"
                                className="p-2 max-md:min-w-[44px] max-md:min-h-[44px] inline-flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--accent)] hover:bg-[var(--accent-highlight)] transition-all duration-200"
                              >
                                <ExternalLinkIcon />
                              </a>
                            )}
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
