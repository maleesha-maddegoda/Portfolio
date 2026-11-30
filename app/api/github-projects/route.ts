import { NextResponse } from "next/server";
import { fetchGitHubProjects } from "@/lib/github";
import { minorProjects } from "@/data/portfolio";
import { checkRateLimit, getClientIp } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  // 1. IP-based Rate Limiting (60 requests per minute)
  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(`github-sync:${clientIp}`, 60, 60 * 1000);

  const cacheHeaders = {
    "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    "X-Content-Type-Options": "nosniff",
  };

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        source: "rate_limited",
        error: "Too many repository synchronization requests.",
        count: minorProjects.length,
        lastUpdated: new Date().toISOString(),
        projects: minorProjects,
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

  try {
    const liveProjects = await fetchGitHubProjects();

    return NextResponse.json(
      {
        success: true,
        source: "github",
        count: liveProjects.length,
        lastUpdated: new Date().toISOString(),
        projects: liveProjects,
      },
      {
        status: 200,
        headers: cacheHeaders,
      }
    );
  } catch (error: unknown) {
    // Log detailed error internally on the server
    console.error("Error syncing GitHub repositories:", error);

    // Return sanitized error without exposing internal stack or tokens
    return NextResponse.json(
      {
        success: false,
        source: "fallback",
        error: "GitHub synchronization temporarily unavailable.",
        count: minorProjects.length,
        lastUpdated: new Date().toISOString(),
        projects: minorProjects,
      },
      {
        status: 200, // Return 200 with fallback data so client UI remains functional
        headers: cacheHeaders,
      }
    );
  }
}
