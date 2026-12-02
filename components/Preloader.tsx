"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { personalInfo } from "@/data/portfolio";
import { markPreloaderDone } from "@/lib/webgl";

// ─── Timing ────────────────────────────────────────────────
// Crisp ~1.35s intro: preserves the MM constellation convergence & status phases
// without trapping visitors or blocking content rendering.
const LOAD = 1150;
const SETTLE = 180;
const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const STATUS: [number, string][] = [
  [0.35, "INITIALIZING NEURAL CORE"],
  [0.7, "SYNCING SPACECRAFT TELEMETRY"],
  [0.95, "CALIBRATING INTERFACE MODULES"],
  [1.01, "SYSTEM READY // WELCOME"],
];
const SEGMENTS = 5;

interface Node {
  x: number;
  y: number;
  wx: number;
  wy: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  delay: number;
  phase: number;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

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
  const [progress, setProgress] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prevOverflowRef = useRef<{ body: string; html: string } | null>(null);
  const reduce = useReducedMotion();

  const phrases = personalInfo.typewriterPhrases;
  const phrase = phrases[Math.min(phrases.length - 1, Math.floor(progress * phrases.length))];
  const status = STATUS.find(([t]) => progress < t)?.[1] ?? STATUS[STATUS.length - 1][1];
  const pct = Math.round(progress * 100);

  const restoreScrollStyles = () => {
    if (typeof document === "undefined") return;
    try {
      const prev = prevOverflowRef.current;
      if (prev) {
        document.body.style.overflow = prev.body;
        document.documentElement.style.overflow = prev.html;
      } else {
        document.body.style.removeProperty("overflow");
        document.documentElement.style.removeProperty("overflow");
      }
    } catch {
      // Ignore DOM access errors
    }
  };

  // Temporarily lock scroll only while the intro is visible, and always restore original styles
  useEffect(() => {
    if (typeof document === "undefined") return;

    if (!done) {
      if (!prevOverflowRef.current) {
        prevOverflowRef.current = {
          body: document.body.style.overflow,
          html: document.documentElement.style.overflow,
        };
      }
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    } else {
      restoreScrollStyles();
      markPreloaderDone();
      // If user arrived with a deep-link hash (e.g. /#projects), smoothly align once unlocked
      if (window.location.hash) {
        const target = document.getElementById(window.location.hash.slice(1));
        target?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }
    }

    return () => {
      restoreScrollStyles();
    };
  }, [done, reduce]);

  useEffect(() => {
    const handlePageHide = () => restoreScrollStyles();
    window.addEventListener("beforeunload", handlePageHide);
    window.addEventListener("pagehide", handlePageHide);
    return () => {
      restoreScrollStyles();
      window.removeEventListener("beforeunload", handlePageHide);
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, []);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      const t = window.setTimeout(() => {
        setProgress(1);
        setDone(true);
      }, 250);
      return () => window.clearTimeout(t);
    }

    const canvas = canvasRef.current;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas?.getContext("2d") ?? null;
    } catch {
      ctx = null;
    }

    if (!canvas || !ctx) {
      const t = window.setTimeout(() => {
        setProgress(1);
        setDone(true);
      }, 150);
      return () => window.clearTimeout(t);
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const particleRgb = isLight ? "57,122,50" : "163,232,135";
    const nodeHalo = isLight ? "rgba(77,145,64,0.22)" : "rgba(163,232,135,0.28)";
    const nodeCore = isLight ? "#397A32" : "#A3E887";
    let W = 0;
    let H = 0;
    let nodes: Node[] = [];
    let step = 28;
    let cx = 0;
    let cy = 0;
    let spreadX = 0;
    let spreadY = 0;

    const build = () => {
      W = canvas.width = Math.floor(window.innerWidth * dpr);
      H = canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      if (W <= 0 || H <= 0) {
        nodes = [];
        return;
      }

      const bw = Math.min(W * 0.8, H * 1.05, 960 * dpr);
      const bh = Math.min(bw * (W < H ? 1.2 : 0.62), H * 0.6);
      cx = W / 2;
      cy = H * 0.46;
      spreadX = bw * 0.7;
      spreadY = bh * 0.85;
      step = Math.max(18 * dpr, bw / 30);

      const spine = monogram(cx - bw / 2, cy - bh / 2, bw, bh).flatMap((p) =>
        samplePath(p, step, step * 0.32)
      );
      const targets: [number, number][] = [];
      for (const [x, y] of spine) {
        targets.push([x, y]);
        if (Math.random() < 0.4) {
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
        const sp = (0.04 + Math.random() * 0.08) * dpr;
        const va = Math.random() * Math.PI * 2;
        return {
          x: wx,
          y: wy,
          wx,
          wy,
          vx: Math.cos(va) * sp,
          vy: Math.sin(va) * sp,
          tx,
          ty,
          delay: Math.random() * 0.3,
          phase: Math.random() * Math.PI * 2,
        };
      });
    };

    build();
    window.addEventListener("resize", build);

    const start = performance.now();
    let prev = start;
    let raf = 0;
    let settleTimer = 0;
    let lastPct = -1;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      settleTimer = window.setTimeout(() => {
        setDone(true);
      }, SETTLE);
    };

