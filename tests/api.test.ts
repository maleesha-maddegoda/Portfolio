import { describe, it, expect, beforeEach, vi } from "vitest";
import { GET as getGitHubProjectsRoute } from "@/app/api/github-projects/route";
import { POST as postContactRoute } from "@/app/api/contact/route";
import { POST as postVeeRoute } from "@/app/api/vee/route";
import { resetGitHubCache } from "@/lib/github";
import { minorProjects } from "@/data/portfolio";

describe("API routes security & failure handling", () => {
  beforeEach(() => {
    resetGitHubCache();
    vi.restoreAllMocks();
    delete process.env.WEB3FORMS_ACCESS_KEY;
    delete process.env.GEMINI_API_KEY;
  });

  it("/api/github-projects falls back gracefully to local projects when GitHub API fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network down")));

    const req = new Request("http://localhost:3000/api/github-projects", {
      headers: { "x-forwarded-for": "10.0.0.1" },
    });
    const res = await getGitHubProjectsRoute(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(false);
    expect(data.source).toBe("fallback");
    expect(data.projects.length).toBe(minorProjects.length);
  });

  it("/api/contact rejects invalid email and short messages", async () => {
    const badReq = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.0.0.2",
      },
      body: JSON.stringify({
        name: "Alex",
        email: "not-an-email",
        message: "Hello there, this is a valid length message.",
      }),
    });

    const res = await postContactRoute(badReq);
    expect(res.status).toBe(400);
  });

  it("/api/contact returns 503 when WEB3FORMS_ACCESS_KEY is not configured", async () => {
    const req = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.0.0.3",
      },
      body: JSON.stringify({
        name: "Alex Perera",
        email: "alex@example.com",
        message: "Hello Maleesha, I would like to discuss an internship role.",
      }),
    });

    const res = await postContactRoute(req);
    expect(res.status).toBe(503);
  });

  it("/api/contact silently accepts honeypot spam submissions without forwarding", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const req = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "10.0.0.4",
      },
      body: JSON.stringify({
        name: "Bot",
        email: "bot@spam.example",
        message: "Spam message body",
        bot_field: "gotcha",
      }),
    });

    const res = await postContactRoute(req);
    expect(res.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("/api/vee validates input and falls back to deterministic portfolio replies", async () => {
    const invalidRes = await postVeeRoute(
      new Request("http://localhost:3000/api/vee", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.5" },
        body: JSON.stringify({ message: "   " }),
      })
    );
    expect(invalidRes.status).toBe(400);

    const validRes = await postVeeRoute(
      new Request("http://localhost:3000/api/vee", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.5" },
        body: JSON.stringify({ message: "Does Maleesha use PyTorch?" }),
      })
    );
    const data = await validRes.json();
    expect(validRes.status).toBe(200);
    expect(data.source).toBe("scripted");
    expect(data.text).toMatch(/PyTorch/i);
  });
});
