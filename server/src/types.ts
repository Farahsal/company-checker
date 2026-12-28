// The shapes of data used across the app

export type Severity = "must" | "should" | "nice";

// One problem found in a file (Results page)
export type Issue = {
  id: number;
  ruleId: string;
  title: string;
  category: string;
  severity: Severity;
  location: string;
  found?: string;
  expected?: string;
  tip?: string;
  fixed?: boolean;
};

// One checked file in a list (History, Home)
export type Check = {
  id: number;
  name: string;
  type: "PowerPoint" | "PDF";
  date: string;
  thisWeek: boolean;
  status: "passed" | "needs_fixes" | "failed";
  score?: number; // files that couldn't be checked have no score
  summary: string;
};

// What a custom rule looks for
export type CheckType = "must_not_contain" | "must_contain" | "every_slide";

// One rule on the Brand & rules page
export type Rule = {
  id: string;
  category: "Branding" | "Content" | "Legal" | "Layout";
  name: string;
  description: string;
  severity: Severity;
  enabled: boolean;
  custom?: boolean;
  check?: { type: CheckType; text: string };
};