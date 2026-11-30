import { NextResponse } from "next/server";
import {
  checkRateLimit,
  getClientIp,
  isValidEmail,
  sanitizeString,
  validateOrigin,
} from "@/lib/security";

export const runtime = "nodejs";

export async function POST(request: Request) {
  // 1. Origin verification (CSRF protection)
  if (!validateOrigin(request)) {
    return NextResponse.json(
      { error: "Request origin not authorized." },
      { status: 403 }
    );
  }

  // 2. IP-based Rate Limiting: 5 requests per 10 minutes per IP
  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(`contact:${clientIp}`, 5, 10 * 60 * 1000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: "Too many contact transmissions. Please wait a few minutes before trying again.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": Math.ceil((rateLimit.resetTime - Date.now()) / 1000).toString(),
        },
      }
    );
  }

  // 3. Payload size check & parsing
  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 10000) {
      return NextResponse.json(
        { error: "Payload exceeds allowable limit." },
        { status: 413 }
      );
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON transmission format." },
      { status: 400 }
    );
  }

  // 4. Honeypot check for automated spam bots
  if (body.bot_field || body.honeypot) {
    return NextResponse.json({ ok: true, message: "Transmission received." });
  }

  // 5. Strict input validation
  const name = sanitizeString(body.name, 100, 2);
  const email = sanitizeString(body.email, 254, 5);
  const message = sanitizeString(body.message, 5000, 10);

  if (!name) {
    return NextResponse.json(
      { error: "Please provide a valid name (2 to 100 characters)." },
      { status: 400 }
    );
  }

  if (!email || !isValidEmail(email)) {
    return NextResponse.json(
      { error: "Please provide a valid email address." },
      { status: 400 }
    );
  }

  if (!message) {
    return NextResponse.json(
      { error: "Please provide a message between 10 and 5,000 characters." },
      { status: 400 }
    );
  }

  // 6. Access Key Check (with default public key fallback)
  const accessKey =
    process.env.WEB3FORMS_ACCESS_KEY ||
    "203197a5-d7d4-424c-b13e-3d145e0d66b7";

  // 7. Dispatch to Web3Forms
  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(10000), // 10s timeout
      body: JSON.stringify({
        access_key: accessKey,
        name,
        email,
        message,
        subject: `[Portfolio Comms] New Transmission from ${name}`,
        from_name: "Portfolio Comms Terminal",
      }),
    });

    const rawText = await response.text();
    let data: { success?: boolean; message?: string } = {};
    try {
      data = JSON.parse(rawText);
    } catch {
      console.warn("Web3Forms response was not JSON:", rawText.slice(0, 120));
      return NextResponse.json(
        {
          error:
            "Provider verification challenge in effect. Please submit directly via the web form.",
        },
        { status: 502 }
      );
    }

    if (!data.success) {
      console.error("Web3Forms submission response error:", data);
      return NextResponse.json(
        {
          error:
            data.message ||
            "Failed to dispatch message to recipient. Please try again.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true, message: "Transmission received." });
  } catch (error) {
    console.error("Web3Forms transmission network error:", error);
    return NextResponse.json(
      { error: "Network error occurred while sending message." },
      { status: 500 }
    );
  }
}
