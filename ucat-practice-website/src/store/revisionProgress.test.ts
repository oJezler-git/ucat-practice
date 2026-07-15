import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import {
  DEFAULT_TOPIC,
  moduleSummary,
  recentTopics,
  useRevisionProgress,
} from "./revisionProgress";
import type { RevisionDocEntry } from "../content/revision/types";

function docEntry(id: string): RevisionDocEntry {
  const [module, slug] = id.split("/");
  return {
    id,
    path: `./topics/${id}.mdx`,
    meta: {
      slug,
      module: module as RevisionDocEntry["meta"]["module"],
      title: slug,
      subtitle: "",
      topicCode: slug.toUpperCase(),
      estimatedMinutes: 5,
      order: 0,
    },
  };
}

const store = () => useRevisionProgress.getState();

beforeEach(() => {
  localStorage.clear();
  useRevisionProgress.getState().reset();
});

describe("recordVisit", () => {
  it("sets firstVisited once and updates lastVisited on repeat visits", () => {
    vi.useFakeTimers();
    vi.setSystemTime(1000);
    store().recordVisit("vr/overview");
    const first = store().topics["vr/overview"];
    expect(first.firstVisited).toBe(1000);
    expect(first.lastVisited).toBe(1000);

    vi.setSystemTime(5000);
    store().recordVisit("vr/overview");
    const second = store().topics["vr/overview"];
    expect(second.firstVisited).toBe(1000);
    expect(second.lastVisited).toBe(5000);
    vi.useRealTimers();
  });
});

describe("recordScroll", () => {
  it("keeps the running max â€” a later smaller pct does not lower it", () => {
    store().recordScroll("vr/overview", 60);
    expect(store().topics["vr/overview"].scrollPct).toBe(60);
    store().recordScroll("vr/overview", 30);
    expect(store().topics["vr/overview"].scrollPct).toBe(60);
  });

  it("clamps out-of-range input to 0â€“100", () => {
    store().recordScroll("vr/overview", 250);
    expect(store().topics["vr/overview"].scrollPct).toBe(100);
    // A negative reading never lowers the stored max (or drops below 0).
    store().recordScroll("vr/overview", -40);
    expect(store().topics["vr/overview"].scrollPct).toBe(100);
  });

  it("flips read true at >=90% and leaves done untouched", () => {
    store().recordScroll("vr/overview", 89);
    expect(store().topics["vr/overview"].read).toBe(false);
    store().recordScroll("vr/overview", 92);
    expect(store().topics["vr/overview"].read).toBe(true);
    expect(store().topics["vr/overview"].done).toBe(false);
  });
});

describe("markDone", () => {
  it("toggles done independently of read/scrollPct", () => {
    store().recordScroll("vr/overview", 20);
    store().markDone("vr/overview", true);
    expect(store().topics["vr/overview"].done).toBe(true);
    expect(store().topics["vr/overview"].scrollPct).toBe(20);
    store().markDone("vr/overview", false);
    expect(store().topics["vr/overview"].done).toBe(false);
  });
});

describe("setConfidence", () => {
  it("sets and clears a rating", () => {
    store().setConfidence("vr/overview", "solid");
    expect(store().topics["vr/overview"].confidence).toBe("solid");
    store().setConfidence("vr/overview", null);
    expect(store().topics["vr/overview"].confidence).toBeNull();
  });
});

describe("upsert of unknown docId", () => {
  it("creates a full DEFAULT_TOPIC-shaped record", () => {
    store().markDone("physics/waves", true);
    const record = store().topics["physics/waves"];
    expect(Object.keys(record).sort()).toEqual(Object.keys(DEFAULT_TOPIC).sort());
    expect(record.done).toBe(true);
    expect(record.confidence).toBeNull();
    expect(record.scrollPct).toBe(0);
  });
});

describe("moduleSummary", () => {
  it("counts done/total and computes pct", () => {
    store().markDone("vr/overview", true);
    store().recordScroll("vr/inference", 95); // read but not done
    const docs = [docEntry("vr/overview"), docEntry("vr/inference"), docEntry("vr/timing")];
    const summary = moduleSummary(store().topics, docs);
    expect(summary.total).toBe(3);
    expect(summary.done).toBe(1);
    expect(summary.read).toBe(1);
    expect(summary.pct).toBeCloseTo((1 / 3) * 100);
  });

  it("returns pct 0 for an empty module", () => {
    expect(moduleSummary(store().topics, [])).toEqual({
      total: 0,
      done: 0,
      read: 0,
      pct: 0,
    });
  });
});

describe("recentTopics", () => {
  const docs = [
    docEntry("vr/overview"),
    docEntry("vr/inference"),
    docEntry("dm/logic"),
  ];

  it("returns most-recent-first and respects the limit", () => {
    vi.useFakeTimers();
    vi.setSystemTime(1000);
    store().recordVisit("vr/overview");
    vi.setSystemTime(2000);
    store().recordVisit("dm/logic");
    vi.setSystemTime(3000);
    store().recordVisit("vr/inference");
    vi.useRealTimers();

    const recents = recentTopics(store().topics, docs, 2);
    expect(recents.map((d) => d.id)).toEqual(["vr/inference", "dm/logic"]);
  });

  it("ignores never-visited topics and returns [] with no history", () => {
    expect(recentTopics(store().topics, docs)).toEqual([]);
    store().markDone("vr/overview", true); // marked done but never visited
    expect(recentTopics(store().topics, docs)).toEqual([]);
  });
});

describe("persistence", () => {
  afterEach(() => {
    localStorage.clear();
  });

  it("writes state under the ucat-revision-progress key", () => {
    store().markDone("vr/overview", true);
    const raw = localStorage.getItem("ucat-revision-progress");
    expect(raw).toBeTruthy();
    const parsed = JSON.parse(raw!);
    expect(parsed.state.topics["vr/overview"].done).toBe(true);
  });
});

