"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { personalInfo } from "@/data/portfolio";

// ─── Timing ────────────────────────────────────────────────
// Optimized duration (~3.8s total): preserves all 4 status phases, constellation convergence,
// and typewriter phrases while keeping the experience snappy and respectful of visitor time.
const LOAD = 3600;   // ms: wander → constellation forms → counter reaches 100%
const SETTLE = 400;  // ms: hold on the finished constellation before the exit
const EASE_OUT = [0.16, 1, 0.3, 1] as const;

// Status line under the bar, keyed to progress
const STATUS: [number, string][] = [
  [0.3, "INITIALIZING NEURAL CORE"],
  [0.6, "SYNCING SPACECRAFT TELEMETRY"],
  [0.9, "CALIBRATING INTERFACE MODULES"],
  [1.01, "SYSTEM READY // WELCOME"],
];
const SEGMENTS = 5;

interface Node {
  x: number;  // current
  y: number;
  wx: number; // wander position
  wy: number;
  vx: number; // wander velocity (px per ms)
  vy: number;
  tx: number; // target on the VR letterforms
  ty: number;
  delay: number; // 0–0.35, staggers the convergence
  phase: number; // idle shimmer offset
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Safely unlock page scrolling across both body and documentElement */
function unlockPageScroll() {
  if (typeof document === "undefined") return;
  try {
    document.body.style.overflow = "";
    document.body.style.removeProperty("overflow");
    document.documentElement.style.overflow = "";
    document.documentElement.style.removeProperty("overflow");
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.width = "";
  } catch {
    // Gracefully handle any security/DOM errors
  }
}

/** Sample points every `step` px along a polyline, with a little perpendicular jitter. */
function samplePath(pts: [number, number][], step: number, jitter: number) {
  const out: [number, number][] = [];
  let carry = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len === 0) continue;
    const nx = -(y1 - y0) / len;
    const ny = (x1 - x0) / len;
    for (let d = carry; d <= len; d += step) {
      const t = d / len;
      const j = (Math.random() * 2 - 1) * jitter;
      out.push([x0 + (x1 - x0) * t + nx * j, y0 + (y1 - y0) * t + ny * j]);
    }
    carry = step - ((len - carry) % step);
  }
  return out;
}

/** Stroke skeleton of the "MM" monogram inside a box (x, y, w, h). */
function monogram(x: number, y: number, w: number, h: number): [number, number][][] {
  const m1: [number, number][] = [
    [x, y + h],
    [x, y],
    [x + w * 0.22, y + h * 0.65],
    [x + w * 0.44, y],
    [x + w * 0.44, y + h],
  ];
  const m2: [number, number][] = [
    [x + w * 0.56, y + h],
    [x + w * 0.56, y],
    [x + w * 0.78, y + h * 0.65],
    [x + w, y],
    [x + w, y + h],
  ];
  return [m1, m2];
}

