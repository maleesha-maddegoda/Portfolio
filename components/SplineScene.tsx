"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { Application } from "@splinetool/runtime";

type SplineApp = Application & {
  dispose?: () => void;
  setSize?: (width: number, height: number) => void;
  _renderer?: {
    pipeline?: {
      logoOverlayPass?: { enabled?: boolean };
      setWatermark?: (texture: null) => void;
      updateRenderToScreen?: () => void;
    };
  };
  data?: { publish?: { settings?: { web?: { logo?: boolean } } } };
  eventManager?: { publish?: { settings?: { web?: { logo?: boolean } } } };
};

const SPLINE_BRANDING_SELECTOR = [
  'a[href*="spline.design"]',
  'a[href*="splinetool"]',
  '[aria-label*="Spline" i]',
  '[title*="Spline" i]',
  '[class*="logo" i]',
  '[id*="logo" i]',
].join(",");

const TRANSPARENT_BACKGROUND = "rgba(0, 0, 0, 0)";
const SPLINE_SCENE_URL = "https://prod.spline.design/s-pLOanXXtuywush/scene.splinecode";

function hideSplineBranding(root: ParentNode) {
  root.querySelectorAll<HTMLElement>(SPLINE_BRANDING_SELECTOR).forEach((el) => {
    el.style.setProperty("display", "none", "important");
    el.style.setProperty("opacity", "0", "important");
    el.style.setProperty("visibility", "hidden", "important");
    el.style.setProperty("pointer-events", "none", "important");
  });
}

function disableRuntimeLogo(spline: SplineApp) {
  const webSettings = [
    spline.data?.publish?.settings?.web,
    spline.eventManager?.publish?.settings?.web,
  ];
  for (const settings of webSettings) {
    if (settings) settings.logo = false;
  }
  spline._renderer?.pipeline?.setWatermark?.(null);
  if (spline._renderer?.pipeline?.logoOverlayPass) {
    spline._renderer.pipeline.logoOverlayPass.enabled = false;
  }
  spline._renderer?.pipeline?.updateRenderToScreen?.();
}

export default function SplineScene({ onFailure }: { onFailure: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const splineRef = useRef<SplineApp | null>(null);
  const cleanTimerRef = useRef<number | null>(null);

  const makeSceneTransparent = useCallback(() => {
    if (containerRef.current) {
      containerRef.current
        .querySelectorAll<HTMLElement>("canvas, div")
        .forEach((el) => {
          el.style.background = "transparent";
          el.style.backgroundColor = "transparent";
        });
    }

    if (splineRef.current) {
      disableRuntimeLogo(splineRef.current);
      splineRef.current.setBackgroundColor(TRANSPARENT_BACKGROUND);
    }
  }, []);

  const cleanSplineChrome = useCallback(() => {
    if (containerRef.current) {
      hideSplineBranding(containerRef.current);
    }
    makeSceneTransparent();
  }, [makeSceneTransparent]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let app: SplineApp | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let visibilityObserver: IntersectionObserver | null = null;
    let loaded = false;
    let visible = true;

    const syncPlayback = () => {
      if (!app || !loaded) return;
      try {
        if (visible && document.visibilityState !== "hidden") app.play();
        else app.stop();
      } catch {
        // Ignore runtime playback errors
      }
    };
    const onDocVisibility = () => syncPlayback();
    try {
      // Force the WebGL backend because @splinetool/runtime v2's auto-selected
      // WebGPU/TSL backend can throw GPUDepthStencilState pipeline errors in Chromium.
      app = new Application(canvas, {
        renderMode: "auto",
        renderer: "webgl",
      }) as SplineApp;
      splineRef.current = app;

      if (containerRef.current && typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver((entries) => {
          const rect = entries[0]?.contentRect;
          if (!rect || !app?.setSize) return;
          if (rect.width > 0 && rect.height > 0) {
            app.setSize(rect.width, rect.height);
          }
        });
        resizeObserver.observe(containerRef.current);
      }

      if (typeof IntersectionObserver !== "undefined") {
        visibilityObserver = new IntersectionObserver(([entry]) => {
          visible = Boolean(entry?.isIntersecting);
          syncPlayback();
        });
        visibilityObserver.observe(canvas);
      }
      document.addEventListener("visibilitychange", onDocVisibility);

      app
        .load(SPLINE_SCENE_URL)
        .then(() => {
          if (cancelled) return;
          loaded = true;
          syncPlayback();
          cleanSplineChrome();
          cleanTimerRef.current = window.setTimeout(cleanSplineChrome, 300);
        })
        .catch(() => {
          if (!cancelled) onFailure();
        });
    } catch {
      onFailure();
    }

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      visibilityObserver?.disconnect();
      document.removeEventListener("visibilitychange", onDocVisibility);
      if (cleanTimerRef.current !== null) {
        window.clearTimeout(cleanTimerRef.current);
      }
      try {
        app?.dispose?.();
      } catch {
        // Ignore disposal errors on unmount
      }
      splineRef.current = null;
    };
  }, [cleanSplineChrome, onFailure]);

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden spline-wrapper">
      <style>{`
        .spline-wrapper {
          background: transparent !important;
        }
        .spline-wrapper > div,
        .spline-wrapper canvas {
          background: transparent !important;
          background-color: transparent !important;
          max-width: 100%;
        }
        .spline-wrapper a,
        .spline-wrapper [class*="logo"],
        .spline-wrapper [id*="logo"],
        .spline-wrapper [aria-label*="Spline"],
        .spline-wrapper [title*="Spline"] {
          display: none !important;
          opacity: 0 !important;
          visibility: hidden !important;
          pointer-events: none !important;
        }
      `}</style>
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        style={{ background: "transparent" }}
        aria-label="Interactive 3D robot scene"
      />
    </div>
  );
}
