export type UcatSection = "vr" | "dm" | "qr" | "sjt";

export type ScoreKind = "scaled" | "band";

export interface ScoreBand {
  label: string;
  color: "red" | "amber" | "amber-hi" | "green" | "teal" | "strong";
  min: number;
  max: number;
}

export interface Benchmark {
  label: string;
  value: number;
  isHighConfidence: boolean;
}

export interface SectionResult {
  section: UcatSection;
  scoreKind: ScoreKind;
  correct: number;
  total: number;
  rawDenominator: number;
  extrapolatedRaw: number;
  scaled: number;
  scaledLow: number;
  scaledHigh: number;
  band: ScoreBand;
  scoreDisplay: string;
  scoreRangeDisplay: string;
  rawDisplay: string;
  isLowSample: boolean;
  isEstimate: boolean;
}

export interface SectionGroup {
  correct: number;
  total: number;
}

export const SECTION_LABELS: Record<UcatSection, string> = {
  vr: "Verbal Reasoning",
  dm: "Decision Making",
  qr: "Quantitative Reasoning",
  sjt: "Situational Judgement",
};

const RAW_DENOMINATORS: Record<UcatSection, number> = {
  vr: 44,
  dm: 35,
  qr: 36,
  sjt: 69,
};

export const SCORE_BANDS: ScoreBand[] = [
  { label: "Developing", color: "red", min: 300, max: 520 },
  { label: "Around average", color: "amber", min: 520, max: 630 },
  { label: "Above average", color: "amber-hi", min: 630, max: 700 },
  { label: "Strong", color: "green", min: 700, max: 740 },
  { label: "Very strong", color: "teal", min: 740, max: 820 },
  { label: "Exceptional", color: "strong", min: 820, max: 900 },
];

// 2025 official UCAT statistics are the best stable benchmark currently baked in:
// mean section scores were VR 602, DM 628, QR 661, and the total-score 9th decile
// was 2220. Raw-to-scaled conversions are not published, so app scores remain
// practice estimates rather than claims about a real UCAT result.
export const BENCHMARKS: Benchmark[] = [
  { label: "VR 2025 mean", value: 602, isHighConfidence: true },
  { label: "DM 2025 mean", value: 628, isHighConfidence: true },
  { label: "QR 2025 mean", value: 661, isHighConfidence: true },
  { label: "700 marker", value: 700, isHighConfidence: false },
  { label: "800 marker", value: 800, isHighConfidence: false },
];

export function convertAccuracyToScaled(
  correct: number,
  total: number,
): number {
  if (total <= 0) return 300;
  const accuracy = Math.max(0, Math.min(1, correct / total));
  return Math.round((300 + accuracy * 600) / 10) * 10;
}

export function extrapolateRaw(
  correct: number,
  total: number,
  section: UcatSection,
): number {
  if (total <= 0) return 0;
  return Math.round((correct / total) * RAW_DENOMINATORS[section]);
}

export function getScoreBand(scaled: number): ScoreBand {
  for (const band of SCORE_BANDS) {
    if (scaled >= band.min && (band.max === 900 ? scaled <= band.max : scaled < band.max)) {
      return band;
    }
  }
  return SCORE_BANDS[0];
}

export function wilsonInterval(correct: number, total: number): [number, number] {
  if (total === 0) return [0, 1];
  const z = 1.28;
  const p = correct / total;
  const z2 = z * z;
  const n = total;
  const centre = (p + z2 / (2 * n)) / (1 + z2 / n);
  const margin = (z / (1 + z2 / n)) * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n));
  return [Math.max(0, centre - margin), Math.min(1, centre + margin)];
}

function sjtBandForAccuracy(accuracy: number): 1 | 2 | 3 | 4 {
  if (accuracy >= 0.8) return 1;
  if (accuracy >= 0.65) return 2;
  if (accuracy >= 0.45) return 3;
  return 4;
}

function bandToScaledProxy(band: 1 | 2 | 3 | 4): number {
  return { 1: 850, 2: 700, 3: 520, 4: 350 }[band];
}

export function computeSectionResult(
  correct: number,
  total: number,
  section: UcatSection,
): SectionResult {
  const [pLow, pHigh] = wilsonInterval(correct, total);
  const denominator = RAW_DENOMINATORS[section];
  const rawMid = extrapolateRaw(correct, total, section);
  const rawLow = Math.round(pLow * denominator);
  const rawHigh = Math.round(pHigh * denominator);

  if (section === "sjt") {
    const accuracy = total > 0 ? correct / total : 0;
    const lowBand = sjtBandForAccuracy(pHigh);
    const highBand = sjtBandForAccuracy(pLow);
    const band = sjtBandForAccuracy(accuracy);
    const scaled = bandToScaledProxy(band);

    return {
      section,
      scoreKind: "band",
      correct,
      total,
      rawDenominator: denominator,
      extrapolatedRaw: rawMid,
      scaled,
      scaledLow: bandToScaledProxy(highBand),
      scaledHigh: bandToScaledProxy(lowBand),
      band: getScoreBand(scaled),
      scoreDisplay: `Band ${band}`,
      scoreRangeDisplay: lowBand === highBand ? `Band ${band}` : `Band ${lowBand}-${highBand}`,
      rawDisplay: `~${rawMid}/${denominator} raw`,
      isLowSample: total < 10,
      isEstimate: true,
    };
  }

  const scaled = convertAccuracyToScaled(correct, total);
  const scaledLow = convertAccuracyToScaled(rawLow, denominator);
  const scaledHigh = convertAccuracyToScaled(rawHigh, denominator);

  return {
    section,
    scoreKind: "scaled",
    correct,
    total,
    rawDenominator: denominator,
    extrapolatedRaw: rawMid,
    scaled,
    scaledLow,
    scaledHigh,
    band: getScoreBand(scaled),
    scoreDisplay: String(scaled),
    scoreRangeDisplay: `${scaledLow}-${scaledHigh}`,
    rawDisplay: `~${rawMid}/${denominator} raw`,
    isLowSample: total < 10,
    isEstimate: true,
  };
}

export function sectionForTopic(
  topic: string | null | undefined,
): UcatSection | "unclassified" {
  if (!topic) return "unclassified";
  const normalized = topic.trim().toUpperCase();
  if (normalized.startsWith("VR")) return "vr";
  if (normalized.startsWith("DM")) return "dm";
  if (normalized.startsWith("QR")) return "qr";
  if (normalized.startsWith("SJT") || normalized.startsWith("SJ")) return "sjt";
  return "unclassified";
}

interface ScoredItem {
  question: { taxonomy: { primary_topic: string } };
  attempt: { result: "correct" | "incorrect" | "skipped" };
}

export function detectSectionGroups(items: ScoredItem[]): Record<UcatSection, SectionGroup> {
  const groups: Record<UcatSection, SectionGroup> = {
    vr: { correct: 0, total: 0 },
    dm: { correct: 0, total: 0 },
    qr: { correct: 0, total: 0 },
    sjt: { correct: 0, total: 0 },
  };

  for (const item of items) {
    const section = sectionForTopic(item.question.taxonomy.primary_topic);
    if (section === "unclassified") continue;
    groups[section].total++;
    if (item.attempt.result === "correct") groups[section].correct++;
  }

  return groups;
}

export function gapToNextBenchmark(scaled: number): { benchmark: Benchmark; gap: number } | null {
  const above = BENCHMARKS.filter((b) => b.value > scaled).sort((a, b) => a.value - b.value);
  if (above.length === 0) return null;
  const next = above[0];
  return { benchmark: next, gap: Math.round((next.value - scaled) * 100) / 100 };
}
