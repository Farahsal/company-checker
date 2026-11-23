import { useState } from "react";
import { Link } from "react-router";
import { Download, RotateCw } from "lucide-react";
import { ScoreRing } from "../components/ScoreRing";
import { issues, scan } from "../mocks/scan";

import { IssueCard } from "../components/IssueCard";
import { IssueRow } from "../components/IssueRow";
import type { Severity } from "../mocks/scan";

const SECTIONS: { key: Severity; label: string; dot: string }[] = [
  { key: "must", label: "Must fix", dot: "bg-[#DC2626]" },
  { key: "should", label: "Should fix", dot: "bg-[#F59E0B]" },
  { key: "nice", label: "Nice to have", dot: "bg-[#3B82F6]" },
];
export default function Results() {
  const [filter, setFilter] = useState<"all" | Severity>("all");
  const mustCount = issues.filter((i) => i.severity === "must").length;
  const rulesPassed = scan.categories.reduce((sum, c) => sum + c.passed, 0);
  const rulesTotal = scan.categories.reduce((sum, c) => sum + c.total, 0);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link to="/history" className="text-[13px] font-semibold text-[#4338CA]">
            ← All checks
          </Link>
          <h1 className="mt-2 text-[28px] font-bold text-[#111827]">{scan.fileName}</h1>
          <p className="mt-1 text-sm text-[#6B7280]">{scan.details}</p>
        </div>
        <div className="flex gap-2">
          <button className="flex min-h-11 items-center gap-2 rounded-[10px] border border-[#D1D5DB] bg-white px-4 text-sm font-semibold text-[#111827] hover:bg-[#F1F2F6]">
            <Download className="size-4.5" /> Download report
          </button>
          <Link
            to="/upload"
            className="flex min-h-11 items-center gap-2 rounded-[10px] bg-[#4F46E5] px-4 text-sm font-semibold text-white hover:bg-[#4338CA]"
          >
            <RotateCw className="size-4.5" /> Re-check fixed version
          </Link>
        </div>
      </div>

      {/* Score summary card */}
      <div className="flex flex-wrap items-center gap-8 rounded-[20px] border border-[#E8EAF0] bg-white p-7">
        <ScoreRing score={scan.score} size={148} stroke={14} />

        <div className="flex flex-1 flex-col gap-2.5">
          <span className="self-start rounded-full bg-[#FEF2F2] px-3 py-1 text-[13px] font-bold text-[#B91C1C]">
            Needs fixes
          </span>
          <div className="text-xl font-bold text-[#111827]">Fix {mustCount} issues to pass</div>
          <div className="text-sm text-[#4B5563]">
            Fixing the must-fix issues brings your score to about 88. Everything else is optional polish.
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-3">
          <div className="text-[13px] font-semibold text-[#6B7280]">
            {rulesPassed} of {rulesTotal} rules passed
          </div>
          {scan.categories.map((c) => (
            <div key={c.name}>
              <div className="mb-1 flex justify-between text-[13px]">
                <span className="font-semibold text-[#111827]">{c.name}</span>
                <span className="text-[#6B7280]">
                  {c.passed} of {c.total}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[#F1F2F6]">
                <div
                  className="h-1.5 rounded-full bg-[#4F46E5]"
                  style={{ width: `${(c.passed / c.total) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

            {/* Filter buttons */}
            <div className="flex flex-wrap gap-2">
        {(["all", "must", "should", "nice"] as const).map((key) => {
          const count = key === "all" ? issues.length : issues.filter((i) => i.severity === key).length;
          const label = key === "all" ? "All" : SECTIONS.find((s) => s.key === key)!.label;
          return (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`min-h-10 rounded-full border px-4 text-sm ${
                filter === key
                  ? "border-[#111827] bg-[#111827] font-semibold text-white"
                  : "border-[#E8EAF0] bg-white font-medium text-[#111827] hover:bg-[#F1F2F6]"
              }`}
            >
              {label} · {count}
            </button>
          );
        })}
      </div>

      {/* One section per severity */}
      {SECTIONS.filter((s) => filter === "all" || filter === s.key).map((section) => {
        const list = issues.filter((i) => i.severity === section.key);
        return (
          <div key={section.key} className="flex flex-col gap-3">
            <h2 className="flex items-center gap-2 font-bold text-[#111827]">
              <span className={`size-2.5 rounded-full ${section.dot}`} />
              {section.label} · {list.length}
            </h2>

            {section.key === "must" ? (
              list.map((issue) => <IssueCard key={issue.id} issue={issue} />)
            ) : (
              <div className="overflow-hidden rounded-[16px] border border-[#E8EAF0] bg-white">
                {list.map((issue) => (
                  <IssueRow key={issue.id} issue={issue} />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}