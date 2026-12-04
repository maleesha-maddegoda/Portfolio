import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  categorizeRepo,
  deduplicateProjects,
  fetchGitHubProjects,
  formatRepoTitle,
  GitHubRateLimitError,
  resetGitHubCache,
  type GitHubRepo,
} from "@/lib/github";
import { minorProjects } from "@/data/portfolio";

const makeRepo = (overrides: Partial<GitHubRepo> = {}): GitHubRepo => ({
  id: 1,
  name: "agrinova-ai",
  full_name: "maleesha-maddegoda/agrinova-ai",
  description: "Crop disease detection with PyTorch",
  html_url: "https://github.com/maleesha-maddegoda/agrinova-ai",
  homepage: "https://agrinova.example.com",
  topics: ["pytorch", "computer-vision"],
  language: "Python",
  stargazers_count: 5,
  fork: false,
  archived: false,
  pushed_at: "2026-10-01T00:00:00Z",
  created_at: "2026-01-01T00:00:00Z",
  ...overrides,
});

describe("GitHub project utilities & API resilience", () => {
  beforeEach(() => {
    resetGitHubCache();
    vi.restoreAllMocks();
  });

  it("formats repo names and preserves technical acronyms", () => {
    expect(formatRepoTitle("agrinova-ai")).toBe("Agrinova AI");
    expect(formatRepoTitle("rag_nlp_api")).toBe("RAG NLP API");
  });

  it("categorizes repositories intelligently", () => {
    expect(categorizeRepo(makeRepo())).toBe("AI / ML");
    expect(
      categorizeRepo(
        makeRepo({
          name: "cinema-mobile",
          description: "React Native booking app",
          topics: ["react-native", "expo"],
          language: "TypeScript",
        })
      )
    ).toBe("Mobile App");
    expect(
      categorizeRepo(
        makeRepo({
          name: "portfolio-site",
          description: "Personal web site",
          topics: ["nextjs"],
          language: "TypeScript",
        })
      )
    ).toBe("Web Development");
  });

  it("deduplicates projects by normalized GitHub URL", () => {
    const dupes = [
      minorProjects[0],
      { ...minorProjects[0], github: `${minorProjects[0].github}/` },
      minorProjects[1],
    ];
    expect(deduplicateProjects(dupes)).toHaveLength(2);
  });

  it("fetches, validates, filters profile and private repos, and caches results", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => [
        makeRepo({ id: 1, name: "maleesha-maddegoda" }),
        makeRepo({ id: 2, name: "earth-scope", html_url: "https://github.com/maleesha-maddegoda/earth-scope" }),
        makeRepo({ id: 3, name: "serenity-ai-companion", private: true }),
        makeRepo({ id: 4, name: "secret-internal-repo", visibility: "private" }),
        { invalid: true },
      ],
    });
    vi.stubGlobal("fetch", fetchMock);

    const first = await fetchGitHubProjects();
    const second = await fetchGitHubProjects();

    expect(first).toHaveLength(1);
    expect(first[0].title).toBe("Earth Scope");
    expect(second).toEqual(first);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("throws GitHubRateLimitError on 429 or exhausted rate limit", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 429,
        statusText: "Too Many Requests",
        headers: new Headers({ "retry-after": "120" }),
      })
    );

    await expect(fetchGitHubProjects({ bypassCache: true })).rejects.toBeInstanceOf(
      GitHubRateLimitError
    );
  });

  it("throws on malformed non-array GitHub payload", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers(),
        json: async () => ({ message: "unexpected" }),
      })
    );

    await expect(fetchGitHubProjects({ bypassCache: true })).rejects.toThrow(
      /expected an array/i
    );
  });
});
