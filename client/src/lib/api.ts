import type { Rule } from "../mocks/settings";

export type BrandSettings = {
  companyName: string;
  footerText: string;
  fonts: string[];
  colors: { name: string; hex: string }[];
};
// One issue, as the server sends it
export type ServerIssue = {
  id: number;
  scan_id: number;
  rule_id: string;
  title: string;
  severity: "must" | "should" | "nice";
  location: string;
  found: string | null;
  expected: string | null;
  tip: string | null;
  fixed: number; // 1 = fixed, 0 = not
};

// One scan with its issues
export type ServerScan = {
  id: number;
  file_name: string;
  file_type: "pptx" | "pdf";
  status: "processing" | "done" | "failed";
  score: number | null;
  passed: number | null; // 1 = passed, 0 = failed
  created_at: string;
  issues: ServerIssue[];
};
// One "common mistake": a rule and how many files broke it
export type Mistake = { rule_id: string; label: string; files: number; tip: string | null };
// One check in the list (no issues, but with counts)
export type ServerScanSummary = Omit<ServerScan, "issues"> & {
  must_count: number;
  issue_count: number;
};
// Small helper: call the server and turn the answer into data
async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`Server error ${res.status}`);
  return res.json();
}

export const api = {
  getRules: () => request<Rule[]>("/api/rules"),
  saveRules: (rules: Rule[]) => request("/api/rules", { method: "PUT", body: JSON.stringify(rules) }),

  getSettings: () => request<BrandSettings>("/api/settings"),
  saveSettings: (settings: BrandSettings) =>
    request("/api/settings", { method: "PUT", body: JSON.stringify(settings) }),

  getScan: (id: number) => request<ServerScan>(`/api/scans/${id}`),
  getScans: () => request<ServerScanSummary[]>("/api/scans"),
  getMistakes: () => request<Mistake[]>("/api/stats/mistakes"),
  setIssueFixed: (id: number, fixed: boolean) =>
  request(`/api/issues/${id}`, { method: "PATCH", body: JSON.stringify({ fixed }) }),
  deleteScan: (id: number) => request(`/api/scans/${id}`, { method: "DELETE" }),
  // Upload works differently: it sends the file itself, not JSON
  uploadScan: async (file: File) => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/scans", { method: "POST", body: form });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Upload failed");
    return data as { id: number };
  },
};