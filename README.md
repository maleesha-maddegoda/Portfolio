<div align="center">

<!-- MM Monogram Header -->
<img src="./app/icon.svg" alt="Maleesha Maddegoda MM Logo" width="68" height="68" />

# Maleesha Maddegoda — AI & ML Engineering Portfolio

**AI & Machine Learning Engineer · Full-Stack Developer**  
*B.Sc. (Hons) in Information Technology (Artificial Intelligence) — SLIIT*

[![Live Portfolio](https://img.shields.io/badge/Live_Portfolio-maleesha--maddegoda.vercel.app-080B09?style=for-the-badge&logo=vercel&logoColor=A3E887)](https://maleesha-maddegoda.vercel.app)
[![Quality Assurance](https://img.shields.io/badge/CI%2FCD-GitHub_Actions-080B09?style=for-the-badge&logo=githubactions&logoColor=A3E887)](https://github.com/maleesha-maddegoda/Portfolio/actions/workflows/quality.yml)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Maleesha_Maddegoda-080B09?style=for-the-badge&logo=linkedin&logoColor=A3E887)](https://www.linkedin.com/in/maleesha-maddegoda/)
[![Email](https://img.shields.io/badge/Email-maleeshamaddegoda%40gmail.com-080B09?style=for-the-badge&logo=gmail&logoColor=A3E887)](mailto:maleeshamaddegoda@gmail.com)

<br />

![Next.js 16](https://img.shields.io/badge/Next.js-16-080B09?logo=nextdotjs&logoColor=A3E887)
![React 19](https://img.shields.io/badge/React-19-080B09?logo=react&logoColor=A3E887)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-080B09?logo=typescript&logoColor=A3E887)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-080B09?logo=tailwindcss&logoColor=A3E887)
![Three.js & Spline](https://img.shields.io/badge/3D-Spline_%2B_R3F-080B09?logo=threedotjs&logoColor=A3E887)
![Vitest](https://img.shields.io/badge/Tested_with-Vitest-080B09?logo=vitest&logoColor=A3E887)

</div>

---

## Overview

A production-grade personal portfolio engineered to showcase **Artificial Intelligence**, **Machine Learning**, **Computer Vision**, **Geospatial Climate Analytics**, and **Full-Stack Web Engineering** work. Built on Next.js 16 App Router with a custom dual-theme system, real-time GitHub repository synchronization, interactive 3D WebGL scenes, and an embedded AI portfolio assistant (**MAVIX**).

> **Live Site:** [maleesha-maddegoda.vercel.app](https://maleesha-maddegoda.vercel.app)

---

## Core Engineering Highlights

### Dual-Theme System (Dark & Light)
- **Futuristic AI Dark Theme (`#080B09` / `#A3E887`):** Deep obsidian surfaces, subtle emerald borders (`#263428`), restrained HUD telemetry accents, and high-readability off-white typography (`#F4F7F2`).
- **Minimalist Engineering Light Theme (`#F5F7F2` / `#397A32`):** Clean off-white workspace, crisp pure white surfaces (`#FFFFFF`), forest-green interactive controls, and WCAG-verified contrast across text and CTAs.
- **Zero-Flash Hydration:** Pre-interactive boot script (`portfolio-theme-init`), `useSyncExternalStore` state sync, `prefers-color-scheme` system detection, and safe `localStorage` persistence.

### Interactive 3D & Physics Experiences
- **Hero 3D Neural Robot (`SplineScene`):** Powered directly by `@splinetool/runtime` forced to the classic `webgl` backend for cross-browser stability, lazily mounted after preloader completion and gated by hardware/reduced-motion heuristics.
- **3D Physics Identity Lanyard (`Lanyard`):** Interactive `@react-three/fiber` + `@react-three/rapier` rigid-body ID pass with procedural lighting (`Lightformer`), theme-synchronized textures, and a 2D Cyber Pass fallback.
- **Responsive Canvas Backdrop (`NetworkBackground` & `Preloader`):** Interactive node-graph particle mesh and `MM` monogram constellation preloader with `prefers-reduced-motion` support and deterministic scroll restoration.

### Unified GitHub-Synced Project Showcase
- **Single Editorial Showcase Section:** Alternates showcase banners (`01`, `02`, `03`, …) with elevated overlapping summary cards, live category tabs (`All`, `AI / ML`, `Web Development`, `Mobile App`, `Fullstack`, `Design`), and synchronized repository metadata.
- **Live GitHub Integration (`/api/github-projects`):** Automatically fetches public repositories from GitHub (`lib/github.ts`), enriches curated projects with bespoke UI showcase posters, renders dynamic HUD cards for any newly pushed repository, and falls back seamlessly when rate-limited or offline.

### MAVIX AI Companion & Hardened Contact Terminal
- **MAVIX Assistant (`/api/vee`):** Floating animated companion backed by server-side Google Gemini intent routing with a deterministic offline Q&A engine (`lib/veeBrain.ts`) strictly grounded in portfolio data.
- **Contact Terminal (`/api/contact`):** Accessible client/server-validated inquiry pipeline via Web3Forms with origin validation, IP rate limiting, honeypot spam protection, and instant `mailto:` / clipboard fallback.
- **Fixed Edge Navigation Rails (`SideRails`):** Desktop viewport side rails surfacing direct GitHub, LinkedIn, Resume (`CV`), and rotated `maleeshamaddegoda@gmail.com` links without colliding with section content or MAVIX.

---

## Selected Projects Showcased

| # | Project | Focus Area | Core Stack | Repository |
|---|---|---|---|---|
| `01` | **AgriNova AI** | Crop-leaf disease detection (`EfficientNet-B0`) & HSV severity scoring | PyTorch, FastAPI, React, OpenCV, Gemini, Supabase | [agrinova-ai](https://github.com/maleesha-maddegoda/agrinova-ai) |
| `02` | **Earth Scope** | NASA POWER / MERRA-2 geospatial & Mann–Kendall climate analytics | Python, FastAPI, React, PostgreSQL, Redis, Docker | [Earth-Scope](https://github.com/maleesha-maddegoda/Earth-Scope) |
| `03` | **Serenity AI Companion** | Trilingual (`EN` / `SI` / `TA`) voice & emotion wellness assistant | React, Node.js, Express, Google Gemini, Web Audio API | [serenity-ai-companion](https://github.com/maleesha-maddegoda/serenity-ai-companion) |
| `04` | **Legal Mind AI** | Contract clause-risk scoring, summaries & Google Calendar deadline sync | React, FastAPI, Google Gemini, MySQL, Calendar API | [legal-mind-ai](https://github.com/maleesha-maddegoda/legal-mind-ai) |
| `05` | **Intermission Cinema App** | Cross-platform ticket booking, seat selection & showtime console | React Native, Expo, Node.js, Express, MongoDB, JWT | [intermission-cinema-app](https://github.com/maleesha-maddegoda/intermission-cinema-app) |

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Core Framework** | Next.js 16 (App Router), React 19, TypeScript 5 |
| **Styling & Motion** | Tailwind CSS v4, CSS Custom Properties (`[data-theme]`), Framer Motion |
| **3D & Physics** | `@splinetool/runtime` (WebGL), Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/rapier`, `meshline` |
| **Typography & Icons** | `next/font/google` (`Space Grotesk`, `Inter`, `JetBrains Mono`), `react-icons`, Custom SVG `MM` Icon Suite |
| **Quality & Testing** | Vitest, React Testing Library, `jsdom`, ESLint 9, GitHub Actions CI |

---

## Project Architecture

```text
Portfolio/
├── .github/workflows/quality.yml   # Automated CI: lint, typecheck, test & production build
├── app/
│   ├── api/
│   │   ├── contact/                # Web3Forms relay + dev email template preview route
│   │   ├── github-projects/        # Cached GitHub API sync with curated fallback
│   │   └── vee/                    # Server-side Gemini AI router for MAVIX assistant
│   ├── apple-icon.png              # 180x180 Apple touch monogram icon
│   ├── favicon.ico                 # Multi-size (16x16 + 32x32) MM browser favicon
│   ├── icon.svg                    # Vector MM browser tab logo
│   ├── globals.css                 # Dark & Light semantic tokens, HUD utilities & motion rules
│   ├── layout.tsx                  # Root layout, self-hosted fonts & beforeInteractive theme init
│   └── page.tsx                    # Static-first entry page composing all sections & side rails
├── components/                     # UI sections, ThemeProvider, SideRails, 3D Lanyard/Spline & MAVIX
├── data/
│   ├── portfolio.ts                # Central profile, project, skill, education & credential data
│   └── skillIcons.ts               # Client-side icon mapping for interactive Tech Stack
├── lib/
│   ├── emailTemplates.ts           # Branded transactional HTML/text email templates
│   ├── github.ts                   # GitHub REST client, smart categorization, cache & deduplication
│   ├── sections.ts                 # Shared section navigation anchors & feature flags
│   ├── security.ts                 # Origin verification, IP rate limiter & input sanitization
│   ├── veeBrain.ts                 # Deterministic portfolio Q&A fallback engine
│   └── webgl.ts                    # WebGL capability, reduced-motion & preloader coordination
├── public/                         # Project showcases, certificates, achievement scans & Resume PDF
└── tests/                          # Unit, API route, dual-theme & component integration tests
```

---

## Getting Started

### Prerequisites
- **Node.js** `20+` *(CI verified on Node `22`)*
- **npm** `10+`

### Installation & Setup

```bash
git clone https://github.com/maleesha-maddegoda/Portfolio.git
cd Portfolio
npm install
cp .env.example .env.local
```

### Environment Variables

All external keys are **optional** — without them, GitHub sync serves curated local repositories, MAVIX runs on its deterministic portfolio Q&A engine, and the contact form falls back seamlessly to `mailto:`.

| Variable | Scope | Purpose |
|---|---|---|
| `WEB3FORMS_ACCESS_KEY` | Server | Web3Forms key used by `POST /api/contact` |
| `GEMINI_API_KEY` | Server | Google Gemini API key powering MAVIX intent classification |
| `GEMINI_MODEL` | Server | Gemini model identifier *(defaults to `gemini-flash-latest`)* |
| `GITHUB_TOKEN` | Server | Read-only GitHub PAT raising rate limits from `60` to `5,000 req/hr` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Client | Optional public WhatsApp contact number |

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start local Next.js development server (`--webpack`) |
| `npm run lint` | Run ESLint across the repository |
| `npm run typecheck` | Run strict TypeScript type checking (`tsc --noEmit`) |
| `npm run test` | Execute Vitest + React Testing Library test suite |
| `npm run build` | Build production bundle (`next build --webpack`) |
| `npm run start` | Serve the local production build |

---

## Security Architecture

- **Strict HTTP Headers ([`next.config.ts`](./next.config.ts)):** Enforces scoped `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `poweredByHeader: false`.
- **Zero Client Secret Exposure:** Server credentials (`WEB3FORMS_ACCESS_KEY`, `GEMINI_API_KEY`, `GITHUB_TOKEN`) remain strictly server-side.
- **API Hardening ([`lib/security.ts`](./lib/security.ts)):** Enforces origin checks, IP-based sliding-window rate limits, payload size/type validation, and sanitized error responses.

---

<div align="center">

Built and maintained by **[Maleesha Maddegoda](https://github.com/maleesha-maddegoda)** · © 2026

</div>
