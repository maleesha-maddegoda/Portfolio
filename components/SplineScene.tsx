"use client";

import React, { useCallback, useEffect, useRef } from "react";
import Spline from "@splinetool/react-spline";
import type { Application } from "@splinetool/runtime";

type SplineApp = Application & {
  dispose?: () => void;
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
    return () => {
      if (cleanTimerRef.current !== null) {
        window.clearTimeout(cleanTimerRef.current);
      }
      try {
        splineRef.current?.dispose?.();
      } catch {
        // Ignore disposal errors on unmount
      }
      splineRef.current = null;
    };
  }, []);

  const handleLoad = (spline: Application) => {
    splineRef.current = spline as SplineApp;
    cleanSplineChrome();
    cleanTimerRef.current = window.setTimeout(cleanSplineChrome, 300);
  };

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
      <Spline
        scene={SPLINE_SCENE_URL}
        className="w-full h-full"
        style={{ background: "transparent" }}
        onLoad={handleLoad}
        onError={() => onFailure()}
      />
    </div>
  );
}
