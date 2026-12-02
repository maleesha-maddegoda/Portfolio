import React from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ThemeProvider, THEME_STORAGE_KEY } from "@/components/ThemeProvider";
import ThemeToggle from "@/components/ThemeToggle";
import Nav from "@/components/Nav";
import VeeBot from "@/components/VeeBot";
import Preloader from "@/components/Preloader";
import SideRails from "@/components/SideRails";
import { createMatchMedia } from "../vitest.setup";

describe("Dual theme system (Dark & Light)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.classList.remove("dark");
    document.documentElement.style.colorScheme = "";
    window.matchMedia = createMatchMedia();
  });

  it("defaults to dark theme when no preference is stored and system prefers dark", async () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
      expect(document.documentElement.classList.contains("dark")).toBe(true);
    });

    const toggle = screen.getByTestId("theme-toggle");
    expect(toggle).toHaveAttribute("aria-label", "Switch to light mode");
    expect(toggle).toHaveAttribute("aria-pressed", "false");
  });

  it("respects prefers-color-scheme: light on first visit when localStorage is empty", async () => {
    window.matchMedia = createMatchMedia((q) => q.includes("prefers-color-scheme: light"));

    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(document.documentElement.getAttribute("data-theme")).toBe("light");
      expect(document.documentElement.classList.contains("dark")).toBe(false);
    });

    const toggle = screen.getByTestId("theme-toggle");
    expect(toggle).toHaveAttribute("aria-label", "Switch to dark mode");
    expect(toggle).toHaveAttribute("aria-pressed", "true");
  });

  it("preserves explicit localStorage preference over system preference", async () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
    window.matchMedia = createMatchMedia((q) => q.includes("prefers-color-scheme: light"));

    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    });
  });

  it("toggles between dark and light themes and persists choice to localStorage", async () => {
    render(
      <ThemeProvider>
        <Nav />
      </ThemeProvider>
    );

    const toggle = screen.getByTestId("theme-toggle");
    fireEvent.click(toggle);

    await waitFor(() => {
      expect(document.documentElement.getAttribute("data-theme")).toBe("light");
      expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
      expect(toggle).toHaveAttribute("aria-label", "Switch to dark mode");
    });

    fireEvent.click(toggle);

    await waitFor(() => {
      expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
      expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
      expect(toggle).toHaveAttribute("aria-label", "Switch to light mode");
    });
  });

  it("degrades safely when localStorage throws", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("Storage blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("Storage blocked");
    });

    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );

    const toggle = screen.getByTestId("theme-toggle");
    fireEvent.click(toggle);

    await waitFor(() => {
      expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    });
  });

  it("renders MAVIX and Preloader cleanly under light theme", async () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "light");
    window.matchMedia = createMatchMedia((q) => q.includes("prefers-reduced-motion"));

    render(
      <ThemeProvider>
        <Preloader />
        <VeeBot />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    });

    fireEvent.click(screen.getByRole("button", { name: /Wake up MAVIX/i }));
    expect(screen.getByRole("dialog", { name: /Chat with MAVIX/i })).toBeInTheDocument();
  });

  it("renders left social accounts rail and right direct email rail", () => {
    render(<SideRails />);

    const leftRail = screen.getByTestId("left-social-rail");
    const rightRail = screen.getByTestId("right-email-rail");
    expect(leftRail).toBeInTheDocument();
    expect(rightRail).toBeInTheDocument();

    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/maleesha-maddegoda"
    );
    expect(screen.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/maleesha-maddegoda/"
    );
    expect(screen.getByRole("link", { name: "Resume / CV" })).toHaveAttribute("href", "/Resume.pdf");
    expect(
      screen.getByRole("link", { name: "Email maleeshamaddegoda@gmail.com" })
    ).toHaveAttribute("href", "mailto:maleeshamaddegoda@gmail.com");
  });
});
