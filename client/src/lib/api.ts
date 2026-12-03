import type { Rule } from "../mocks/settings";

export type BrandSettings = {
  companyName: string;
  footerText: string;
  fonts: string[];
  colors: { name: string; hex: string }[];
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
};