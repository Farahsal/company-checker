import { Link } from "react-router";
import { ScoreRing } from "./ScoreRing";
import type { Check } from "../mocks/history";

type Props = { checks: Check[] };

export function NeedsAttention({ checks }: Props) {
  return (
    <div className="rounded-[16px] border border-[#E8EAF0] bg-white p-5">
      <h2 className="mb-3 font-bold text-[#111827]">Needs your attention</h2>

      {/* Everything passed */}
      {checks.length === 0 && (
        <p className="text-sm text-[#15803D]">🎉 Nothing to fix. All your recent files passed.</p>
      )}

      <div className="flex flex-col gap-1">
        {checks.map((check) => {
          const low = (check.score ?? 0) < 60; // very low scores get a red background
          return (
            <div
              key={check.id}
              className={`flex items-center gap-3.5 rounded-xl p-3 ${low ? "bg-[#FEF2F2]" : "bg-[#FFF7E6]"}`}
            >
              <ScoreRing score={check.score ?? 0} size={44} />
              <div className="flex-1">
                <div className="text-sm font-semibold text-[#111827]">{check.name}</div>
                <div className={`text-[13px] ${low ? "text-[#B91C1C]" : "text-[#B45309]"}`}>{check.summary}</div>
              </div>
              <Link to={`/results/${check.id}`} className="text-sm font-semibold text-[#4338CA]">
                Fix now →
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}