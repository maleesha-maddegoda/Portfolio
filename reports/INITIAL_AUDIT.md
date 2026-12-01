# Initial Technical Audit Report — Maleesha Maddegoda Portfolio

**Date:** 2026-12-01  
**Project:** `Portfolio` (Next.js 16.4.6, React 19.2.8, TypeScript 5, Tailwind CSS v4)  
**Baseline Build Status:** `npm run build` passes (0 errors), `npm run lint` passes (0 errors, 6 `@next/next/no-img-element` warnings), `npx tsc --noEmit` passes.  
**Baseline Production Route Output:** `/` is forced dynamic (`ƒ /`, `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate`), total `.next/static/chunks/*.js` size = **8,652,028 bytes** across 98 chunks (largest chunk `f1693819.57b7d07df1d2af47.js` = 2,236,356 bytes), initial HTML size = **144,217 bytes**.

---

## Executive Summary

The portfolio has a cohesive visual identity (black/near-black `#050806` background, luminous green `#B7FF45` accent, Space Grotesk / Inter / JetBrains Mono typography, spacecraft HUD aesthetics, 3D Spline robot, 3D physics Lanyard, MAVIX companion, and AlienPursuit footer). However, the initial codebase exhibits several high-impact performance bottlenecks, client-bundle bloat, scroll/preloader interference, security gaps (hardcoded Web3Forms key, overly permissive CSP), unused dependencies, and accessibility shortcomings.

---

## Findings by Category & Severity

### Critical / High Severity

1. **Forced Dynamic SSR Blocking on External GitHub API**
   - **Files:** `app/page.tsx` (`export const dynamic = "force-dynamic"`, `await fetchGitHubProjects()`), `lib/github.ts`
   - **Explanation:** Every request to `/` executes `fetchGitHubProjects()` on the server before sending HTML, disabling static/ISR caching (`Cache-Control: private, no-cache, no-store`) and coupling TTFB to GitHub REST API latency. `fetchGitHubProjects()` also lacks a request timeout (`AbortSignal.timeout`), rate-limit header inspection, and strict response schema validation.
   - **Recommended Fix:** Remove `force-dynamic` from `app/page.tsx` so `/` renders statically with `minorProjects` fallback data. Refresh live GitHub repositories in the background on the client via `/api/github-projects` with timeout, response validation, rate-limit handling, and deduplication.

2. **Eager Loading & Preloader-Concurrent Initialization of 3D Scenes (Spline + Three.js/Rapier)**
   - **Files:** `components/Hero.tsx`, `components/SplineRobot.tsx`, `components/About.tsx`, `components/Lanyard.tsx`
   - **Explanation:**
     - `SplineRobot` is statically imported by `Hero`, pulling `@splinetool/react-spline` and `@splinetool/runtime` (driving the 2.24 MB chunk) into the initial page load and initializing WebGL underneath the full-screen `Preloader`.
     - `SplineRobot` lacks WebGL support detection, mobile/low-power gating, `prefers-reduced-motion` handling, runtime disposal on unmount, and runs two `MutationObserver`s (`domObserver` scanning `querySelectorAll("*")` on every DOM mutation) plus 4 timers.
     - `Lanyard` is `next/dynamic`-imported in `About.tsx` but mounts immediately even though `#about` is below the fold and behind the preloader. It also uses `<Environment preset="city" />`, which makes external CDN requests for HDRI assets, and lacks WebGL fallback and GPU resource disposal.
   - **Recommended Fix:** Gate `SplineRobot` until the preloader completes, lazy-load via `next/dynamic({ ssr: false })`, detect WebGL + reduced motion + constrained mobile viewports, dispose runtime on unmount, and remove the `querySelectorAll("*")` mutation loop. Defer `Lanyard` mounting with `IntersectionObserver`, replace `<Environment preset="city" />` with zero-network procedural `<Lightformer>`s, add WebGL fallback card, and dispose Three.js textures.

3. **Hardcoded Web3Forms Access Key & Client-Side Direct Submission**
   - **Files:** `components/Contact.tsx` (lines 47–49), `app/api/contact/route.ts` (lines 88–90)
   - **Explanation:** A literal UUID (`203197a5-d7d4-424c-b13e-3d145e0d66b7`) is hardcoded as a fallback in both client and server code. Moreover, `Contact.tsx` bypasses `/api/contact` (and its server-side rate limiting, origin validation, honeypot, and input sanitization) by posting directly to `https://api.web3forms.com/submit` and using `window.alert()` for errors.
   - **Recommended Fix:** Remove the hardcoded key fallback from source code. Submit through `/api/contact` (using `process.env.WEB3FORMS_ACCESS_KEY`), return clear inline validation/error states (accessible `role="alert"`/`role="status"`), add a honeypot field, and offer a `mailto:` fallback when Web3Forms is unconfigured or unavailable.

