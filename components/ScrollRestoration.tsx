"use client";

import { useEffect } from "react";

/**
 * Ensures browser back/forward (bfcache) and hash navigation restore scroll
 * cleanly without trapping overflow or discarding deep-link anchors.
 */
export default function ScrollRestoration() {
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "auto";
    }

    const restoreScrollLock = () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        restoreScrollLock();
      }
    };

    window.addEventListener("pageshow", handlePageShow);
    window.addEventListener("popstate", restoreScrollLock);

    return () => {
      window.removeEventListener("pageshow", handlePageShow);
      window.removeEventListener("popstate", restoreScrollLock);
    };
  }, []);

  return null;
}
