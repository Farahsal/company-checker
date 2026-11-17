import { Lightbulb } from "lucide-react";

// Fake data for now. Later this comes from the backend.
const mistakes = [
  { label: "Missing confidential footer", files: 9 },
  { label: "Font not on the approved list", files: 7 },
  { label: "Slides with too many words", files: 6 },
  { label: "Leftover placeholder text", files: 4 },
];

export function CommonMistakes() {
  return (
    <div className="flex flex-col gap-3 rounded-[16px] border border-[#E8EAF0] bg-white p-5">
      <h2 className="font-bold text-[#111827]">Your most common mistakes</h2>

      {mistakes.map((m) => (
        <div key={m.label} className="flex items-center justify-between gap-3 text-sm text-[#111827]">
          <span>{m.label}</span>
          <span className="rounded-full bg-[#F1F2F6] px-2.5 py-0.5 text-xs font-semibold text-[#374151]">
            {m.files} files
          </span>
        </div>
      ))}

      <div className="flex gap-2.5 rounded-xl bg-[#EEF0FF] p-3 text-[13px] text-[#3730A3]">
        <Lightbulb className="size-4.5 shrink-0" />
        Tip: add the footer to your slide master once and it shows on every slide.
      </div>
    </div>
  );
}