4. **Preloader Duration & Aggressive Scroll/Hash Overrides**
   - **Files:** `components/Preloader.tsx`, `components/ScrollRestoration.tsx`, `app/layout.tsx` (inline `<script>`)
   - **Explanation:**
     - `Preloader.tsx` blocks interaction for `LOAD (3600ms) + SETTLE (400ms) + exit (600ms)` (~4.6s) on every page load/refresh.
     - An inline `<script>` in `app/layout.tsx` AND `ScrollRestoration.tsx` strip `window.location.hash` and force `window.scrollTo(0, 0)`, breaking deep-link hash navigation (e.g. `/#projects`), internal navigation, and browser back/forward scroll restoration.
     - `Preloader.tsx` mutates `document.body.style.overflow` and `document.documentElement.style.overflow` without saving/restoring original inline styles, and repeats `window.scrollTo(0, 0)` on completion.
   - **Recommended Fix:** Shorten the preloader to a crisp ~1.4s animation (and instant/short completion on reduced-motion or repeat same-session loads), capture and restore original `overflow` styles cleanly, remove the destructive hash-stripping inline script from `app/layout.tsx`, and preserve deep-link/history navigation while keeping scroll unlocking guaranteed via failsafe timers and cleanup.

---

### Medium Severity

5. **Render-Blocking External Fonts & Unused Stylesheet**
   - **Files:** `app/layout.tsx` (lines 29–32), `app/globals.css` (line 1), `tailwind.config.ts`
   - **Explanation:** `app/layout.tsx` loads `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/devicon.min.css` in `<head>`, which is never used anywhere in the project. `app/globals.css` uses `@import url('https://fonts.googleapis.com/...')`, causing render-blocking external CSS requests and potential FOIT/CLS. Additionally, `font-heading` is used in components without being defined in `tailwind.config.ts` (`display` was defined instead of `heading`).
   - **Recommended Fix:** Remove the unused devicon stylesheet, migrate `Inter`, `Space_Grotesk`, and `JetBrains_Mono` to `next/font/google` in `app/layout.tsx` with CSS variables, and define `heading` in `tailwind.config.ts`.

6. **Overly Broad Content Security Policy (`next.config.ts`) & `npm audit` Critical Finding**
   - **Files:** `next.config.ts`, `package-lock.json`
   - **Explanation:** CSP currently permits `'unsafe-inline'`, `'unsafe-eval'`, wildcard `https:` in `img-src` and `connect-src`, and unused CDNs (`unpkg.com`, `cdn.jsdelivr.net`). `npm audit` reports 1 critical vulnerability in `cross-spawn` (7.0.0–7.0.6, transitive under `@react-three/drei` -> `cross-env` and `eslint`).
   - **Recommended Fix:** Remove unused CDN origins (`cdn.jsdelivr.net`, `unpkg.com`, `fonts.googleapis.com`, `fonts.gstatic.com` once self-hosted via `next/font`), restrict `connect-src` and `img-src` to required origins (e.g., `prod.spline.design`, `api.github.com`, Vercel analytics), use `'wasm-unsafe-eval'` if compatible, and document `cross-spawn` transitive status (safe from browser exposure; only dev/build tooling).

7. **VeeBot Continuous Polling, Layout Thrashing & Theme Mismatch**
   - **Files:** `components/VeeBot.tsx`, `lib/veeBrain.ts`, `app/api/vee/route.ts`
   - **Explanation:**
     - `VeeBot.tsx` runs `setInterval(update, 1500)` forever, calling `document.elementsFromPoint()` and `getComputedStyle()` on every poll and scroll event, even though `app/globals.css` has no `[data-theme]` rules for `"blue" | "ink" | "ice"` anymore (only the alien green `.vee` variables exist).
     - `VeeMark` SVG still uses legacy blue gradients (`#2f6bff`, `#5ce6ff`), `INTRO_DELAY` is hardcoded to `13000` referencing an old 10s loader, and `flashHappy`/`wake` `setTimeout`s lack unmount cleanup.
     - `lib/veeBrain.ts` line 275 comment references another portfolio name and `projects` fallback text says "currently being synchronized" even when `minorProjects` exist.
   - **Recommended Fix:** Remove the unused `backgroundAt` / `getComputedStyle` polling loop (keeping lightweight `IntersectionObserver` / throttled scroll section tracking and footer overlap detection), align `VeeMark` to the `#B7FF45` green theme, clean up all timeouts on unmount, sync `INTRO_DELAY` with the faster preloader, and dynamically load the heavy chat log/panel or optimize `VeeBot`.

8. **Unused Dependencies & Dead/Mismatched Files**
   - **Files:** `package.json`, `lib/utils.ts`, `lib/emailTemplates.ts`, `app/api/contact/preview/route.ts`, `data/portfolio.ts`
   - **Explanation:**
     - `package.json` includes unused packages: `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `class-variance-authority`, `lucide-react`, `next-themes`, `resend`, and `clsx`/`tailwind-merge` (only used in unused `lib/utils.ts`).
     - `data/portfolio.ts` imports 35+ icons from `react-icons` at top level, causing server routes and unrelated client components importing `personalInfo` or `minorProjects` to reference `react-icons`.
     - `lib/emailTemplates.ts` uses a legacy blue palette (`#1f56f0`) and `maleesha.dev` URL instead of the portfolio's black/green identity and `maleesha-maddegoda.vercel.app`.
   - **Recommended Fix:** Remove genuinely unused dependencies from `package.json`, separate `skills` icon bindings from pure portfolio data (`data/portfolio.ts` -> `data/skillIcons.ts` used only by `Toolkit.tsx`), and align `lib/emailTemplates.ts` with the current brand & URL.

