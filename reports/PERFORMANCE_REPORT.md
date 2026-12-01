# Performance Measurement Report — Maleesha Maddegoda Portfolio

**Date:** 2026-12-01  
**Environment:** Next.js 16.4.6 (`next build --webpack` + `next start` on localhost), Lighthouse 13.6.0 with headless Microsoft Edge.

---

## 1. Before vs. After Lighthouse Measurements

### Mobile (Lighthouse Default Preset)

| Metric / Category | Baseline (Before) | Optimized (After) | Delta | Target |
|---|---|---|---|---|
| **Performance** | **22** | **99** | **+77** | 90+ (Met) |
| **Accessibility** | **99** | **100** | **+1** | 95+ (Met) |
| **Best Practices** | **92** | **100** | **+8** | 95+ (Met) |
| **SEO** | **100** | **100** | **0** | 95+ (Met) |
| **First Contentful Paint (FCP)** | 1.8 s | **1.0 s** | -0.8 s | — |
| **Largest Contentful Paint (LCP)** | 18.3 s | **1.0 s** | -17.3 s | — |
| **Total Blocking Time (TBT)** | 3,030 ms | **80 ms** | -2,950 ms | — |
| **Cumulative Layout Shift (CLS)** | 0.248 | **0.022** | -0.226 | — |
| **Speed Index** | 13.5 s | **3.0 s** | -10.5 s | — |
| **Total Byte Weight (Initial Load)** | 6,803 KiB | **433 KiB** | -93.6% | — |
| **Console / CSP Errors** | 1 (`media-src` violation) | **0** | Cleared | 0 |

### Desktop (`--preset=desktop`)

*Note: No baseline desktop Lighthouse run was captured prior to edits; the post-optimization desktop run actively initializes the full 3D Spline robot scene after the preloader.*

| Metric / Category | Optimized (After) | Notes |
|---|---|---|
| **Performance** | **83** | 390 ms TBT originates from Spline WebGL runtime initialization after preloader completion |
| **Accessibility** | **100** | Target 95+ met |
| **Best Practices** | **100** | Target 95+ met (0 console/CSP errors) |
| **SEO** | **100** | Target 95+ met |
| **FCP** | **0.3 s** | — |
| **LCP** | **0.3 s** | — |
| **TBT** | **390 ms** | Driven by Spline WebGL runtime boot |
| **CLS** | **0.01** | — |
| **Speed Index** | **0.7 s** | — |
| **Total Byte Weight** | **3,891 KiB** | Includes Spline scene + runtime assets loaded post-preloader |

*INP is a field/real-user interaction metric (not directly emitted by automated synthetic Lighthouse page-load runs); TBT (80 ms mobile, 390 ms desktop) serves as the lab responsiveness proxy.*

---

## 2. Server Rendering & Network Improvements

| Aspect | Baseline (Before) | Optimized (After) |
|---|---|---|
| `/` Rendering Strategy | `ƒ /` (`force-dynamic` + blocking `fetchGitHubProjects()`) | `○ /` (Statically prerendered, `x-nextjs-cache: HIT`) |
| Root `Cache-Control` | `private, no-cache, no-store, max-age=0, must-revalidate` | `s-maxage=31536000` |
| Render-Blocking External CSS | `devicon.min.css` (unused, ~1,129 ms) + Google Fonts `@import` (~883 ms) | **Eliminated** (self-hosted `next/font/google` with `display: "optional"`) |
| 3D Lanyard HDRI Network Call | External HDRI fetch (`<Environment preset="city" />`) | **Eliminated** (procedural `<Lightformer>` environment) |
| Initial HTML Payload | 144,217 bytes | 143,737 bytes |

---

## 3. Responsive & Scroll-Unlock Verification (Headless Edge CDP)

Verified across all 9 target viewport widths (`320px`, `375px`, `390px`, `430px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px`):
- **Preloader completion:** `window.__PORTFOLIO_PRELOADER_DONE__ === true`
- **Scroll restoration:** `document.body.style.overflow === ""` and `document.documentElement.style.overflow === ""`
- **Horizontal overflow:** `document.documentElement.scrollWidth <= window.innerWidth` at every tested viewport width (0 overflow).

---

## 4. Key Optimization Drivers

1. **Static-First Homepage + Background GitHub Sync**: Removed `force-dynamic` and blocking GitHub API await from `app/page.tsx`; rendered curated `minorProjects` immediately and synced live repos asynchronously via `/api/github-projects`.
2. **Preloader-Gated & Device-Aware 3D Loading**: Split `SplineScene.tsx` from `SplineRobot.tsx`, gated initialization until after `PRELOADER_DONE_EVENT`, and avoided auto-downloading the multi-megabyte Spline runtime on constrained mobile/reduced-motion/non-WebGL environments (while preserving an on-demand `"ACTIVATE 3D SCENE"` button).
3. **Intersection-Deferred 3D Physics Lanyard**: Deferred `Lanyard` mounting until `#about` approaches the viewport (`rootMargin: 320px`) and replaced external HDRI fetching with procedural `<Lightformer>`s.
4. **Zero Render-Blocking Stylesheets & Zero Font-Swap CLS**: Removed unused `devicon.min.css`, self-hosted fonts via `next/font/google` (`display: "optional"`), anchored Hero ambient glow consistently, and fixed typewriter container height.
5. **Idle/Offscreen Loop Pruning**: Paused `NetworkBackground` RAF and `AlienPursuit` CSS animations when off-screen or hidden, and eliminated `VeeBot`'s 1.5s `getComputedStyle` polling loop.
