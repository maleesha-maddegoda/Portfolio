"use client";

export const PRELOADER_DONE_EVENT = "portfolio:preloader-done";

declare global {
  interface Window {
    __PORTFOLIO_PRELOADER_DONE__?: boolean;
  }
}

export function isPreloaderDone(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.__PORTFOLIO_PRELOADER_DONE__);
}

export function markPreloaderDone(): void {
  if (typeof window === "undefined") return;
  window.__PORTFOLIO_PRELOADER_DONE__ = true;
  window.dispatchEvent(new CustomEvent(PRELOADER_DONE_EVENT));
}

export function isWebGLSupported(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return Boolean(window.matchMedia("(prefers-reduced-motion: reduce)")?.matches);
}

export interface Device3DCapability {
  webgl: boolean;
  reducedMotion: boolean;
  constrainedMobile: boolean;
  canAutoLoadSpline: boolean;
}

/**
 * Evaluates whether heavy 3D experiences (Spline) should auto-initialize.
 * Avoids loading multi-megabyte WebGL scenes on constrained mobile devices,
 * save-data connections, reduced-motion preferences, or unsupported WebGL.
 */
export function getDevice3DCapability(): Device3DCapability {
  const webgl = isWebGLSupported();
  const reducedMotion = prefersReducedMotion();

  if (typeof window === "undefined") {
    return {
      webgl: false,
      reducedMotion: false,
      constrainedMobile: false,
      canAutoLoadSpline: false,
    };
  }

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };

  const isNarrowMobile = window.innerWidth < 768;
  const saveData = Boolean(nav.connection?.saveData);
  const slowConnection =
    nav.connection?.effectiveType === "2g" ||
    nav.connection?.effectiveType === "slow-2g";
  const lowCores =
    typeof navigator.hardwareConcurrency === "number" &&
    navigator.hardwareConcurrency > 0 &&
    navigator.hardwareConcurrency <= 2;
  const lowMemory =
    typeof nav.deviceMemory === "number" &&
    nav.deviceMemory > 0 &&
    nav.deviceMemory <= 2;

  const constrainedMobile =
    isNarrowMobile || saveData || slowConnection || lowCores || lowMemory;

  return {
    webgl,
    reducedMotion,
    constrainedMobile,
    canAutoLoadSpline: webgl && !reducedMotion && !constrainedMobile,
  };
}
