// Fake results for one file. Later this comes from the backend.

export type Severity = "must" | "should" | "nice";

export type Issue = {
  id: number;
  ruleId: string;
  title: string;
  category: string;
  severity: Severity;
  location: string;
  found?: string;
  expected?: string;
  tip?: string;
  fixed?: boolean;
};

export const scan = {
  fileName: "Q4-sales-pitch.pptx",
  details: "PowerPoint · 24 slides · checked today at 14:32",
  score: 58,
  passed: false,
  categories: [
    { name: "Branding", passed: 3, total: 5 },
    { name: "Content", passed: 4, total: 6 },
    { name: "Legal", passed: 2, total: 4 },
    { name: "Layout", passed: 2, total: 5 },
  ],
};

export const issues: Issue[] = [
  { id: 1, ruleId: "BR-01", title: "Wrong font used", category: "Branding", severity: "must", location: "Slide 4",
    found: "Comic Sans MS", expected: "Inter or Arial",
    tip: "In PowerPoint go to Home › Replace › Replace Fonts, and replace Comic Sans MS with Inter. This fixes every slide at once." },
  { id: 2, ruleId: "LC-01", title: "Confidential footer is missing", category: "Legal", severity: "must", location: "Slides 7, 12",
    found: "No footer", expected: "Confidential – Northwind Studio",
    tip: "Go to Insert › Header & Footer, tick Footer, type the text and click Apply to All." },
  { id: 3, ruleId: "CL-05", title: "Placeholder text left on the slide", category: "Content", severity: "must", location: "Slide 9",
    found: '"Click to add text"', tip: "Replace or delete the placeholder text before sharing the file." },
  { id: 4, ruleId: "BR-02", title: "Color not in the brand palette", category: "Branding", severity: "should", location: "Slide 3",
    found: "#22C55E", expected: "Brand colors" },
  { id: 5, ruleId: "LA-02", title: "Too many words on one slide", category: "Layout", severity: "should", location: "Slide 6",
    found: "132 words", expected: "80 max" },
  { id: 6, ruleId: "LA-01", title: "Text is too small to read", category: "Layout", severity: "should", location: "Slide 11",
    found: "12 pt", expected: "18 pt min" },
  { id: 7, ruleId: "LC-02", title: "Copyright year is out of date", category: "Legal", severity: "should", location: "Slide 24",
    found: "© 2025", expected: "© 2026" },
  { id: 8, ruleId: "LA-04", title: "Add slide numbers", category: "Layout", severity: "nice", location: "All slides" },
  { id: 9, ruleId: "CL-03", title: "End with a contact or thank-you slide", category: "Content", severity: "nice", location: "Slide 24" },
];