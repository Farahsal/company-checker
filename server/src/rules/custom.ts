import type { Slide } from "../readers/pptx.js";
import type { Finding } from "./index.js";

// A rule you made yourself on the Brand & rules page
export type CustomRule = {
  id: string;
  name: string;
  check: { type: "must_not_contain" | "must_contain" | "every_slide"; text: string };
};

// Does this slide contain the text? (capital letters don't matter)
function slideHas(slide: Slide, text: string): boolean {
  return slide.text.toLowerCase().includes(text.toLowerCase());
}

// Check ONE custom rule against all slides
function checkCustomRule(rule: CustomRule, slides: Slide[]): Finding | null {
  const { type, text } = rule.check;
  if (!text.trim()) return null; // empty rule: nothing to check

  // "This text must NOT appear": flag the slides that have it
  if (type === "must_not_contain") {
    const badSlides = slides.filter((s) => slideHas(s, text)).map((s) => s.number);
    if (badSlides.length === 0) return null;
    return {
      ruleId: rule.id,
      title: rule.name,
      slides: badSlides,
      found: `"${text}"`,
      tip: `Remove or reword "${text}" before sharing the file.`,
    };
  }

  // "This text must appear somewhere": flag if NO slide has it
  if (type === "must_contain") {
    if (slides.some((s) => slideHas(s, text))) return null;
    return {
      ruleId: rule.id,
      title: rule.name,
      slides: [], // not one slide: the whole file
      found: "Not found",
      expected: `"${text}"`,
      tip: `Add "${text}" somewhere in the file.`,
    };
  }

  // "This text must appear on every slide": flag the slides that miss it
  const missingSlides = slides.filter((s) => !slideHas(s, text)).map((s) => s.number);
  if (missingSlides.length === 0) return null;
  return {
    ruleId: rule.id,
    title: rule.name,
    slides: missingSlides,
    found: "Missing",
    expected: `"${text}"`,
    tip: `Add "${text}" to these slides. Putting it on the slide master adds it to every slide at once.`,
  };
}

// Check all your custom rules, and keep only the ones that found something
export function runCustomRules(slides: Slide[], rules: CustomRule[]): Finding[] {
  return rules
    .map((rule) => checkCustomRule(rule, slides))
    .filter((f): f is Finding => f !== null);
}