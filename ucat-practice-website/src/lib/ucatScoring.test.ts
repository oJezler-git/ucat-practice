import { describe, expect, it } from "vitest";
import {
  computeSectionResult,
  convertAccuracyToScaled,
  detectSectionGroups,
  sectionForTopic,
} from "./ucatScoring";

describe("ucatScoring", () => {
  it("maps practice accuracy onto the UCAT cognitive score range", () => {
    expect(convertAccuracyToScaled(0, 10)).toBe(300);
    expect(convertAccuracyToScaled(5, 10)).toBe(600);
    expect(convertAccuracyToScaled(10, 10)).toBe(900);
  });

  it("groups topics by UCAT section prefixes", () => {
    expect(sectionForTopic("VR1 Inference")).toBe("vr");
    expect(sectionForTopic("DM2 Logic puzzles")).toBe("dm");
    expect(sectionForTopic("QR1 Tables")).toBe("qr");
    expect(sectionForTopic("SJT2 Professional judgement")).toBe("sjt");
    expect(sectionForTopic("Other")).toBe("unclassified");
  });

  it("counts skipped attempts as zero-scored attempts", () => {
    const groups = detectSectionGroups([
      { question: { taxonomy: { primary_topic: "VR1 Inference" } }, attempt: { result: "correct" } },
      { question: { taxonomy: { primary_topic: "VR1 Inference" } }, attempt: { result: "skipped" } },
    ]);

    expect(groups.vr.correct).toBe(1);
    expect(groups.vr.total).toBe(2);
  });

  it("uses bands for SJT estimates", () => {
    const result = computeSectionResult(60, 69, "sjt");
    expect(result.scoreKind).toBe("band");
    expect(result.scoreDisplay).toMatch(/^Band /);
  });
});
