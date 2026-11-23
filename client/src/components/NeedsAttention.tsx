import { Link } from "react-router";
import { ScoreRing } from "./ScoreRing";

// Fake data for now. Later this comes from the backend.
const files = [
  { name: "Q4-sales-pitch.pptx", score: 58, mustFix: 3 },
  { name: "Team-offsite-agenda.pdf", score: 71, mustFix: 1 },
];

export function NeedsAttention() {
  return (
    <div className="rounded-[16px] border border-[#E8EAF0] bg-white p-5">
      <h2 className="mb-3 font-bold text-[#111827]">Needs your attention</h2>

      <div className="flex flex-col gap-1">
        {files.map((file) => (
          <div
            key={file.name}
            className={`flex items-center gap-3.5 rounded-xl p-3 ${file.score < 60 ? "bg-[#FEF2F2]" : "bg-[#FFF7E6]"}`}
          >
            <ScoreRing score={file.score} size={44} />
            <div className="flex-1">
              <div className="text-sm font-semibold text-[#111827]">{file.name}</div>
              <div className={`text-[13px] ${file.score < 60 ? "text-[#B91C1C]" : "text-[#B45309]"}`}>
                {file.mustFix} must-fix {file.mustFix === 1 ? "issue" : "issues"}
              </div>
            </div>
            <Link to="/results/1" className="text-sm font-semibold text-[#4338CA]">Fix now →</Link>
          </div>
        ))}
      </div>
    </div>
  );
}