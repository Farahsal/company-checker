import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Download, RotateCw, Trash2 } from "lucide-react";
import { ScoreRing } from "../components/ScoreRing";
import { IssueCard } from "../components/IssueCard";
import { IssueRow } from "../components/IssueRow";
import { api, type ServerScan } from "../lib/api";
import type { Issue, Rule, Severity } from "../types";
import { isBuilt } from "../lib/rules";
const SECTIONS: { key: Severity; label: string; dot: string }[] = [
  { key: "must", label: "Must fix", dot: "bg-[#DC2626]" },
  { key: "should", label: "Should fix", dot: "bg-[#F59E0B]" },
  { key: "nice", label: "Nice to have", dot: "bg-[#3B82F6]" },
];

const CATEGORY_NAMES = ["Branding", "Content", "Legal", "Layout"];

export default function Results() {
  const { id } = useParams(); // the number in the address, e.g. /results/5 → "5"
  const navigate = useNavigate(); 

  // Things this page remembers:
  const [scan, setScan] = useState<ServerScan | null>(null); // the check from the server
  const [rules, setRules] = useState<Rule[]>([]);            // all rules (for the category bars)
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | Severity>("all");

  // Load the check (and the rules) when the page opens, or when the id changes
  useEffect(() => {
    setLoading(true);
    setError("");
    Promise.all([api.getScan(Number(id)), api.getRules()])
      .then(([scanData, rulesData]) => {
        setScan(scanData);
        setRules(rulesData);
      })
      .catch(() => setError("Couldn't load this check. Is the server running?"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-[#6B7280]">Loading results…</p>;
  if (error || !scan) return <p className="text-[#991B1B]">{error || "Check not found."}</p>;

  // The file couldn't be read (for example a scanned PDF with no real text)
  if (scan.status === "failed") {
    return (
      <div className="flex flex-col gap-4">
        <Link to="/history" className="text-[13px] font-semibold text-[#4338CA]">
          ← All checks
        </Link>
        <h1 className="text-[28px] font-bold text-[#111827]">{scan.file_name}</h1>
        <div className="rounded-[16px] border border-[#E8EAF0] bg-white p-6 text-[#374151]">
          <p className="font-semibold text-[#111827]">We couldn't read this file.</p>
          <p className="mt-1 text-sm">
            If it's a scanned PDF (photos of pages), there's no text to check. Try exporting it again from
            PowerPoint, Word or Google Slides.
          </p>
        </div>
      </div>
    );
  }
  async function deleteCheck() {
    if (!scan) return;
    const sure = window.confirm(`Delete "${scan.file_name}"? This can't be undone.`);
    if (!sure) return;
    try {
      await api.deleteScan(scan.id);
      navigate("/history");
    } catch {
      setError("Couldn't delete this check. Is the server running?");
    }
  }     
  // Find a rule's category (Branding, Content…) from its id, e.g. "BR-01"
  function categoryOf(ruleId: string) {
    return rules.find((r) => r.id === ruleId)?.category ?? "Other";
  }

  // Turn the server's issues into the shape IssueCard and IssueRow expect
  const issues: Issue[] = scan.issues.map((i) => ({
    id: i.id,
    ruleId: i.rule_id,
    title: i.title,
    category: categoryOf(i.rule_id),
    severity: i.severity,
    location: i.location,
    found: i.found ?? undefined,       // null → undefined
    expected: i.expected ?? undefined,
    tip: i.tip ?? undefined,
    fixed: i.fixed === 1,
  }));

  // Category bars: a rule "passed" if it's turned on and has no issue
  const failedRuleIds = issues.map((i) => i.ruleId);
  const categories = CATEGORY_NAMES.map((name) => {
    const enabled = rules.filter((r) => r.category === name && r.enabled && isBuilt(r)); // only rules that really check
    const passed = enabled.filter((r) => !failedRuleIds.includes(r.id)).length;
    return { name, passed, total: enabled.length };
  });
  const rulesPassed = categories.reduce((sum, c) => sum + c.passed, 0);
  const rulesTotal = categories.reduce((sum, c) => sum + c.total, 0);

  const mustCount = issues.filter((i) => i.severity === "must").length;
  const score = scan.score ?? 0;
  const passed = scan.passed === 1;

  // "PowerPoint · checked 10 Dec at 14:32"
  const date = new Date(scan.created_at.replace(" ", "T") + "Z"); // the server saves time in UTC
  const details = `${scan.file_type === "pptx" ? "PowerPoint" : "PDF"} · checked ${date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  })} at ${date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link to="/history" className="text-[13px] font-semibold text-[#4338CA]">
            ← All checks
          </Link>
          <h1 className="mt-2 text-[28px] font-bold text-[#111827]">{scan.file_name}</h1>
          <p className="mt-1 text-sm text-[#6B7280]">{details}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={deleteCheck}
            className="flex min-h-11 items-center gap-2 rounded-[10px] border border-[#FECACA] bg-white px-4 text-sm font-semibold text-[#B91C1C] hover:bg-[#FEF2F2]"
          >
            <Trash2 className="size-4.5" /> Delete
          </button>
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
        <ScoreRing score={score} size={148} stroke={14} />

        <div className="flex flex-1 flex-col gap-2.5">
          {passed ? (
            <span className="self-start rounded-full bg-pass-bg px-3 py-1 text-[13px] font-bold text-pass-text">
              Ready to share
            </span>
          ) : (
            <span className="self-start rounded-full bg-[#FEF2F2] px-3 py-1 text-[13px] font-bold text-[#B91C1C]">
              Needs fixes
            </span>
          )}
          <div className="text-xl font-bold text-[#111827]">
            {passed
              ? "This file follows your brand rules"
              : mustCount > 0
                ? `Fix ${mustCount} must-fix ${mustCount === 1 ? "issue" : "issues"} to pass`
                : "Fix a few more issues to reach 80"}
          </div>
          <div className="text-sm text-[#4B5563]">
            You need a score of 80 or more and no must-fix issues to pass.
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-3">
          <div className="text-[13px] font-semibold text-[#6B7280]">
            {rulesPassed} of {rulesTotal} rules passed
          </div>
          {categories.map((c) => (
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
                  style={{ width: `${c.total ? (c.passed / c.total) * 100 : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* No issues at all */}
      {issues.length === 0 && (
        <div className="rounded-[16px] border border-[#E8EAF0] bg-white p-8 text-center font-semibold text-[#15803D]">
          🎉 No issues found. Nice work!
        </div>
      )}

      {/* Filter buttons */}
      {issues.length > 0 && (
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
      )}

      {/* One section per severity (empty sections are hidden) */}
      {SECTIONS.filter((s) => filter === "all" || filter === s.key).map((section) => {
        const list = issues.filter((i) => i.severity === section.key);
        if (list.length === 0) return null;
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