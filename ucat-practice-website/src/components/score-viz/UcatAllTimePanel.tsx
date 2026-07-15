import { Link } from "react-router-dom";
import {
  SECTION_LABELS,
  computeSectionResult,
  sectionForTopic,
} from "../../lib/ucatScoring";
import type { TopicStat } from "../../types/schema";
import { SectionScoreCard } from "./SectionScoreCard";

interface Props {
  stats: TopicStat[];
}

export function UcatAllTimePanel({ stats }: Props) {
  const groups = {
    vr: { correct: 0, total: 0 },
    dm: { correct: 0, total: 0 },
    qr: { correct: 0, total: 0 },
    sjt: { correct: 0, total: 0 },
  };

  for (const stat of stats) {
    const section = sectionForTopic(stat.topic);
    if (section === "unclassified") continue;
    groups[section].correct += stat.correct;
    groups[section].total += stat.attempts;
  }

  const results = (["vr", "dm", "qr", "sjt"] as const)
    .map((section) =>
      groups[section].total > 0
        ? computeSectionResult(groups[section].correct, groups[section].total, section)
        : null,
    )
    .filter((result): result is NonNullable<typeof result> => result !== null);

  if (results.length === 0) return null;

  return (
    <section className="prog-section card">
      <div className="prog-section-head">
        <h2 className="prog-section-title">UCAT score estimate</h2>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted">All-time - across all sessions</span>
          <Link to="/score-reference" className="text-xs text-muted hover:text-secondary transition-colors underline underline-offset-2 decoration-dotted">
            How is this calculated?
          </Link>
        </div>
      </div>

      <div className="sv-module-grid">
        {results.map((result) => (
          <SectionScoreCard
            key={result.section}
            result={result}
            label={SECTION_LABELS[result.section]}
          />
        ))}
      </div>
    </section>
  );
}
