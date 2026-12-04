"use client";

import React, {
  Component,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import {
  PRELOADER_DONE_EVENT,
  getDevice3DCapability,
  isPreloaderDone,
  type Device3DCapability,
} from "@/lib/webgl";

const LazySplineScene = dynamic(() => import("@/components/SplineScene"), {
  ssr: false,
  loading: () => <SplinePlaceholder status="LOADING 3D CORE..." />,
});

function SplinePlaceholder({
  status,
  canActivate,
  onActivate,
}: {
  status: string;
  canActivate?: boolean;
  onActivate?: () => void;
}) {
  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center p-6 text-center select-none pointer-events-none"
      data-testid="spline-fallback"
    >
      <div className="relative w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border border-[var(--border-color)]" />
        <div className="absolute inset-4 rounded-full border border-dashed border-[var(--border-accent)]" />
        <div className="absolute inset-9 rounded-full border border-[var(--border-accent)] bg-[var(--surface-primary)]/90 shadow-[var(--shadow-card)] flex flex-col items-center justify-center px-3">
          <span className="font-mono text-[10px] tracking-[0.22em] text-[var(--accent)] font-semibold uppercase">
            NEURAL CORE
          </span>
          <span className="mt-1 font-mono text-[11px] text-[var(--text-secondary)] tracking-wider">
            {status}
          </span>
        </div>
      </div>

      {canActivate && onActivate ? (
        <button
          type="button"
          onClick={onActivate}
          className="mt-4 h-9 max-md:min-h-[44px] max-md:h-auto pointer-events-auto px-4 py-2 border border-[var(--border-accent)] bg-[var(--surface-primary)] text-[var(--accent)] font-mono text-xs font-bold uppercase tracking-wider hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] transition-colors shadow-[var(--shadow-card)]"
        >
          ACTIVATE 3D SCENE
        </button>
      ) : (
        <div className="mt-4 h-9" aria-hidden="true" />
      )}
    </div>
  );
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class SplineErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn("Spline 3D Scene could not be loaded:", error.message);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const subscribeNoop = () => () => {};

export default function SplineRobot() {
  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
  const [readyAfterPreloader, setReadyAfterPreloader] = useState(false);
  const [userForced3D, setUserForced3D] = useState(false);
  const [failed, setFailed] = useState(false);

  const capability: Device3DCapability | null = isClient
    ? getDevice3DCapability()
    : null;

  useEffect(() => {
    if (isPreloaderDone()) {
      const id = window.setTimeout(() => setReadyAfterPreloader(true), 0);
      return () => window.clearTimeout(id);
    }

    const onPreloaderDone = () => setReadyAfterPreloader(true);
    window.addEventListener(PRELOADER_DONE_EVENT, onPreloaderDone, { once: true });

    const safety = window.setTimeout(() => setReadyAfterPreloader(true), 2500);

    return () => {
      window.removeEventListener(PRELOADER_DONE_EVENT, onPreloaderDone);
      window.clearTimeout(safety);
    };
  }, []);

  if (!readyAfterPreloader || !capability) {
    return <SplinePlaceholder status="STANDBY // SYNCING" />;
  }

  if (failed || !capability.webgl) {
    return (
      <SplinePlaceholder
        status={capability.webgl ? "OFFLINE FALLBACK" : "WEBGL UNAVAILABLE"}
      />
    );
  }

  const shouldRender3D = capability.canAutoLoadSpline || userForced3D;
  if (!shouldRender3D) {
    return (
      <SplinePlaceholder
        status={capability.reducedMotion ? "REDUCED MOTION" : "MOBILE ECO MODE"}
        canActivate={capability.webgl && !capability.reducedMotion}
        onActivate={() => setUserForced3D(true)}
      />
    );
  }

  return (
    <SplineErrorBoundary fallback={<SplinePlaceholder status="OFFLINE FALLBACK" />}>
      <LazySplineScene onFailure={() => setFailed(true)} />
    </SplineErrorBoundary>
  );
}
