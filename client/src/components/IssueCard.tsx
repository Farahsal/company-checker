import { useState } from "react";
import { ArrowRight, FileText, Sparkles } from "lucide-react";
import type { Issue } from "../mocks/scan";
import { api } from "../lib/api";
export function IssueCard({ issue }: { issue: Issue }) {
  const [fixed, setFixed] = useState(issue.fixed ?? false); // start with what the server saved

  // Tick or untick: update the screen, then save it on the server
  function toggleFixed(checked: boolean) {
    setFixed(checked);
    api.setIssueFixed(issue.id, checked).catch(() => setFixed(!checked)); // undo if saving failed
  }

  return (
    <div className={`flex gap-5 rounded-[16px] border border-[#E8EAF0] bg-white p-5 ${fixed ? "opacity-60" : ""}`}>
      {/* Location tile */}
      <div className="flex h-[90px] w-40 shrink-0 flex-col items-center justify-center gap-1.5 rounded-[10px] border border-[#E8EAF0] bg-[#F5F6FA] text-[13px] font-semibold text-[#4B5563]">
        <FileText className="size-6 text-[#DC2626]" />
        {issue.location}
      </div>

      <div className="flex flex-1 flex-col gap-2.5">
        {/* Title */}
        <div className="flex items-baseline gap-2">
          <h3 className={`text-base font-bold text-[#111827] ${fixed ? "line-through" : ""}`}>{issue.title}</h3>
          <span className="text-xs text-[#6B7280]">
            {issue.ruleId} · {issue.category}
          </span>
        </div>

        {/* Found → Use */}
        {issue.found && (
          <div className="flex items-center gap-2 text-[13px]">
            <span className="rounded-lg bg-[#FEF2F2] px-2.5 py-1 text-[#991B1B]">Found: {issue.found}</span>
            {issue.expected && (
              <>
                <ArrowRight className="size-4 text-[#9CA3AF]" />
                <span className="rounded-lg bg-[#ECFDF3] px-2.5 py-1 text-[#166534]">Use: {issue.expected}</span>
              </>
            )}
          </div>
        )}

        {/* How to fix */}
        {issue.tip && (
          <div className="flex gap-2.5 rounded-xl bg-[#EEF0FF] px-3.5 py-3 text-sm text-[#312E81]">
            <Sparkles className="mt-0.5 size-4.5 shrink-0 text-[#4F46E5]" />
            <span>
              <strong>How to fix:</strong> {issue.tip}
            </span>
          </div>
        )}

        {/* Mark as fixed */}
        <label className="flex cursor-pointer items-center gap-2 self-start text-sm text-[#374151]">
          <input
            type="checkbox"
            checked={fixed}
            onChange={(e) => toggleFixed(e.target.checked)}
            className="size-4.5 accent-[#4F46E5]"
          />
          Mark as fixed
        </label>
      </div>
    </div>
  );
}