// Fake brand settings and rules. Later these come from the backend.

export const defaultBrand = {
    companyName: "Northwind Studio",
    footerText: "Confidential",
    fonts: ["Inter", "Arial"],
    colors: [
      { name: "Navy", hex: "#1E3A8A" },
      { name: "Orange", hex: "#F97316" },
      { name: "Ink", hex: "#111827" },
      { name: "White", hex: "#FFFFFF" },
    ],
  };
  
  export type CheckType = "must_not_contain" | "must_contain" | "every_slide";

export type Rule = {
  id: string;
  category: "Branding" | "Content" | "Legal" | "Layout";
  name: string;
  description: string;
  severity: "must" | "should" | "nice";
  enabled: boolean;
  custom?: boolean;
  check?: { type: CheckType; text: string };
};
  
  export const defaultRules: Rule[] = [
    { id: "BR-01", category: "Branding", name: "Only use approved fonts", description: "Flags any font not on your list", severity: "must", enabled: true },
    { id: "BR-02", category: "Branding", name: "Only use brand colors", description: "Text colors must match your brand colors", severity: "should", enabled: true },
    { id: "BR-03", category: "Branding", name: "Logo on the first slide", description: "The first slide must show your logo", severity: "must", enabled: true },
    { id: "BR-04", category: "Branding", name: "Company name spelled correctly", description: "Exact spelling and casing", severity: "must", enabled: true },
    { id: "BR-05", category: "Branding", name: "Use the company slide master", description: "PowerPoint only", severity: "should", enabled: false },
    { id: "CL-01", category: "Content", name: "Title on the first slide", description: "The first slide needs a clear title", severity: "must", enabled: true },
    { id: "CL-02", category: "Content", name: "Agenda in longer decks", description: "Decks over 8 slides need an agenda", severity: "should", enabled: true },
    { id: "CL-03", category: "Content", name: "Closing or contact slide", description: "End with a thank-you or contact", severity: "nice", enabled: true },
    { id: "CL-04", category: "Content", name: "No forbidden words", description: "Words your company doesn't use", severity: "should", enabled: true },
    { id: "CL-05", category: "Content", name: "No placeholder text", description: "Lorem ipsum, Click to add, TBD, XXX", severity: "must", enabled: true },
    { id: "CL-06", category: "Content", name: "No common typos", description: "Frequently misspelled words", severity: "nice", enabled: true },
    { id: "LC-01", category: "Legal", name: "Confidential footer", description: "Footer text on every slide", severity: "must", enabled: true },
    { id: "LC-02", category: "Legal", name: "Copyright with current year", description: "© 2026 and your company name", severity: "should", enabled: true },
    { id: "LC-03", category: "Legal", name: "Date and version on title slide", description: "e.g. v1.0 · 12 March 2026", severity: "should", enabled: true },
    { id: "LC-04", category: "Legal", name: "No personal data", description: "No emails, phone numbers or IBANs", severity: "should", enabled: true },
    { id: "LA-01", category: "Layout", name: "Text big enough to read", description: "Body text 18 pt or larger", severity: "should", enabled: true },
    { id: "LA-02", category: "Layout", name: "Not too many words", description: "80 words per slide at most", severity: "should", enabled: true },
    { id: "LA-03", category: "Layout", name: "Images have alt text", description: "PowerPoint only", severity: "should", enabled: true },
    { id: "LA-04", category: "Layout", name: "Slide numbers", description: "Every slide shows a number", severity: "nice", enabled: true },
    { id: "LA-05", category: "Layout", name: "Readable contrast", description: "Text color vs background", severity: "should", enabled: true },
  ];