import { Link } from "react-router";
import { ChevronRight } from "lucide-react";
import { ScoreRing } from "./ScoreRing";
import { StatusPill } from "./StatusPill";
import type { Check } from "../mocks/history";

type Props = { checks: Check[] };

export function RecentChecks({ checks }: Props) {
  return (
    <div className="mt-6 rounded-[16px] border border-[#E8EAF0] bg-white p-5">
      {/* Heading row */}
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-bold text-[#111827]">Recent checks</h2>
        <Link to="/history" className="text-sm font-semibold text-[#4338CA]">
          See all
        </Link>
      </div>

      {/* Nothing checked yet */}
      {checks.length === 0 && <p className="py-3 text-sm text-[#6B7280]">No checks yet.</p>}

      {/* One row per file */}
      {checks.map((check) => (
        <Link
          key={check.id}
          to={`/results/${check.id}`}
          className="flex items-center gap-3.5 border-t border-[#F1F2F6] px-1 py-3 hover:bg-[#F5F6FA]"
        >
          <ScoreRing score={check.score ?? 0} />
          <span className="flex-1 text-sm font-semibold text-[#111827]">{check.name}</span>
          <span className="text-[13px] text-[#6B7280]">{check.date}</span>
          <StatusPill passed={check.status === "passed"} />
          <ChevronRight className="size-4.5 text-[#9CA3AF]" />
        </Link>
      ))}
    </div>
  );
}