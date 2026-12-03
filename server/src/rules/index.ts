import type { Slide } from "../readers/pptx.js";

// What a rule reports when it finds a problem
export type Finding = {
  ruleId: string;     // which rule, e.g. "CL-05"
  title: string;      // short, plain-language title
  slides: number[];   // where: which slide numbers
  found?: string;     // what we found
  expected?: string;  // what it should be
  tip: string;        // how to fix it
};

// ---------- Rule CL-05: No placeholder text ----------
function noPlaceholderText(slides: Slide[]): Finding | null {
  // Text that people forget to replace
  const placeholders = ["lorem ipsum", "click to add", "tbd", "xxx"];

  const badSlides: number[] = [];
  const foundTexts: string[] = [];

  for (const slide of slides) {
    const text = slide.text.toLowerCase();
    for (const p of placeholders) {
      if (text.includes(p)) {
        badSlides.push(slide.number);
        foundTexts.push(p);
      }
    }
  }

  // Nothing found: the rule passes
  if (badSlides.length === 0) return null;

  // Something found: report it
  return {
    ruleId: "CL-05",
    title: "Placeholder text left on the slide",
    slides: badSlides,
    found: `"${foundTexts[0]}"`,
    tip: "Replace or delete the placeholder text before sharing the file.",
  };
}

// ---------- Run all the rules ----------
export function runRules(slides: Slide[]): Finding[] {
  const results = [
    noPlaceholderText(slides),
    // more rules will go here
  ];

  // Keep only the rules that found something
  return results.filter((r): r is Finding => r !== null);
}