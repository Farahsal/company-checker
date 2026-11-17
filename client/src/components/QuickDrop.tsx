import { Upload } from "lucide-react";

export function QuickDrop() {
  return (
    <label className="mt-6 flex cursor-pointer flex-wrap items-center gap-5 rounded-[16px] border-2 border-dashed border-[#C7CBF5] bg-[#FAFAFF] p-7 hover:bg-[#EEF0FF]">
      <div className="flex size-14 items-center justify-center rounded-[16px] bg-[#EEF0FF]">
        <Upload className="size-6 text-[#4F46E5]" />
      </div>

      <div className="flex-1">
        <div className="text-lg font-bold text-[#111827]">Drop a file to check it now</div>
        <div className="mt-0.5 text-sm text-[#6B7280]">
          PowerPoint (.pptx) or PDF, up to 25 MB. Results in about 10 seconds.
        </div>
      </div>

      <span className="rounded-[10px] bg-[#4F46E5] px-5 py-3 text-sm font-semibold text-white">
        Choose file
      </span>

      <input type="file" accept=".pptx,.pdf" className="hidden" />
    </label>
  );
}