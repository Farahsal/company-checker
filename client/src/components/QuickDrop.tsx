import { useState } from "react";
import { useNavigate } from "react-router";
import { Upload } from "lucide-react";
import { api } from "../lib/api";
import { fileProblem } from "../lib/files";

export function QuickDrop() {
  const navigate = useNavigate();
  const [dragging, setDragging] = useState(false);   // is a file being dragged over the box?
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  // Check the file, upload it, and open its results
  async function checkFile(file: File) {
    const problem = fileProblem(file);
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    setUploading(true);
    try {
      const { id } = await api.uploadScan(file);
      navigate(`/results/${id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
      setUploading(false);
    }
  }

  return (
    <div className="mt-6">
      <label
        onDragOver={(e) => {
          e.preventDefault(); // without this, the browser opens the file instead
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const dropped = e.dataTransfer.files[0];
          if (dropped) checkFile(dropped);
        }}
        className={`flex cursor-pointer flex-wrap items-center gap-5 rounded-[16px] border-2 border-dashed p-7 hover:bg-[#EEF0FF] ${
          dragging ? "border-[#4F46E5] bg-[#EEF0FF]" : "border-[#C7CBF5] bg-[#FAFAFF]"
        }`}
      >
        <div className="flex size-14 items-center justify-center rounded-[16px] bg-[#EEF0FF]">
          <Upload className="size-6 text-[#4F46E5]" />
        </div>

        <div className="flex-1">
          <div className="text-lg font-bold text-[#111827]">
            {uploading ? "Checking your file…" : dragging ? "Drop it here" : "Drop a file to check it now"}
          </div>
          <div className="mt-0.5 text-sm text-[#6B7280]">
            PowerPoint (.pptx) or PDF, up to 25 MB. Results in about 10 seconds.
          </div>
        </div>

        <span className="rounded-[10px] bg-[#4F46E5] px-5 py-3 text-sm font-semibold text-white">
          {uploading ? "Uploading…" : "Choose file"}
        </span>

        <input
          type="file"
          accept=".pptx,.pdf"
          className="hidden"
          disabled={uploading}
          onChange={(e) => {
            const chosen = e.target.files?.[0];
            if (chosen) checkFile(chosen);
          }}
        />
      </label>

      {/* Error message (only shows when there is one) */}
      {error && <div className="mt-3 rounded-xl bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]">{error}</div>}
    </div>
  );
}