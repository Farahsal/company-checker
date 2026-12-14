import { Lightbulb } from "lucide-react";
import type { Mistake } from "../lib/api";

type Props = { mistakes: Mistake[] };

export function CommonMistakes({ mistakes }: Props) {
  const top = mistakes[0]; // the most common one

  return (
    <div className="flex flex-col gap-3 rounded-[16px] border border-[#E8EAF0] bg-white p-5">
      <h2 className="font-bold text-[#111827]">Your most common mistakes</h2>

      {/* No issues found in any file yet */}
      {mistakes.length === 0 && <p className="text-sm text-[#6B7280]">No mistakes found yet.</p>}

      {mistakes.map((m) => (
        <div key={m.rule_id} className="flex items-center justify-between gap-3 text-sm text-[#111827]">
          <span>{m.label}</span>
          <span className="rounded-full bg-[#F1F2F6] px-2.5 py-0.5 text-xs font-semibold text-[#374151]">
            {m.files} {m.files === 1 ? "file" : "files"}
          </span>
        </div>
      ))}

      {/* A tip for the most common mistake (only if it has one) */}
      {top?.tip && (
        <div className="flex gap-2.5 rounded-xl bg-[#EEF0FF] p-3 text-[13px] text-[#3730A3]">
          <Lightbulb className="size-4.5 shrink-0" />
          <span>
            <strong>Tip:</strong> {top.tip}
          </span>
        </div>
      )}
    </div>
  );
}