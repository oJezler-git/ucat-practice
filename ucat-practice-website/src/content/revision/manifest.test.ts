import { describe, expect, it } from "vitest";
import { findRevisionDoc, revisionDocs, revisionModules } from "./manifest";

describe("revision manifest", () => {
  it("loads docs sorted by module and topic order", () => {
    expect(revisionDocs.map((doc) => doc.id)).toEqual([
      "vr/overview",
      "dm/overview",
      "qr/overview",
      "sjt/overview",
    ]);
  });

  it("groups docs into module sidebars", () => {
    const moduleCounts = Object.fromEntries(
      revisionModules.map((module) => [module.slug, module.docs.length]),
    );

    expect(moduleCounts).toEqual({ vr: 1, dm: 1, qr: 1, sjt: 1 });
  });

  it("finds docs by route params and returns undefined for missing pages", () => {
    expect(findRevisionDoc("vr", "overview")?.meta.title).toBe("Verbal Reasoning Overview");
    expect(findRevisionDoc("vr", "not-real")).toBeUndefined();
    expect(findRevisionDoc(undefined, "overview")).toBeUndefined();
  });

  it("does not expose duplicate route ids", () => {
    const ids = revisionDocs.map((doc) => doc.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
