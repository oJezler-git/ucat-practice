export type Subject = "vr" | "dm" | "qr" | "sjt";

export const ALL_SUBJECTS: Subject[] = ["vr", "dm", "qr", "sjt"];

export const SUBJECT_LABELS: Record<Subject, string> = {
  vr: "Verbal Reasoning",
  dm: "Decision Making",
  qr: "Quantitative Reasoning",
  sjt: "Situational Judgement",
};

export function subjectForTopic(topic: string | null | undefined): Subject | null {
  if (!topic) return null;
  const normalized = topic.trim().toUpperCase();
  if (normalized.startsWith("VR")) return "vr";
  if (normalized.startsWith("DM")) return "dm";
  if (normalized.startsWith("QR")) return "qr";
  if (normalized.startsWith("SJT") || normalized.startsWith("SJ")) return "sjt";
  return null;
}
