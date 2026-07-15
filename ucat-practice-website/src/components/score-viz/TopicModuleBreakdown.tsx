import { SECTION_LABELS, sectionForTopic } from "../../lib/ucatScoring";
import type { Attempt, Question } from "../../types/schema";

interface ReviewItem {
  question: Question;
  attempt: Attempt;
}

interface TopicStats {
  topic: string;
  correct: number;
  total: number;
}

interface SectionTopics {
  label: string;
  topics: TopicStats[];
}

function collectSectionTopics(
  items: ReviewItem[],
  target: "vr" | "dm" | "qr" | "sjt",
): TopicStats[] {
  const map = new Map<string, TopicStats>();
  for (const { question, attempt } of items) {
    const topic = question.taxonomy.primary_topic;
    const section = sectionForTopic(topic);
    if (section !== target) continue;
    const entry = map.get(topic) ?? { topic, correct: 0, total: 0 };
    entry.total++;
    if (attempt.result === "correct") entry.correct++;
    map.set(topic, entry);
  }
  return [...map.values()].sort((a, b) => a.correct / a.total - b.correct / b.total);
}

interface TopicModuleBreakdownProps {
  items: ReviewItem[];
}

export function TopicModuleBreakdown({ items }: TopicModuleBreakdownProps) {
  const groups: SectionTopics[] = (["vr", "dm", "qr", "sjt"] as const)
    .map((section) => ({
      label: SECTION_LABELS[section],
      topics: collectSectionTopics(items, section),
    }))
    .filter((group) => group.topics.length > 0);

  if (groups.length === 0) return null;

  return (
    <div className="sv-breakdown">
      <div className="sv-breakdown-title">Topic breakdown</div>
      {groups.map((group) => {
        const weakest = group.topics.reduce((weak, topic) =>
          topic.correct / topic.total < weak.correct / weak.total ? topic : weak,
        );
        return (
          <div key={group.label} className="sv-module-group">
            <div className="sv-module-group-label">{group.label}</div>
            {group.topics.map((topic) => {
              const pct = topic.total > 0 ? Math.round((topic.correct / topic.total) * 100) : 0;
              const isWeak = topic === weakest && topic.total > 0 && pct < 70;
              const barColor = pct >= 70 ? "green" : pct >= 40 ? "amber" : "red";
              return (
                <div key={topic.topic}>
                  <div className="sv-topic-row">
                    <span className={`sv-topic-name${isWeak ? " sv-topic-name--weak" : ""}`}>
                      {topic.topic}{isWeak ? " *" : ""}
                    </span>
                    <span className="sv-topic-stat">
                      {topic.correct}/{topic.total} ({pct}%)
                    </span>
                  </div>
                  <div className="sv-topic-bar">
                    <div
                      className={`sv-topic-bar-fill sv-topic-bar-fill--${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
