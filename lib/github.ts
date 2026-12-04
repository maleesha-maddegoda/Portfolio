import { MinorProject, personalInfo } from "@/data/portfolio";

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  topics?: string[];
  language: string | null;
  stargazers_count: number;
  fork: boolean;
  archived: boolean;
  private?: boolean;
  visibility?: string;
  pushed_at: string;
  created_at: string;
}

export class GitHubRateLimitError extends Error {
  retryAfterSeconds: number;
  constructor(message: string, retryAfterSeconds = 60) {
    super(message);
    this.name = "GitHubRateLimitError";
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

const GITHUB_USERNAME =
  personalInfo.github?.replace(/\/$/, "").split("/").pop() || "maleesha-maddegoda";

const CACHE_TTL_MS = 15_000;
let cachedProjects: { data: MinorProject[]; expiresAt: number } | null = null;
let inFlightFetch: Promise<MinorProject[]> | null = null;

export function resetGitHubCache(): void {
  cachedProjects = null;
  inFlightFetch = null;
}

export function isValidGitHubRepo(value: unknown): value is GitHubRepo {
  if (!value || typeof value !== "object") return false;
  const r = value as Record<string, unknown>;
  return (
    typeof r.id === "number" &&
    typeof r.name === "string" &&
    r.name.length > 0 &&
    typeof r.html_url === "string"
  );
}

/**
 * Intelligent categorization based on repository topics, languages, and descriptions.
 */
export function categorizeRepo(
  repo: GitHubRepo
): "AI / ML" | "Web Development" | "Mobile App" | "Fullstack" | "Design" {
  const topics = (repo.topics || []).map((t) => t.toLowerCase());
  const name = repo.name.toLowerCase();
  const desc = (repo.description || "").toLowerCase();
  const lang = (repo.language || "").toLowerCase();
  const text = `${name} ${desc} ${topics.join(" ")}`;

  if (
    topics.some((t) =>
      [
        "ai",
        "machine-learning",
        "deep-learning",
        "pytorch",
        "tensorflow",
        "opencv",
        "computer-vision",
        "nlp",
        "llm",
        "rag",
        "neural-network",
        "keras",
        "yolo",
        "scikit-learn",
        "artificial-intelligence",
        "gemini",
      ].includes(t)
    ) ||
    text.includes("machine learning") ||
    text.includes("deep learning") ||
    text.includes("neural network") ||
    text.includes("computer vision") ||
    text.includes("pytorch") ||
    text.includes("tensorflow") ||
    text.includes("yolo") ||
    text.includes("langchain") ||
    text.includes("huggingface") ||
    text.includes("gemini") ||
    text.includes("efficientnet") ||
    text.includes("ai-powered") ||
    text.includes("ai companion") ||
    text.includes("crop disease") ||
    name.includes("ai") ||
    desc.includes(" ai ") ||
    desc.startsWith("ai ") ||
    lang === "jupyter notebook"
  ) {
    return "AI / ML";
  }

  if (
    topics.some((t) =>
      [
        "flutter",
        "react-native",
        "android",
        "ios",
        "swift",
        "kotlin",
        "expo",
        "mobile-app",
        "mobile",
      ].includes(t)
    ) ||
    text.includes("react native") ||
    text.includes("flutter") ||
    text.includes("android") ||
    text.includes("ios") ||
    text.includes("mobile app") ||
    lang === "dart" ||
    lang === "kotlin" ||
    lang === "swift"
  ) {
    return "Mobile App";
  }

  if (
    topics.some((t) =>
      [
        "fullstack",
        "full-stack",
        "mern",
        "mean",
        "fastapi",
        "django",
        "flask",
        "express",
        "backend",
        "springboot",
        "spring-boot",
        "nestjs",
      ].includes(t)
    ) ||
    text.includes("fullstack") ||
    text.includes("full-stack") ||
    text.includes("backend") ||
    text.includes("fastapi") ||
    text.includes("express") ||
    text.includes("spring boot")
  ) {
    return "Fullstack";
  }

  if (
    topics.some((t) => ["design", "ui", "ux", "figma"].includes(t)) ||
    text.includes("figma") ||
    text.includes("ui/ux") ||
    text.includes("design system")
  ) {
    return "Design";
  }

  if (lang === "python") {
    return "AI / ML";
  }

  return "Web Development";
}

/**
 * Converts repository kebab-case or snake_case name into a clean, professional title.
 */
export function formatRepoTitle(rawName: string): string {
  const parts = rawName.split(/[-_]+/).filter(Boolean);
  const acronyms = new Set([
    "AI",
    "ML",
    "API",
    "NLP",
    "RAG",
    "CNN",
    "RNN",
    "GAN",
    "YOLO",
    "LLM",
    "UI",
    "UX",
    "SLIIT",
    "CV",
    "MVP",
    "IOT",
    "AR",
    "VR",
    "SDK",
    "REST",
  ]);

  return parts
    .map((word) => {
      const upper = word.toUpperCase();
      if (acronyms.has(upper)) return upper === "IOT" ? "IoT" : upper;
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}

/**
 * Combines repository language and topics into curated tags.
 */
export function getRepoTags(repo: GitHubRepo): string[] {
  const tags: string[] = [];

  if (repo.language && repo.language !== "null") {
    tags.push(repo.language);
  }

  if (repo.topics && Array.isArray(repo.topics)) {
    for (const topic of repo.topics) {
      if (typeof topic !== "string" || !topic.trim()) continue;
      const formatted = topic
        .split("-")
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
      if (formatted && !tags.includes(formatted) && tags.length < 5) {
        tags.push(formatted);
      }
    }
  }

  if (tags.length === 0) {
    tags.push("Software Engineering");
  }

  return tags;
}

/**
 * Deduplicates projects by normalized GitHub URL (or title as secondary key).
 */
export function deduplicateProjects(projects: MinorProject[]): MinorProject[] {
  const seen = new Set<string>();
  const result: MinorProject[] = [];

  for (const project of projects) {
    const key = (project.github || project.title).trim().toLowerCase().replace(/\/$/, "");
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(project);
  }

  return result;
}

function sanitizeHttpUrl(url: string | null | undefined): string | undefined {
  if (!url || typeof url !== "string") return undefined;
  const trimmed = url.trim();
  if (!trimmed.startsWith("https://") && !trimmed.startsWith("http://")) {
    return undefined;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.toString()
      : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Fetches all public repositories for the configured GitHub username with
 * timeout, validation, rate-limit handling, caching, and request deduplication.
 */
export async function fetchGitHubProjects(options?: {
  bypassCache?: boolean;
  timeoutMs?: number;
}): Promise<MinorProject[]> {
  const now = Date.now();
  if (!options?.bypassCache && cachedProjects && cachedProjects.expiresAt > now) {
    return cachedProjects.data;
  }

  if (inFlightFetch) {
    return inFlightFetch;
  }

  const timeoutMs = options?.timeoutMs ?? 8000;

  inFlightFetch = (async () => {
    const url = `https://api.github.com/users/${encodeURIComponent(
      GITHUB_USERNAME
    )}/repos?type=public&sort=pushed&direction=desc&per_page=100`;

    const headers: Record<string, string> = {
      Accept: "application/vnd.github.v3+json",
      "User-Agent": "Portfolio-GitHub-Sync/1.0",
    };

    const token = process.env.GITHUB_TOKEN || process.env.GITHUB_PAT;
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      headers,
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });

    if (
      response.status === 429 ||
      (response.status === 403 && response.headers.get("x-ratelimit-remaining") === "0")
    ) {
      const retryAfter = Number(response.headers.get("retry-after")) || 60;
      throw new GitHubRateLimitError(
        `GitHub API rate limit exceeded (${response.status}).`,
        retryAfter
      );
    }

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
    }

    const payload: unknown = await response.json();
    if (!Array.isArray(payload)) {
      throw new Error("Invalid GitHub API response format: expected an array.");
    }

    const validRepos = payload.filter(isValidGitHubRepo);

    const mapped: MinorProject[] = validRepos
      .filter(
        (repo) =>
          repo.private !== true &&
          repo.visibility !== "private" &&
          repo.name.toLowerCase() !== GITHUB_USERNAME.toLowerCase()
      )
      .map((repo) => {
        const category = categorizeRepo(repo);
        const title = formatRepoTitle(repo.name);
        const description =
          repo.description?.trim() ||
          `Production-grade repository exploring ${category.toLowerCase()} architecture, clean code standards, and modern deployment.`;
        const tags = getRepoTags(repo);
        const live = sanitizeHttpUrl(repo.homepage);
        const githubUrl =
          sanitizeHttpUrl(repo.html_url) ??
          `https://github.com/${GITHUB_USERNAME}/${encodeURIComponent(repo.name)}`;

        return {
          title,
          description,
          tags,
          category,
          github: githubUrl,
          live,
          stars: typeof repo.stargazers_count === "number" ? repo.stargazers_count : 0,
          updatedAt: typeof repo.pushed_at === "string" ? repo.pushed_at : undefined,
          isFork: Boolean(repo.fork),
        };
      });

    const projects = deduplicateProjects(mapped);
    cachedProjects = {
      data: projects,
      expiresAt: Date.now() + CACHE_TTL_MS,
    };
    return projects;
  })();

  try {
    return await inFlightFetch;
  } finally {
    inFlightFetch = null;
  }
}
