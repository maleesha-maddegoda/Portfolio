# Maleesha Maddegoda — AI & ML Engineering Portfolio

[![Quality Assurance](https://github.com/maleesha-maddegoda/Portfolio/actions/workflows/quality.yml/badge.svg)](https://github.com/maleesha-maddegoda/Portfolio/actions/workflows/quality.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-050806?logo=nextdotjs&logoColor=B7FF45)
![React](https://img.shields.io/badge/React-19-050806?logo=react&logoColor=B7FF45)
![TypeScript](https://img.shields.io/badge/TypeScript-5-050806?logo=typescript&logoColor=B7FF45)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-050806?logo=tailwindcss&logoColor=B7FF45)

Personal engineering portfolio of **Maleesha Maddegoda** — Artificial Intelligence & Data Science undergraduate at **SLIIT**, focused on machine learning pipelines, computer vision, climate/geospatial analytics, multilingual LLM applications, and full-stack software engineering.

Live reference: https://maleesha-maddegoda.vercel.app

---

## Visual Identity & Features

- **Neural Spacecraft Design System**: Near-black obsidian canvas (`#050806`), luminous neon green accents (`#B7FF45` / `#8CFF72`), HUD telemetry framing, and self-hosted `Space Grotesk`, `Inter`, and `JetBrains Mono` typography (`next/font/google`).
- **Preloader & Scroll Management**: Short, GPU-friendly `MM` monogram constellation preloader with `prefers-reduced-motion` support and deterministic scroll-lock cleanup.
- **Hero & Lazy-Loaded 3D Spline Core**: Interactive Spline scene deferred until after the preloader completes, gated by WebGL capability and mobile/reduced-motion heuristics with an accessible fallback.
- **3D Physics Identity Lanyard**: Interactive `@react-three/fiber` + `@react-three/rapier` physics badge deferred until `#about` enters the viewport, using procedural studio lighting (`Lightformer`) and a 2D Cyber Pass fallback when WebGL is unavailable.
- **Resilient GitHub Project Sync**: Static-first homepage rendering with curated fallback project data (`data/portfolio.ts`) and background synchronization via `/api/github-projects` featuring request timeouts, rate-limit handling, caching, and deduplication.
- **Interactive Tech Stack Matrix**: Category-filtered skill grid with decoupled icon mapping (`data/skillIcons.ts`) and accessible tab semantics.
- **Achievements & Certifications**: Verified credentials with keyboard-accessible full-screen certificate lightbox (`Esc` / focus restoration) and Next.js optimized images.
- **MAVIX AI Assistant**: Floating companion powered by server-side Google Gemini intent classification (`/api/vee`) with deterministic fallback (`lib/veeBrain.ts`) grounded exclusively in portfolio data.
- **Contact Terminal**: Accessible client- and server-validated contact form routed through `/api/contact` with honeypot spam filtering, origin validation, rate limiting, and `mailto:` fallback.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript 5 |
| Styling & Motion | Tailwind CSS v4, Framer Motion |
| 3D & Physics | `@splinetool/react-spline`, Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/rapier`, `meshline` |
| Icons & Typography | `react-icons`, `next/font/google` (`Inter`, `Space Grotesk`, `JetBrains Mono`) |
| Testing & Quality | Vitest, React Testing Library, jsdom, ESLint 9, GitHub Actions |

---

## Architecture Overview

```text
Portfolio/
├── app/
│   ├── api/
│   │   ├── contact/          # Rate-limited & origin-checked Web3Forms relay + dev preview
│   │   ├── github-projects/  # Cached GitHub REST API sync with fallback payload
│   │   └── vee/              # Server-side Gemini intent classifier + scripted fallback
│   ├── globals.css           # Design tokens, HUD utilities, MAVIX & reduced-motion styles
│   ├── layout.tsx            # Root layout, next/font self-hosting, skip-to-content link
│   └── page.tsx              # Static-capable entry page composing portfolio sections
├── components/               # Section & interactive UI components (Nav, Hero, About, Projects, etc.)
├── data/
│   ├── portfolio.ts          # Serializable personal, project, skill, education & achievement data
│   └── skillIcons.ts         # Client-only react-icons mapping for Toolkit
├── lib/
│   ├── emailTemplates.ts     # Branded HTML/text email templates (dev preview)
│   ├── github.ts             # GitHub API client, validation, categorization, cache & deduplication
│   ├── sections.ts           # Shared section navigation configuration
│   ├── security.ts           # Origin checks, rate limiter, input sanitization
│   ├── veeBrain.ts           # Deterministic portfolio Q&A engine
│   └── webgl.ts              # WebGL capability, reduced-motion, and preloader event helpers
├── tests/                    # Vitest unit, API route, and React Testing Library component tests
├── reports/                  # Audit, security, and performance measurement reports
└── public/                   # Static assets, certificates, logos, and CV PDF
```

---

## Getting Started

### Prerequisites

- **Node.js** `20+` (tested on Node `24.19.0`)
- **npm** `10+`

### Installation

```bash
git clone https://github.com/maleesha-maddegoda/Portfolio.git
cd Portfolio
npm install
```

### Environment Variables

Copy `.env.example` to `.env.local` for local development. **Never commit `.env` or `.env.local`.**

```bash
cp .env.example .env.local
```

| Variable | Required | Purpose |
|---|---|---|
| `WEB3FORMS_ACCESS_KEY` | Optional | Server-side Web3Forms key used by `POST /api/contact` |
| `GEMINI_API_KEY` | Optional | Server-side Google Gemini API key for MAVIX natural-language intent classification |
| `GEMINI_MODEL` | Optional | Gemini model ID (defaults to `gemini-flash-latest`) |
| `GITHUB_TOKEN` | Optional | Read-only GitHub Personal Access Token to raise API rate limits from 60 to 5,000 req/hr |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Optional | Public WhatsApp contact number |

> Without optional keys configured, the portfolio still runs completely: GitHub sync falls back to curated local projects, MAVIX uses its deterministic portfolio Q&A engine, and the contact form displays an accessible `mailto:` fallback.

---

## Local Development, Testing & Build Commands

```bash
# Start development server
npm run dev

# Run ESLint
npm run lint

# Run TypeScript type checking
npm run typecheck

# Run automated tests (Vitest + React Testing Library)
npm run test

# Create production build
npm run build

# Start production server locally
npm run start
```

---

## Security Considerations

- **HTTP Security Headers** (`next.config.ts`): Configures `Content-Security-Policy` (including explicit `media-src`, scoped `connect-src`/`img-src`, `object-src 'none'`, `frame-ancestors 'none'`), `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `poweredByHeader: false`.
- **Server-Only Secrets**: `WEB3FORMS_ACCESS_KEY`, `GEMINI_API_KEY`, and `GITHUB_TOKEN` are never exposed in `NEXT_PUBLIC_*` variables or client bundles.
- **API Hardening**: Every API route enforces UTF-8 payload limits, input sanitization, origin verification (`validateOrigin`), IP rate limiting (`checkRateLimit`), and sanitized error responses.

---

## Deployment (Future Reference)

This project is designed for deployment on **Vercel**:

1. Connect the GitHub repository in Vercel.
2. Configure the server-side environment variables (`WEB3FORMS_ACCESS_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `GITHUB_TOKEN`) in **Project Settings -> Environment Variables**.
3. Run the quality pipeline (`npm run lint && npm run typecheck && npm run test && npm run build`) before deploying.
