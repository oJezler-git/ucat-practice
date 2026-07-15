import {
  SECTION_LABELS,
  computeSectionResult,
  detectSectionGroups,
} from "../../lib/ucatScoring";
import type { Attempt, Question } from "../../types/schema";
import { AccuracyHistoryChart } from "./AccuracyHistoryChart";
import { SectionScoreCard } from "./SectionScoreCard";
import { TopicModuleBreakdown } from "./TopicModuleBreakdown";

export interface ReviewItem {
  question: Question;
  attempt: Attempt;
}

interface UcatScorePanelProps {
  items: ReviewItem[];
}

export function UcatScorePanel({ items }: UcatScorePanelProps) {
  const groups = detectSectionGroups(items);
  const results = (["vr", "dm", "qr", "sjt"] as const)
    .map((section) =>
      groups[section].total > 0
        ? computeSectionResult(groups[section].correct, groups[section].total, section)
        : null,
    )
    .filter((result): result is NonNullable<typeof result> => result !== null);

  if (results.length === 0) {
    return null;
  }

  const attempted = items.filter((item) => item.attempt.result !== "skipped");
  const correct = attempted.filter((item) => item.attempt.result === "correct");
  const currentAccuracy = attempted.length > 0 ? correct.length / attempted.length : 0;

  return (
    <div className="sv-panel">
      <div className="sv-module-grid">
        {results.map((result) => (
          <SectionScoreCard
            key={result.section}
            result={result}
            label={SECTION_LABELS[result.section]}
          />
        ))}
      </div>

      <TopicModuleBreakdown items={items} />

      <AccuracyHistoryChart currentAccuracy={currentAccuracy} />
    </div>
  );
}
