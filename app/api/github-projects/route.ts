import { NextResponse } from "next/server";
import {
  deduplicateProjects,
  fetchGitHubProjects,
  GitHubRateLimitError,
} from "@/lib/github";
import { minorProjects } from "@/data/portfolio";
import { checkRateLimit, getClientIp } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(`github-sync:${clientIp}`, 60, 60 * 1000);

  const cacheHeaders = {
    "Cache-Control": "no-store, no-cache, must-revalidate",
    "X-Content-Type-Options": "nosniff",
  };

  const fallbackProjects = deduplicateProjects(minorProjects);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        source: "rate_limited",
        error: "Too many repository synchronization requests.",
        count: fallbackProjects.length,
        lastUpdated: new Date().toISOString(),
        projects: fallbackProjects,
      },
      {
        status: 429,
        headers: {
          ...cacheHeaders,
          "Retry-After": Math.ceil((rateLimit.resetTime - Date.now()) / 1000).toString(),
        },
      }
    );
  }

  const { searchParams } = new URL(request.url);
  const bypassCache = searchParams.get("refresh") === "1";

  try {
    const liveProjects = await fetchGitHubProjects({ bypassCache });
    const projects =
      liveProjects.length > 0 ? liveProjects : fallbackProjects;

    return NextResponse.json(
      {
        success: true,
        source: liveProjects.length > 0 ? "github" : "fallback",
        count: projects.length,
        lastUpdated: new Date().toISOString(),
        projects,
      },
      {
        status: 200,
        headers: cacheHeaders,
      }
    );
  } catch (error: unknown) {
    const isRateLimited = error instanceof GitHubRateLimitError;
    console.error("Error syncing GitHub repositories:", error);

    return NextResponse.json(
      {
        success: false,
        source: isRateLimited ? "rate_limited" : "fallback",
        error: isRateLimited
          ? "GitHub API rate limit reached. Showing local project archive."
          : "GitHub synchronization temporarily unavailable. Showing local project archive.",
        count: fallbackProjects.length,
        lastUpdated: new Date().toISOString(),
        projects: fallbackProjects,
      },
      {
        status: 200,
        headers: cacheHeaders,
      }
    );
  }
}
