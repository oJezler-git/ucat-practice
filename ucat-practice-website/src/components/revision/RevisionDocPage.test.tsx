import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { revisionDocs, revisionModules } from "../../content/revision/manifest";
import { useRevisionProgress } from "../../store/revisionProgress";
import { RevisionDocPage } from "./RevisionDocPage";
import { RevisionHome } from "./RevisionHome";

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/revision" element={<RevisionHome />} />
        <Route path="/revision/:moduleSlug/:topicSlug" element={<RevisionDocPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("Revision docs routes", () => {
  it("renders the revision hub", () => {
    renderAt("/revision");

    expect(screen.getByRole("heading", { name: /section guides/i })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /verbal reasoning overview/i }).length).toBeGreaterThan(0);
  });

  it("renders an MDX topic with teaching blocks and practice link", async () => {
    renderAt("/revision/vr/overview");

    // Metadata title renders synchronously; the compiled guide loads on demand.
    expect(screen.getByRole("heading", { name: "Verbal Reasoning Overview" })).toBeInTheDocument();
    expect(
      // The compiled guide is a lazy chunk; allow time for the dynamic import.
      await screen.findByRole(
        "heading",
        { name: "VR.1 Read for the task" },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "VR.2 True, false, cannot tell" })).toBeInTheDocument();
    expect(screen.getByText("Find VR questions")).toBeInTheDocument();
  });

  it("renders a not-found state for missing docs", () => {
    renderAt("/revision/vr/does-not-exist");

    expect(screen.getByRole("heading", { name: /does not exist/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /back to revision guide/i })).toBeInTheDocument();
  });
});

describe("Revision progress tracking", () => {
  beforeEach(() => {
    localStorage.clear();
    useRevisionProgress.getState().reset();
  });

  it("marks a topic done from the doc page and flips the button label", () => {
    renderAt("/revision/vr/overview");

    const button = screen.getByRole("button", { name: /mark as done/i });
    fireEvent.click(button);

    expect(useRevisionProgress.getState().topics["vr/overview"].done).toBe(true);
    expect(screen.getByRole("button", { name: /done/i })).toBeInTheDocument();
  });

  it("records a visit when opening a topic", () => {
    renderAt("/revision/vr/overview");
    expect(useRevisionProgress.getState().topics["vr/overview"].lastVisited).not.toBeNull();
  });

  it("shows per-module done counts on the home", () => {
    const vr = revisionModules.find((m) => m.slug === "vr")!;
    useRevisionProgress.getState().markDone(vr.docs[0].id, true);
    renderAt("/revision");

    expect(
      screen.getByText(new RegExp(`1 of ${vr.docs.length} done`, "i")),
    ).toBeInTheDocument();
  });

  it("shows the recents strip only when there is history", () => {
    const { unmount } = renderAt("/revision");
    expect(screen.queryByRole("navigation", { name: /continue where you left off/i })).toBeNull();
    unmount();

    const doc = revisionDocs.find((d) => d.meta.module === "vr")!;
    useRevisionProgress.getState().recordVisit(doc.id);
    renderAt("/revision");
    const strip = screen.getByRole("navigation", { name: /continue where you left off/i });
    expect(within(strip).getByRole("link", { name: new RegExp(doc.meta.title, "i") })).toBeInTheDocument();
  });
});