9. **Unoptimized `<img>` Elements & Continuous Invisible Animations**
   - **Files:** `components/Achievements.tsx`, `components/Certifications.tsx`, `components/Experience.tsx`, `components/Projects.tsx`, `components/Toolkit.tsx`, `components/NetworkBackground.tsx`, `components/AlienPursuit.tsx`, `app/globals.css`
   - **Explanation:**
     - 6 `<img>` tags trigger `@next/next/no-img-element` ESLint warnings and bypass `next/image` sizing, lazy loading, and AVIF/WebP optimization.
     - `NetworkBackground` runs an infinite `requestAnimationFrame` loop even when scrolled off-screen; `AlienPursuit` animates off-screen when user is at top of page; `.marquee-track` and `.seal-spin` do not pause under `prefers-reduced-motion`.
   - **Recommended Fix:** Replace `<img>` elements with `next/image` (`<Image />`) with explicit dimensions/fill and `sizes`, pause `NetworkBackground` and `AlienPursuit` when off-screen via `IntersectionObserver` and `visibilitychange`, and enforce `prefers-reduced-motion` across all CSS and Framer Motion animations.

10. **Accessibility Gaps**
    - **Files:** `components/Achievements.tsx`, `components/Nav.tsx`, `components/Contact.tsx`, `components/Toolkit.tsx`, `components/Projects.tsx`, `app/globals.css`, `app/layout.tsx`
    - **Explanation:**
      - Missing skip-to-content link.
      - `Achievements.tsx` uses a clickable `<div onClick>` instead of a `<button>` for certificate expansion and does not restore focus when the modal closes.
      - `Nav.tsx` lacks `aria-label="Primary navigation"`, `aria-expanded`, `aria-controls`, and `Escape` close handling on mobile menu.
      - `Contact.tsx` uses native `alert()` instead of accessible inline `role="alert"`/`role="status"` feedback.
      - Muted text color `#778379` on `#0C130F` is near the 4.5:1 threshold (~4.75:1); raising slightly to `#8D9A8F` improves readability (~6.2:1) while preserving the muted green-grey aesthetic.

11. **Zero Automated Tests & No CI Quality Workflow**
    - **Files:** Missing test suite, missing `typecheck` / `test` scripts, missing `.github/workflows/quality.yml`
    - **Explanation:** No unit/component tests or automated quality gate exist.
    - **Recommended Fix:** Add Vitest + React Testing Library (`jsdom`) covering all 10 required scenarios, add `typecheck` and `test` scripts to `package.json`, and create `.github/workflows/quality.yml`.

---

## Summary Table

| # | Issue | Severity | Primary Files |
|---|---|---|---|
| 1 | Forced dynamic SSR + blocking GitHub fetch | High | `app/page.tsx`, `lib/github.ts` |
| 2 | Eager 3D initialization + heavy DOM observers + external HDRI fetch | High | `components/SplineRobot.tsx`, `components/Lanyard.tsx`, `components/Hero.tsx`, `components/About.tsx` |
| 3 | Hardcoded Web3Forms key + client bypass + `alert()` UX | High | `components/Contact.tsx`, `app/api/contact/route.ts` |
| 4 | ~4.6s preloader + hash-stripping scroll overrides | High | `components/Preloader.tsx`, `components/ScrollRestoration.tsx`, `app/layout.tsx` |
| 5 | Unused `devicon.min.css` + render-blocking Google Fonts CSS `@import` | Medium | `app/layout.tsx`, `app/globals.css`, `tailwind.config.ts` |
| 6 | Broad CSP + `cross-spawn` transitive audit alert | Medium | `next.config.ts`, `package-lock.json` |
| 7 | `VeeBot` 1.5s `getComputedStyle` polling + legacy blue mark | Medium | `components/VeeBot.tsx`, `lib/veeBrain.ts` |
| 8 | Unused npm deps + `react-icons` bundled via `data/portfolio.ts` | Medium | `package.json`, `data/portfolio.ts`, `lib/utils.ts` |
| 9 | Unoptimized `<img>` tags + offscreen RAF/CSS animations | Medium | `components/*.tsx`, `app/globals.css` |
| 10 | Missing skip link, `div` button, modal focus, mobile nav ARIA | Medium | `components/Achievements.tsx`, `Nav.tsx`, `Contact.tsx` |
| 11 | No automated tests or CI workflow | Medium | `package.json`, `.github/workflows/quality.yml` |