export default function Preloader() {
  const [done, setDone] = useState(false);
  const [progress, setProgress] = useState(0); // 0–1
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  const phrases = personalInfo.typewriterPhrases;
  const phrase = phrases[Math.min(phrases.length - 1, Math.floor(progress * phrases.length))];
  const status = STATUS.find(([t]) => progress < t)?.[1] ?? STATUS[STATUS.length - 1][1];
  const pct = Math.round(progress * 100);

  // Lock scroll while the intro plays & guarantee view starts at top;
  // Always restore overflow when done or when component unmounts.
  useEffect(() => {
    if (!done) {
      window.scrollTo(0, 0);
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    } else {
      unlockPageScroll();
      window.scrollTo(0, 0);
    }

    return () => {
      unlockPageScroll();
    };
  }, [done]);

  // Window unload / pagehide safety cleanup to prevent locked scroll on navigation
  useEffect(() => {
    const handleUnload = () => {
      unlockPageScroll();
    };
    window.addEventListener("beforeunload", handleUnload);
    window.addEventListener("pagehide", handleUnload);
    return () => {
      unlockPageScroll();
      window.removeEventListener("beforeunload", handleUnload);
      window.removeEventListener("pagehide", handleUnload);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) {
      unlockPageScroll();
      setDone(true);
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const load = reduced ? 800 : LOAD;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0;
    let H = 0;
    let nodes: Node[] = [];
    let step = 26;
    let cx = 0;
    let cy = 0;
    let spreadX = 0;
    let spreadY = 0;

    const build = () => {
      W = canvas.width = Math.floor(window.innerWidth * dpr);
      H = canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      if (W <= 0 || H <= 0) {
        nodes = [];
        return;
      }

      // Monogram box: large, behind the name, a touch above centre
      const bw = Math.min(W * 0.8, H * 1.05, 960 * dpr);
      const bh = Math.min(bw * (W < H ? 1.2 : 0.62), H * 0.6);
      cx = W / 2;
      cy = H * 0.46;
      spreadX = bw * 0.7;
      spreadY = bh * 0.85;
      step = Math.max(16 * dpr, bw / 34);

      const spine = monogram(cx - bw / 2, cy - bh / 2, bw, bh).flatMap((p) =>
        samplePath(p, step, step * 0.32)
      );
      const targets: [number, number][] = [];
      for (const [x, y] of spine) {
        targets.push([x, y]);
        if (Math.random() < 0.5) {
          const a = Math.random() * Math.PI * 2;
          const r = step * (0.45 + Math.random() * 0.4);
          targets.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
        }
      }

      nodes = targets.map(([tx, ty]) => {
        const a = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random());
        const wx = cx + Math.cos(a) * r * spreadX;
        const wy = cy + Math.sin(a) * r * spreadY;
        const sp = (0.02 + Math.random() * 0.05) * dpr;
        const va = Math.random() * Math.PI * 2;
        return {
          x: reduced ? tx : wx,
          y: reduced ? ty : wy,
          wx,
          wy,
          vx: Math.cos(va) * sp,
          vy: Math.sin(va) * sp,
          tx,
          ty,
          delay: Math.random() * 0.35,
          phase: Math.random() * Math.PI * 2,
        };
      });
    };

    build();
    window.addEventListener("resize", build);

    const start = performance.now();
    let prev = start;
    let raf = 0;
    let lastPct = -1;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      unlockPageScroll();
      window.setTimeout(() => {
        setDone(true);
        unlockPageScroll();
      }, SETTLE);
    };

    // Safety net: always unlock and complete even if RAF is suspended or backgrounded
    const fallback = window.setTimeout(() => {
      unlockPageScroll();
      setDone(true);
    }, load + SETTLE + 1200);

    const loop = (now: number) => {
      try {
        const dt = Math.min(48, now - prev);
        prev = now;
        const p = clamp01((now - start) / load);
        const shown = 1 - Math.pow(1 - p, 1.6);
        const pctNow = Math.round(shown * 100);
        if (pctNow !== lastPct) {
          lastPct = pctNow;
          setProgress(shown);
        }

        // Convergence window: 25% → 80% of the load
        const m = reduced ? 1 : clamp01((p - 0.25) / 0.55);
        const linkDist = reduced ? step * 1.75 : step * 1.75 + (1 - easeInOutCubic(m)) * step * 3.4;

        ctx.clearRect(0, 0, W, H);

        for (const n of nodes) {
          if (!reduced) {
            n.wx += n.vx * dt;
            n.wy += n.vy * dt;
            const ex = (n.wx - cx) / spreadX;
            const ey = (n.wy - cy) / spreadY;
            if (ex * ex + ey * ey > 1) {
              n.vx = -n.vx;
              n.vy = -n.vy;
            }
            const local = easeInOutCubic(clamp01((m - n.delay) / (1 - n.delay)));
            const shimmer = local * Math.sin(now / 520 + n.phase) * 0.6 * dpr;
            n.x = n.wx + (n.tx - n.wx) * local + shimmer;
            n.y = n.wy + (n.ty - n.wy) * local + shimmer;
          }
        }

        // Links: fade with distance
        ctx.lineWidth = dpr;
        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i];
          for (let j = i + 1; j < nodes.length; j++) {
            const b = nodes[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            if (Math.abs(dx) > linkDist || Math.abs(dy) > linkDist) continue;
            const d = Math.hypot(dx, dy);
            if (d > linkDist) continue;
            ctx.strokeStyle = `rgba(183,255,69,${0.12 + (1 - d / linkDist) * 0.5})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // Nodes: soft halo + bright core
        for (const n of nodes) {
          ctx.fillStyle = "rgba(183,255,69,0.30)";
          ctx.beginPath();
          ctx.arc(n.x, n.y, 4.5 * dpr, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#B7FF45";
          ctx.beginPath();
          ctx.arc(n.x, n.y, 1.8 * dpr, 0, Math.PI * 2);
          ctx.fill();
        }

        if (p >= 1) {
          finish();
        } else {
          raf = requestAnimationFrame(loop);
        }
      } catch (err) {
        console.error("Preloader loop error:", err);
        finish();
      }
    };

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(fallback);
      window.removeEventListener("resize", build);
      unlockPageScroll();
    };
  }, []);

  const [firstName, ...rest] = personalInfo.name.split(" ");
  const lastName = rest.join(" ");

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className={`fixed inset-0 z-[9999] overflow-hidden bg-[#050806] text-[#F5F8F4] ${
            done ? "pointer-events-none" : ""
          }`}
          style={{
            pointerEvents: done ? "none" : "auto",
          }}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, filter: "blur(8px)" }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          onAnimationComplete={() => {
            unlockPageScroll();
          }}
        >
          {/* Faint blueprint grid, fading out toward the edges */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(rgba(183,255,69,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(183,255,69,0.05) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
              maskImage: "radial-gradient(ellipse at 50% 46%, #000 25%, transparent 72%)",
              WebkitMaskImage: "radial-gradient(ellipse at 50% 46%, #000 25%, transparent 72%)",
            }}
          />
          {/* Neon green core glow */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: "radial-gradient(ellipse 55% 45% at 50% 46%, rgba(183,255,69,0.18), transparent 70%)" }}
          />

          {/* Constellation: drifting nodes that converge into the MM monogram */}
          <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />

          {/* Name + rotating line */}
          <div className="absolute inset-x-0 top-[46%] -translate-y-1/2 flex flex-col items-center px-4 text-center">
            <p
              aria-hidden="true"
              className="font-heading font-black uppercase leading-[0.9] tracking-[-0.03em] text-[clamp(2.4rem,9.5vw,6.4rem)]"
            >
              <span className="block overflow-hidden pb-[0.04em]">
                <motion.span
                  className="block text-[#F5F8F4]"
                  initial={reduce ? false : { y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.15 }}
                >
                  {firstName}
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-[0.06em]">
                <motion.span
                  className="block"
                  style={{ color: "#050806", WebkitTextStroke: "4px #B7FF45", paintOrder: "stroke fill" }}
                  initial={reduce ? false : { y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.28 }}
                >
                  {lastName}.
                </motion.span>
              </span>
            </p>

            <div className="relative mt-5 h-6 w-full max-w-md overflow-hidden" aria-hidden="true">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={phrase}
                  className="absolute inset-0 font-mono text-[0.85rem] tracking-wider text-[#AAB6AA]"
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -14, opacity: 0 }}
                  transition={{ duration: 0.28, ease: EASE_OUT }}
                >
                  <span className="text-[#B7FF45] mr-2">{"//"}</span>
                  {phrase}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          {/* Status, counter and segmented progress */}
          <div
            className="absolute bottom-[7vh] left-1/2 w-[min(560px,86vw)] -translate-x-1/2"
            role="progressbar"
            aria-label="Loading portfolio"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
          >
            <div className="mb-2.5 flex items-baseline justify-between font-mono text-[0.72rem] uppercase tracking-[0.2em] text-[#AAB6AA]">
              <span className="flex items-center gap-2">
                <span className="inline-block w-1.5 h-1.5 bg-[#B7FF45] rounded-full animate-ping" />
                {status}
              </span>
              <span className="text-[#B7FF45] font-bold">{String(pct).padStart(3, "0")}%</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {Array.from({ length: SEGMENTS }).map((_, i) => (
                <div key={i} className="h-[3px] bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#B7FF45] to-[#8CFF72]"
                    style={{ width: `${clamp01(progress * SEGMENTS - i) * 100}%` }}
                  />
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