    const fallback = window.setTimeout(() => {
      finished = true;
      setDone(true);
    }, LOAD + SETTLE + 500);

    const loop = (now: number) => {
      try {
        const dt = Math.min(48, now - prev);
        prev = now;
        const p = clamp01((now - start) / LOAD);
        const shown = 1 - Math.pow(1 - p, 1.6);
        const pctNow = Math.round(shown * 100);
        if (pctNow !== lastPct) {
          lastPct = pctNow;
          setProgress(shown);
        }

        const m = clamp01((p - 0.2) / 0.6);
        const linkDist = step * 1.75 + (1 - easeInOutCubic(m)) * step * 3.0;

        ctx.clearRect(0, 0, W, H);

        for (const n of nodes) {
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
            ctx.strokeStyle = `rgba(${particleRgb},${0.12 + (1 - d / linkDist) * 0.45})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        for (const n of nodes) {
          ctx.fillStyle = nodeHalo;
          ctx.beginPath();
          ctx.arc(n.x, n.y, 4.5 * dpr, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = nodeCore;
          ctx.beginPath();
          ctx.arc(n.x, n.y, 1.8 * dpr, 0, Math.PI * 2);
          ctx.fill();
        }

        if (p >= 1) {
          finish();
        } else {
          raf = requestAnimationFrame(loop);
        }
      } catch {
        finish();
      }
    };

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settleTimer);
      window.clearTimeout(fallback);
      window.removeEventListener("resize", build);
    };
  }, []);

  const [firstName, ...rest] = personalInfo.name.split(" ");
  const lastName = rest.join(" ");

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          data-testid="preloader"
          className="fixed inset-0 z-[9999] overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0.15 : 0.35, ease: EASE_OUT }}
          onAnimationComplete={() => {
            restoreScrollStyles();
            markPreloaderDone();
          }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(var(--grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--grid-line) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
              maskImage: "radial-gradient(ellipse at 50% 46%, #000 25%, transparent 72%)",
              WebkitMaskImage: "radial-gradient(ellipse at 50% 46%, #000 25%, transparent 72%)",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 55% 45% at 50% 46%, var(--glow-subtle), transparent 70%)",
            }}
          />

          <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />

          <div className="absolute inset-x-0 top-[46%] -translate-y-1/2 flex flex-col items-center px-4 text-center">
            <p
              aria-hidden="true"
              className="font-heading font-black uppercase leading-[0.9] tracking-[-0.03em] text-[clamp(2.4rem,9.5vw,6.4rem)]"
            >
              <span className="block overflow-hidden pb-[0.04em]">
                <motion.span
                  className="block text-[var(--text-primary)]"
                  initial={reduce ? false : { y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.55, ease: EASE_OUT, delay: 0.05 }}
                >
                  {firstName}
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-[0.06em]">
                <motion.span
                  className="block"
                  style={{
                    color: "var(--bg-primary)",
                    WebkitTextStroke: "3.5px var(--accent)",
                    paintOrder: "stroke fill",
                  }}
                  initial={reduce ? false : { y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.55, ease: EASE_OUT, delay: 0.12 }}
                >
                  {lastName}.
                </motion.span>
              </span>
            </p>

            <div className="relative mt-5 h-6 w-full max-w-md overflow-hidden" aria-hidden="true">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={phrase}
                  className="absolute inset-0 font-mono text-[0.85rem] tracking-wider text-[var(--text-secondary)]"
                  initial={{ y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -12, opacity: 0 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                >
                  <span className="text-[var(--accent)] mr-2">{"//"}</span>
                  {phrase}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          <div
            className="absolute bottom-[7vh] left-1/2 w-[min(560px,86vw)] -translate-x-1/2"
            role="progressbar"
            aria-label="Loading portfolio"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
          >
            <div className="mb-2.5 flex items-baseline justify-between font-mono text-[0.72rem] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
              <span className="flex items-center gap-2">
                <span className="inline-block w-1.5 h-1.5 bg-[var(--accent)] rounded-full animate-ping" />
                {status}
              </span>
              <span className="text-[var(--accent)] font-bold">{String(pct).padStart(3, "0")}%</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {Array.from({ length: SEGMENTS }).map((_, i) => (
                <div key={i} className="h-[3px] bg-[var(--border-color)] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-secondary)]"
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
