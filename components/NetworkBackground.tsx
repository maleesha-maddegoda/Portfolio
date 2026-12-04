"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/components/ThemeProvider";

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const LINK_DISTANCE = 150;

/**
 * Hero background: drifting nodes joined by faint lines (neural-network look).
 * Adapts particle palette to the active theme and pauses RAF when off-screen.
 */
export default function NetworkBackground({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  const redrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    themeRef.current = theme;
    redrawRef.current?.();
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas?.getContext("2d") ?? null;
    } catch {
      ctx = null;
    }
    if (!canvas || !ctx) return;

    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let nodes: Node[] = [];
    let raf = 0;
    let isVisible = true;
    let isPageVisible = document.visibilityState !== "hidden";

    const resize = () => {
      const dpr = width < 768 ? Math.min(window.devicePixelRatio || 1, 1.5) : Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      if (width <= 0 || height <= 0) return;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const maxNodes = width < 768 ? 18 : 55;
      const count = Math.min(maxNodes, Math.floor(width / 22));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
      }));
    };

    const drawFrame = (advance: boolean) => {
      if (width <= 0 || height <= 0) return;
      const isLight = themeRef.current === "light";
      const rgb = isLight ? "77, 145, 64" : "163, 232, 135";
      const maxAlpha = isLight ? 0.24 : 0.32;

      ctx.clearRect(0, 0, width, height);

      if (advance) {
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          if (Math.abs(dx) > LINK_DISTANCE || Math.abs(dy) > LINK_DISTANCE) continue;
          const d = Math.hypot(dx, dy);
          if (d < LINK_DISTANCE) {
            ctx.strokeStyle = `rgba(${rgb},${maxAlpha * (1 - d / LINK_DISTANCE)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      ctx.fillStyle = `rgba(${rgb}, ${isLight ? 0.65 : 0.9})`;
      for (const n of nodes) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    redrawRef.current = () => drawFrame(false);

    const tick = () => {
      raf = 0;
      if (!isVisible || !isPageVisible || reduceMotion) return;
      drawFrame(true);
      raf = requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (reduceMotion) return;
      if (isVisible && isPageVisible && !raf) {
        raf = requestAnimationFrame(tick);
      } else if ((!isVisible || !isPageVisible) && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    resize();
    drawFrame(false);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          isVisible = Boolean(entries[0]?.isIntersecting);
          syncLoop();
        },
        { threshold: 0.01 }
      );
      observer.observe(canvas);
    }

    const onVisibilityChange = () => {
      isPageVisible = document.visibilityState !== "hidden";
      syncLoop();
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("resize", resize);
    syncLoop();

    return () => {
      redrawRef.current = null;
      cancelAnimationFrame(raf);
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`absolute inset-0 w-full h-full pointer-events-none opacity-45 dark:opacity-55 ${className}`}
    />
  );
}
