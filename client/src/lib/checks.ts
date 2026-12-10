import type { ServerScanSummary } from "./api";
import type { Check } from "../mocks/history";

// Turn one check from the server into a row for History / Recent checks
export function toCheck(s: ServerScanSummary): Check {
  const date = new Date(s.created_at.replace(" ", "T") + "Z"); // server time is UTC
  const daysAgo = (Date.now() - date.getTime()) / (1000 * 60 * 60 * 24);

  return {
    id: s.id,
    name: s.file_name,
    type: s.file_type === "pptx" ? "PowerPoint" : "PDF",
    date: niceDate(date),
    thisWeek: daysAgo < 7,
    status: s.status !== "done" ? "failed" : s.passed ? "passed" : "needs_fixes",
    score: s.score ?? undefined,
    summary: summaryOf(s),
  };
}

// "Today, 14:32" / "Yesterday" / "3 Dec"
function niceDate(date: Date) {
  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();
  if (date.toDateString() === today) {
    return "Today, " + date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  }
  if (date.toDateString() === yesterday) return "Yesterday";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

// "3 must-fix" / "2 small tips" / "No issues"
function summaryOf(s: ServerScanSummary) {
  if (s.status === "processing") return "Not checked yet";
  if (s.status === "failed") return "Couldn't read this file";
  if (s.must_count > 0) return `${s.must_count} must-fix`;
  const tips = s.issue_count;
  if (tips > 0) return `${tips} small ${tips === 1 ? "tip" : "tips"}`;
  return "No issues";
}