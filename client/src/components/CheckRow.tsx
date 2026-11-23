import { Link } from "react-router";
import { AlertCircle, ChevronRight } from "lucide-react";
import { ScoreRing } from "./ScoreRing";
import { StatusPill } from "./StatusPill";
import type { Check } from "../mocks/history";

export function CheckRow({ check }: { check: Check }) {
  // Files that couldn't be read look different
  if (check.status === "failed") {
    return (
      <div className="flex items-center gap-4 border-t border-[#F1F2F6] px-5 py-3.5">
        <span className="flex size-11 items-center justify-center rounded-full bg-[#F1F2F6]">
          <AlertCircle className="size-4.5 text-[#6B7280]" />
        </span>
        <div className="flex-1">
          <div className="text-[15px] font-semibold text-[#111827]">{check.name}</div>
          <div className="text-[13px] text-[#6B7280]">
            {check.type} · {check.date} · {check.summary}
          </div>
        </div>
        <Link
          to="/upload"
          className="rounded-[10px] border border-[#D1D5DB] px-3.5 py-2 text-[13px] font-semibold text-[#111827] hover:bg-[#F1F2F6]"
        >
          Try another file
        </Link>
        <span className="rounded-full bg-[#F1F2F6] px-2.5 py-0.5 text-xs font-semibold text-[#374151]">
          Couldn't read
        </span>
      </div>
    );
  }

  return (
    <Link
      to={`/results/${check.id}`}
      className="flex items-center gap-4 border-t border-[#F1F2F6] px-5 py-3.5 hover:bg-[#F5F6FA]"
    >
      <ScoreRing score={check.score ?? 0} size={44} />
      <div className="flex-1">
        <div className="text-[15px] font-semibold text-[#111827]">{check.name}</div>
        <div className="text-[13px] text-[#6B7280]">
          {check.type} · {check.date}
        </div>
      </div>
      <span
        className={`text-[13px] ${
          check.status === "needs_fixes" ? "font-semibold text-[#B91C1C]" : "text-[#6B7280]"
        }`}
      >
        {check.summary}
      </span>
      <StatusPill passed={check.status === "passed"} />
      <ChevronRight className="size-4.5 text-[#9CA3AF]" />
    </Link>
  );
}