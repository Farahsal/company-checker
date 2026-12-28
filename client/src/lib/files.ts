const MAX_MB = 25;

// Check a chosen file. Returns an error message, or null if the file is OK.
export function fileProblem(file: File): string | null {
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (ext !== "pptx" && ext !== "pdf") {
    return `"${file.name}" can't be checked. Please choose a .pptx or .pdf file.`;
  }
  if (file.size > MAX_MB * 1024 * 1024) {
    return `"${file.name}" is over ${MAX_MB} MB. Please choose a smaller file.`;
  }
  return null;
}