import { useState } from "react";
import { ArrowRight, Upload as UploadIcon, X } from "lucide-react";
import { api } from "../lib/api";

const CATEGORIES = ["Branding", "Content", "Legal", "Layout"];
const MAX_MB = 25;

export default function Upload() {
  // Things this page remembers:
  const [file, setFile] = useState<File | null>(null);      // the chosen file
  const [error, setError] = useState("");                    // an error message
  const [checked, setChecked] = useState<string[]>(CATEGORIES); // ticked categories
  const [uploading, setUploading] = useState(false);
  const [uploadedId, setUploadedId] = useState<number | null>(null);
  // Runs when a file is chosen or dropped
  function pickFile(f: File) {
    const ext = f.name.split(".").pop()?.toLowerCase();
    if (ext !== "pptx" && ext !== "pdf") {
      setError(`"${f.name}" can't be checked. Please choose a .pptx or .pdf file.`);
      setFile(null);
      return;
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      setError(`"${f.name}" is over ${MAX_MB} MB. Please choose a smaller file.`);
      setFile(null);
      return;
    }
    setError("");
    setFile(f);
  }

  // Tick or untick a category
  function toggle(category: string) {
    if (checked.includes(category)) {
      setChecked(checked.filter((c) => c !== category));
    } else {
      setChecked([...checked, category]);
    }
  }
  // Send the file to the server
  async function startCheck() {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const { id } = await api.uploadScan(file);
      setUploadedId(id);
      setFile(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[28px] font-bold text-[#111827]">Check a file</h1>
        <p className="mt-1.5 text-[#6B7280]">We'll compare it with your Northwind Studio brand rules.</p>
      </div>

      <div className="flex items-start gap-6">
        {/* Left column */}
        <div className="flex flex-1 flex-col gap-5">
          {/* Drop zone */}
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const dropped = e.dataTransfer.files[0];
              if (dropped) pickFile(dropped);
            }}
            className="flex cursor-pointer flex-col items-center gap-3.5 rounded-[20px] border-2 border-dashed border-[#C7CBF5] bg-white px-6 py-14 text-center hover:bg-[#FAFAFF]"
          >
            <span className="flex size-18 items-center justify-center rounded-[20px] bg-[#EEF0FF]">
              <UploadIcon className="size-8 text-[#4F46E5]" />
            </span>
            <span className="text-xl font-bold text-[#111827]">Drag and drop your file here</span>
            <span className="rounded-[10px] border border-[#D1D5DB] px-5 py-2.5 text-sm font-semibold text-[#111827]">
              Browse files
            </span>
            <span className="text-xs text-[#6B7280]">.pptx or .pdf · up to 25 MB</span>
            <input
              type="file"
              accept=".pptx,.pdf"
              className="hidden"
              onChange={(e) => {
                const chosen = e.target.files?.[0];
                if (chosen) pickFile(chosen);
              }}
            />
          </label>

          {/* Error message (only shows when there is one) */}
          {error && (
            <div className="rounded-xl bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]">{error}</div>
          )}
          {uploadedId && (
            <div className="rounded-xl bg-pass-bg px-4 py-3 text-sm font-semibold text-pass-text">
              ✓ Uploaded! Saved as check #{uploadedId}. Reading and checking the file comes next.
            </div>
          )}
          {/* Chosen file card (only shows when a file is chosen) */}
          {file && (
            <div className="flex items-center gap-3.5 rounded-[16px] border border-[#E8EAF0] bg-white px-4 py-3.5">
              <span className="flex size-11 items-center justify-center rounded-xl bg-[#FFF1E6] text-[11px] font-bold text-[#9A3412]">
                {file.name.split(".").pop()?.toUpperCase()}
              </span>
              <div className="flex-1">
                <div className="text-[15px] font-semibold text-[#111827]">{file.name}</div>
                <div className="text-[13px] font-medium text-[#15803D]">
                  {(file.size / 1024 / 1024).toFixed(1)} MB · ready to check
                </div>
              </div>
              <button
                onClick={() => setFile(null)}
                aria-label="Remove file"
                className="flex size-11 items-center justify-center rounded-[10px] bg-[#F5F6FA] hover:bg-[#F1F2F6]"
              >
                <X className="size-4.5 text-[#4B5563]" />
              </button>
            </div>
          )}

          {/* What to check */}
          <div>
            <div className="mb-3 text-[15px] font-bold text-[#111827]">What should we check?</div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => {
                const on = checked.includes(c);
                return (
                  <button
                    key={c}
                    onClick={() => toggle(c)}
                    className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${
                      on
                        ? "border-[#C7CBF5] bg-[#EEF0FF] text-[#3730A3]"
                        : "border-[#E8EAF0] bg-white text-[#6B7280]"
                    }`}
                  >
                    {on ? "✓ " : ""}
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Start button (greyed out until a file is chosen) */}
          <button
                        disabled={!file || checked.length === 0 || uploading}
                        onClick={startCheck}
            className="flex min-h-13 items-center justify-center gap-2 rounded-xl bg-[#4F46E5] text-base font-bold text-white hover:bg-[#4338CA] disabled:opacity-50"
          >
                        {uploading ? "Uploading…" : <>Start check <ArrowRight className="size-4.5" /></>}
          </button>
        </div>

        {/* Right column: tips */}
        <aside className="w-[280px] rounded-[16px] border border-[#E8EAF0] bg-white p-5">
          <h2 className="mb-3 text-[15px] font-bold text-[#111827]">Good to know</h2>
          <ul className="flex list-disc flex-col gap-3 pl-5 text-sm text-[#374151]">
            <li>Made in Keynote or Google Slides? Export as .pptx for the most detailed check.</li>
            <li>Scanned PDFs (photos of pages) can't be read yet.</li>
            <li>Your file is deleted after 30 days.</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}