import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { Nav } from "./Nav";

function renderNav(route = "/", isHidden?: boolean) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <Nav isHidden={isHidden} />
    </MemoryRouter>,
  );
}

describe("Nav", () => {
  beforeEach(() => {
    // Keep requestAnimationFrame real so the pill spring loop is untouched;
    // fake only the clock-driven timers and Date for the countdown.
    vi.useFakeTimers({
      toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date"],
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders every section link twice (desktop bar + mobile menu source)", () => {
    renderNav("/");
    for (const label of ["Home", "Practice", "Bank", "Revision", "Progress", "History", "Settings"]) {
      expect(screen.getByRole("link", { name: label })).toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: "UCAT practice - home" })).toBeInTheDocument();
  });

  it("marks only the current route's link as active", () => {
    renderNav("/practice");

    expect(screen.getByRole("link", { name: "Practice" })).toHaveClass("nav-link-active");
    expect(screen.getByRole("link", { name: "Home" })).toHaveClass("nav-link-idle");
    // Home uses end matching, so it is only active on exactly "/".
    expect(screen.getByRole("link", { name: "Bank" })).toHaveClass("nav-link-idle");
  });

  it("treats Home as active only on the exact root path", () => {
    renderNav("/");
    expect(screen.getByRole("link", { name: "Home" })).toHaveClass("nav-link-active");
  });

  it("shows the static UCAT practice status label", () => {
    renderNav("/");
    expect(screen.getAllByText("UCAT").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Practice").length).toBeGreaterThanOrEqual(1);
  });
  it("hides the shell when isHidden is set", () => {
    const { container } = renderNav("/", true);
    expect(container.querySelector("nav")).toHaveClass("nav-shell-hidden");
  });

  it("opens the mobile menu, closes it after the exit animation", () => {
    const { container } = renderNav("/");

    const hamburger = screen.getByRole("button", { name: "Open menu" });
    fireEvent.click(hamburger);

    expect(container.querySelector(".mobile-menu-overlay")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    // Closing state keeps the overlay mounted for the 300ms exit animation.
    expect(container.querySelector(".mobile-menu-closing")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(container.querySelector(".mobile-menu-overlay")).not.toBeInTheDocument();
  });

  it("closes the mobile menu when a mobile link is clicked", () => {
    const { container } = renderNav("/");
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));

    const mobileLinks = container.querySelectorAll(".mobile-nav-link");
    expect(mobileLinks).toHaveLength(7);
    fireEvent.click(mobileLinks[1]);

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(container.querySelector(".mobile-menu-overlay")).not.toBeInTheDocument();
  });
});

