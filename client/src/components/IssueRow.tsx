import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Issue } from "../mocks/scan";

export function IssueRow({ issue }: { issue: Issue }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-t border-[#F1F2F6] first:border-t-0">
      <button
        onClick={() => setOpen(!open)}
        className="flex min-h-15 w-full items-center gap-3 px-5 py-3 text-left hover:bg-[#F5F6FA]"
      >
        <span className="flex-1 text-[15px] font-semibold text-[#111827]">{issue.title}</span>
        {issue.found && (
          <span className="text-[13px] text-[#6B7280]">
            {issue.found}
            {issue.expected && ` → ${issue.expected}`}
          </span>
        )}
        <span className="rounded-full bg-[#F1F2F6] px-2.5 py-0.5 text-xs font-semibold text-[#374151]">
          {issue.location}
        </span>
        <ChevronDown className={`size-4.5 text-[#9CA3AF] transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="px-5 pb-4 text-sm text-[#4B5563]">
          {issue.tip ?? `Rule ${issue.ruleId} (${issue.category}). Fix this in your file and re-check it.`}
        </div>
      )}
    </div>
  );
}