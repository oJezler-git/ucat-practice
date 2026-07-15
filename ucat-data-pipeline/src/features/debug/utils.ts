import { getPaperPrefix } from "../../lib/answer-parser";
import { Question } from "../../lib/question-segmenter";
import { SubjectScope } from "../../lib/taxonomy";

export type { SubjectScope };

export function downloadJson(payload: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function safeFileStem(input: string): string {
  return input.replace(/\.pdf$/i, "").replace(/[^\w.-]+/g, "-");
}

export function normalizePaperPrefix(filename: string): string {
  return getPaperPrefix(filename)
    .replace(/[_\s-]+/g, "")
    .toLowerCase();
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function applyAnswerMapping(
  questions: Question[],
  answerMapping: Record<string, string>,
): Question[] {
  return questions.map((question) => ({
    ...question,
    correctAnswer: answerMapping[question.number] ?? question.correctAnswer,
  }));
}

export function isInScopeForClassification(
  question: Question,
  scope: SubjectScope = "cognitive",
): boolean {
  if (scope === "all") {
    return true;
  }

  const combined =
    `${question.subject ?? ""} ${question.section ?? ""} ${question.part ?? ""}`.toLowerCase();
  const isSjt =
    /\bsj(t)?\b/.test(combined) ||
    combined.includes("situational") ||
    combined.includes("judgement") ||
    combined.includes("judgment");

  return scope === "sjt" ? isSjt : !isSjt;
}

export function truncateText(value: string, length: number): string {
  if (value.length <= length) return value;
  return `${value.slice(0, Math.max(0, length - 1))}...`;
}
