export const UCAT_TAXONOMY = {
  "Verbal Reasoning": {
    "VR1. Passage Comprehension": "Identifying stated information and the main point of a passage",
    "VR2. Inference": "Drawing conclusions from written information without outside knowledge",
    "VR3. Author Viewpoint": "Recognising tone, attitude, purpose, and implied claims",
    "VR4. True False Cannot Tell": "Judging statements strictly from the passage evidence",
  },
  "Decision Making": {
    "DM1. Logical Arguments": "Evaluating conclusions, assumptions, and argument strength",
    "DM2. Syllogisms": "Deducing whether conclusions follow from statements",
    "DM3. Logic Puzzles": "Solving rule-based arrangements and constraints",
    "DM4. Venn Diagrams": "Interpreting sets, overlap, and categorical relationships",
    "DM5. Probability and Statistics": "Using basic probability, charts, and statistical evidence",
  },
  "Quantitative Reasoning": {
    "QR1. Tables and Charts": "Extracting and combining numerical information from data displays",
    "QR2. Rates and Ratios": "Working with speed, rates, proportions, percentages, and scaling",
    "QR3. Multi-step Arithmetic": "Carrying out efficient calculations under time pressure",
    "QR4. Estimation": "Approximating, checking reasonableness, and eliminating options",
  },
  "Situational Judgement": {
    "SJT1. Professionalism": "Responding with honesty, integrity, and professional conduct",
    "SJT2. Patient Safety": "Prioritising safe care and escalation when appropriate",
    "SJT3. Teamwork": "Communicating and collaborating effectively with colleagues",
    "SJT4. Ethics and Empathy": "Respecting confidentiality, consent, fairness, and patient perspective",
  },
};

export type UCATSection = keyof typeof UCAT_TAXONOMY;

export type SubjectScope = "all" | "cognitive" | "sjt";

export const SUBJECT_SCOPE_MODULES: Record<SubjectScope, UCATSection[]> = {
  all: ["Verbal Reasoning", "Decision Making", "Quantitative Reasoning", "Situational Judgement"],
  cognitive: ["Verbal Reasoning", "Decision Making", "Quantitative Reasoning"],
  sjt: ["Situational Judgement"],
};
