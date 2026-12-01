import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import Home from "@/app/page";
import Nav from "@/components/Nav";
import Projects from "@/components/Projects";
import Preloader from "@/components/Preloader";
import ScrollRestoration from "@/components/ScrollRestoration";
import Contact from "@/components/Contact";
import VeeBot from "@/components/VeeBot";
import Achievements from "@/components/Achievements";
import SplineRobot from "@/components/SplineRobot";
import { minorProjects } from "@/data/portfolio";
import { PRELOADER_DONE_EVENT } from "@/lib/webgl";
import { createMatchMedia } from "../vitest.setup";

// Mock Lanyard in Home/About tests so jsdom doesn't instantiate Three.js/Rapier WASM
vi.mock("@/components/Lanyard", () => ({
  default: () => <div data-testid="mock-lanyard">3D Lanyard</div>,
}));

// Mock @splinetool/react-spline to avoid fetching remote Spline scenes in jsdom
vi.mock("@splinetool/react-spline", () => ({
  default: () => <div data-testid="mock-spline-canvas">Spline Canvas</div>,
}));

// Mock react-type-animation to avoid post-teardown rAF timers in jsdom
vi.mock("react-type-animation", () => ({
  TypeAnimation: ({ sequence, className }: { sequence: Array<string | number>; className?: string }) => (
    <span className={className}>{String(sequence[0] ?? "")}</span>
  ),
}));

describe("Portfolio UI & reliability suite", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.matchMedia = createMatchMedia();
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
    window.__PORTFOLIO_PRELOADER_DONE__ = false;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("1. Homepage renders all core portfolio sections with fallback projects", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, source: "github", projects: minorProjects }),
      })
    );

    render(<Home />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/Maleesha/i);
    expect(screen.getByText(/About Me/i)).toBeInTheDocument();
    expect(screen.getByText(/AgriNova AI/i)).toBeInTheDocument();
    expect(screen.getByText(/Tech Stack/i)).toBeInTheDocument();
    expect(screen.getByText(/Experience & Education/i)).toBeInTheDocument();
    expect(screen.getByText(/Licenses & Certifications/i)).toBeInTheDocument();
    expect(screen.getByText(/COMMS_TRANSMITTER/i)).toBeInTheDocument();
  });

  it("2 & 7. Navigation renders desktop links and toggles mobile navigation cleanly", () => {
    render(<Nav />);

    expect(screen.getByRole("navigation", { name: /Primary navigation/i })).toBeInTheDocument();

    const menuBtn = screen.getByRole("button", { name: /Open mobile menu/i });
    expect(menuBtn).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(menuBtn);
    expect(menuBtn).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById("mobile-nav-menu")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(menuBtn).toHaveAttribute("aria-expanded", "false");
  });

  it("3 & 4. Projects renders fallback immediately and stays usable when GitHub API fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("GitHub API unavailable")));

    render(<Projects initialProjects={minorProjects} />);

    // Fallback projects are visible immediately
    expect(screen.getByText("AgriNova AI")).toBeInTheDocument();
    expect(screen.getByText("Earth Scope")).toBeInTheDocument();

    // Background failure surfaces retry & fallback status without clearing cards
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /RETRY SYNC/i })).toBeInTheDocument();
    });
    expect(screen.getByText("AgriNova AI")).toBeInTheDocument();

    // Category filter tabs work interactively
    fireEvent.click(screen.getByRole("tab", { name: "Mobile App" }));
    await waitFor(() => {
      expect(screen.getByText("Intermission Cinema App")).toBeInTheDocument();
      expect(screen.queryByText("AgriNova AI")).not.toBeInTheDocument();
    });
  });

  it("5 & 6. Preloader completes and restores prior body/document scroll styles", async () => {
    vi.useFakeTimers();
    const doneSpy = vi.fn();
    window.addEventListener(PRELOADER_DONE_EVENT, doneSpy);

    // Simulate reduced-motion for fast deterministic completion
    window.matchMedia = createMatchMedia((query: string) =>
      query.includes("prefers-reduced-motion")
    );

    const { unmount } = render(
      <>
        <ScrollRestoration />
        <Preloader />
      </>
    );

    expect(document.body.style.overflow).toBe("hidden");

    await act(async () => {
      vi.advanceTimersByTime(400);
    });

    expect(document.body.style.overflow).toBe("");
    expect(document.documentElement.style.overflow).toBe("");
    expect(doneSpy).toHaveBeenCalled();

    // bfcache pageshow also restores scroll if locked
    document.body.style.overflow = "hidden";
    fireEvent(window, Object.assign(new Event("pageshow"), { persisted: true }));
    expect(document.body.style.overflow).toBe("");

    unmount();
    window.removeEventListener(PRELOADER_DONE_EVENT, doneSpy);
  });

  it("8. MAVIX assistant handles /api/vee failure gracefully with local fallback", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("API down")));

    render(<VeeBot />);
    fireEvent.click(screen.getByRole("button", { name: /Wake up MAVIX/i }));

    const input = screen.getByPlaceholderText(/Ask about projects/i);
    fireEvent.change(input, { target: { value: "skills" } });
    fireEvent.click(screen.getByRole("button", { name: /Send/i }));

    await waitFor(() => {
      expect(screen.getByText(/Core Technical Stack/i)).toBeInTheDocument();
    });
  });

  it("9. Contact form validates fields and shows accessible inline errors", async () => {
    render(<Contact />);

    fireEvent.change(screen.getByLabelText(/IDENTIFIER \/ NAME/i), {
      target: { value: "A" },
    });
    fireEvent.change(screen.getByLabelText(/FREQUENCY ADDRESS \/ EMAIL/i), {
      target: { value: "invalid-email" },
    });
    fireEvent.change(screen.getByLabelText(/PAYLOAD \/ MESSAGE/i), {
      target: { value: "short" },
    });

    fireEvent.click(screen.getByRole("button", { name: /TRANSMIT MESSAGE/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/2 to 100 characters|valid/i);
    });
  });

  it("10. Spline fallback and Achievements keyboard modal interactions work", async () => {
    window.__PORTFOLIO_PRELOADER_DONE__ = true;
    render(<SplineRobot />);

    // jsdom has no WebGL context, so SplineRobot renders accessible fallback
    await waitFor(() => {
      expect(screen.getByTestId("spline-fallback")).toHaveTextContent(/WEBGL UNAVAILABLE/i);
    });

    render(<Achievements />);
    const expandButtons = screen.getAllByRole("button", { name: /Enlarge .* certificate/i });
    fireEvent.click(expandButtons[0]);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });
});
