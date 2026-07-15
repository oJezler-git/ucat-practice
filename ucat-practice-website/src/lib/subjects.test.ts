import { describe, it, expect } from "vitest";
import { subjectForTopic } from "./subjects";

describe("subjectForTopic", () => {
  it("classifies verbal reasoning topics", () => {
    expect(subjectForTopic("VR1. Passage comprehension")).toBe("vr");
  });

  it("classifies decision making topics", () => {
    expect(subjectForTopic("DM1. Logic and arguments")).toBe("dm");
  });

  it("classifies quantitative reasoning topics", () => {
    expect(subjectForTopic("QR1. Arithmetic and rates")).toBe("qr");
  });

  it("classifies situational judgement topics", () => {
    expect(subjectForTopic("SJT1. Professional judgement")).toBe("sjt");
    expect(subjectForTopic("SJ1. Professional judgement")).toBe("sjt");
  });

  it("returns null for unrecognised prefixes", () => {
    expect(subjectForTopic("Unclassified topic")).toBeNull();
  });

  it("returns null for null/undefined/empty input", () => {
    expect(subjectForTopic(null)).toBeNull();
    expect(subjectForTopic(undefined)).toBeNull();
    expect(subjectForTopic("")).toBeNull();
  });
});
