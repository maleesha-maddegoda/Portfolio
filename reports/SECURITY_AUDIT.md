# Security Audit Report — Maleesha Maddegoda Portfolio

**Date:** 2026-12-01  
**Scope:** HTTP security headers (`next.config.ts`), API routes (`app/api/*`), MAVIX AI assistant (`app/api/vee/route.ts`, `components/VeeBot.tsx`), contact form (`components/Contact.tsx`, `app/api/contact/route.ts`), GitHub integration (`lib/github.ts`), and npm dependencies.

---

## 1. Vulnerabilities & Gaps Identified (Initial State)

| # | Severity | Issue | File(s) | Remediation |
|---|---|---|---|---|
| 1 | High | Hardcoded Web3Forms UUID key fallback in client & server source code | `components/Contact.tsx`, `app/api/contact/route.ts` | Removed hardcoded fallback UUID; `WEB3FORMS_ACCESS_KEY` is read exclusively from server env with safe `503` fallback and `mailto:` option. |
| 2 | High | Contact form bypassed `/api/contact` server validation, CSRF origin check, honeypot, and rate limiting | `components/Contact.tsx` | Routed contact form submissions through `POST /api/contact` with client + server validation and honeypot field. |
| 3 | Medium | Overly permissive CSP (`https:` wildcards in `connect-src` and `img-src`, unused third-party script/style CDNs, missing `media-src`) | `next.config.ts` | Removed unused CDNs (`cdn.jsdelivr.net`, `unpkg.com`, `fonts.googleapis.com`, `fonts.gstatic.com`), added explicit `media-src 'self' blob: data:` (eliminating runtime CSP console violation from Spline), and scoped `connect-src`/`img-src` to required origins. |
| 4 | Medium | Email subject header injection risk if `name` contains CR/LF characters | `app/api/contact/route.ts` | Normalized `name` (`replace(/[\r\n]+/g, " ")`) before embedding in email subject. |
| 5 | Medium | Payload size check used string `.length` rather than UTF-8 byte length | `app/api/contact/route.ts`, `app/api/vee/route.ts` | Switched to `Buffer.byteLength(raw, "utf8")` and validated parsed JSON object structure. |
| 6 | Low (Dev/Build Only) | `npm audit` reports 4 transitive advisories (`cross-spawn` 7.0.0–7.0.6 from `eslint`/`@react-three/drei`; `@vitest/mocker` & `tinypool` from `vitest` 3.x devDependency) | `package-lock.json` | Documented below; none of these packages ship in production browser or server runtime handlers. |

---

## 2. HTTP Security Headers (`next.config.ts`)

All routes (`/(.*)`) serve:
- `Content-Security-Policy`: Restricts `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`, `frame-src 'self'`, explicit `media-src 'self' blob: data:`, and scoped `connect-src` / `img-src` for Spline (`prod.spline.design`, `*.spline.design`, and `unpkg.com` for `@splinetool/runtime` WASM assets such as `bevel.wasm`), GitHub API (`api.github.com`), and Vercel analytics.
  - *Note on `'unsafe-inline'` & `'unsafe-eval'`*: Retained because Next.js App Router inline hydration scripts require `'unsafe-inline'` (without per-request nonces) and `@splinetool/runtime` (`gaussian-splat-compression.js`) uses `new Function(...)` + WebAssembly (`'wasm-unsafe-eval'`).
- `Strict-Transport-Security`: `max-age=63072000; includeSubDomains; preload`
- `X-Frame-Options`: `DENY`
- `X-Content-Type-Options`: `nosniff`
- `Referrer-Policy`: `strict-origin-when-cross-origin`
- `Permissions-Policy`: `camera=(), microphone=(), geolocation=(), browsing-topics=()`
- `poweredByHeader: false`

---

## 3. API Routes & AI Assistant (MAVIX) Security

- **Server-Side Secrets:** `GEMINI_API_KEY`, `GITHUB_TOKEN`/`GITHUB_PAT`, and `WEB3FORMS_ACCESS_KEY` are accessed strictly in server routes/modules (`app/api/*`, `lib/github.ts`). No secrets are prefixed with `NEXT_PUBLIC_` or sent to clients.
- **Origin Verification (`validateOrigin`):** Enforces same-origin or allowed production hosts (`maleesha-maddegoda.vercel.app`, `maleesha.dev`) on `POST /api/contact` and `POST /api/vee`.
- **Rate Limiting (`checkRateLimit`):**
  - `POST /api/contact`: 5 requests / 10 min per IP.
  - `POST /api/vee`: 15 requests / min per IP + global 25 requests / min per-process Gemini cap.
  - `GET /api/github-projects`: 60 requests / min per IP.
- **Input Validation & Prompt Injection Mitigation:**
  - `POST /api/vee` caps payload at 4,096 bytes and message at 1,000 chars, uses Gemini `responseSchema` enum classification (`[...queries, "UNKNOWN"]`) rather than free-form model output, and renders deterministic answers strictly from `data/portfolio.ts` via `veeReply()`.
  - `POST /api/contact` validates `name` (2–100 chars), RFC-style `email` (5–254 chars), `message` (10–5,000 chars), and checks honeypot fields.
- **Error Handling:** External API errors (Gemini, GitHub, Web3Forms) are logged server-side and return sanitized user-facing messages with zero stack traces or credentials.
- **Dev-Only Preview Route:** `app/api/contact/preview/route.ts` explicitly returns `404` when `NODE_ENV === "production"`.

---

## 4. Remaining Risks & Recommendations

1. **In-Memory Rate Limiting:** `lib/security.ts` stores counters in process memory. On serverless platforms (Vercel), instances do not share memory across cold starts. For high-traffic production abuse protection, consider backing rate limits with Upstash Redis / Vercel WAF if needed in the future.
2. **`unsafe-inline` / `unsafe-eval` in CSP:** Needed by Next.js static hydration (without middleware nonces) and `@splinetool/runtime` (`new Function`). Removing them would require nonces (forcing dynamic rendering) or replacing Spline's compression decoder.
3. **Dev/Build Transitive Advisories (`npm audit`)**: `npm audit` reports 4 advisories (`cross-spawn@7.0.6` under `eslint`/`@react-three/drei`, and `@vitest/mocker` + `tinypool` under `vitest@3.2.7` devDependency, which would require a breaking major bump to Vitest 5). None of these execute in the production Next.js server or browser runtime. Keep dev tooling updated as compatible non-breaking patches become available.
