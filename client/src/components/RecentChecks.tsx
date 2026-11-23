import { ChevronRight } from "lucide-react";
import { ScoreRing } from "./ScoreRing";
import { StatusPill } from "./StatusPill";
import { Link } from "react-router";
// Fake data for now. Later this comes from the backend.
const checks = [
  { name: "Q4-sales-pitch.pptx", score: 58, date: "Today", passed: false },
  { name: "Brand-guidelines-v2.pdf", score: 94, date: "Yesterday", passed: true },
  { name: "Client-proposal-Acme.pptx", score: 86, date: "7 Nov", passed: true },
  { name: "Team-offsite-agenda.pdf", score: 71, date: "6 Nov", passed: false },
  { name: "Investor-update-Oct.pptx", score: 90, date: "5 Nov", passed: true },
];

export function RecentChecks() {
  return (
    <div className="mt-6 rounded-[16px] border border-[#E8EAF0] bg-white p-5">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-bold text-[#111827]">Recent checks</h2>
        <span className="text-sm font-semibold text-[#4338CA]">See all</span>
      </div>

      {checks.map((check) => (
        <div
          key={check.name}
          className="flex items-center gap-3.5 border-t border-[#F1F2F6] px-1 py-3 hover:bg-[#F5F6FA]"
        >
          <ScoreRing score={check.score} />
          <Link to="/history" className="text-sm font-semibold text-[#4338CA]">See all</Link>
          <span className="text-[13px] text-[#6B7280]">{check.date}</span>
          <StatusPill passed={check.passed} />
          <ChevronRight className="size-4.5 text-[#9CA3AF]" />
        </div>
      ))}
    </div>
  );
}