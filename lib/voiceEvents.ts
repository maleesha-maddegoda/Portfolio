export const PORTFOLIO_MAVIX_ACTIVE_EVENT = "portfolio:mavix-active";
export const PORTFOLIO_VOICE_GUIDE_ACTIVE_EVENT = "portfolio:voice-guide-active";

export function notifyMavixActive(reason: "open" | "speaking" = "open"): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(PORTFOLIO_MAVIX_ACTIVE_EVENT, { detail: { reason } }));
}

export function notifyVoiceGuideActive(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(PORTFOLIO_VOICE_GUIDE_ACTIVE_EVENT));
}
