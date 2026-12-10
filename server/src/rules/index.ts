import type { Slide } from "../readers/pptx.js";
import type { BrandSettings } from "../db.js";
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
// ---------- Rule BR-04: Company name spelled correctly ----------
function companyNameSpelling(slides: Slide[], settings: BrandSettings): Finding | null {
    const name = settings.companyName;               // e.g. "Northwind Studio"
  
    // Find the name in ANY casing or spacing: "northwind studio", "NorthWind  Studio"…
    const words = name.split(" ");                    // ["Northwind", "Studio"]
    const pattern = new RegExp(words.join("\\s*"), "gi");
  
    const badSlides: number[] = [];
    const wrongVersions: string[] = [];
  
    for (const slide of slides) {
      for (const match of slide.text.matchAll(pattern)) {
        if (match[0] !== name) {                      // found it, but not spelled exactly right
          badSlides.push(slide.number);
          wrongVersions.push(match[0]);
        }
      }
    }
  
    if (badSlides.length === 0) return null;
  
    return {
      ruleId: "BR-04",
      title: "Company name spelled differently",
      slides: badSlides,
      found: `"${wrongVersions[0]}"`,
      expected: `"${name}"`,
      tip: `Replace "${wrongVersions[0]}" with "${name}". In PowerPoint, Home › Replace finds every one at once.`,
    };
  }
  
  // ---------- Rule CL-06: No common typos ----------
  function noCommonTypos(slides: Slide[]): Finding | null {
    // Wrong spelling → correct spelling
    const typos: Record<string, string> = {
      teh: "the",
      recieve: "receive",
      seperate: "separate",
      definately: "definitely",
      occured: "occurred",
      untill: "until",
      wich: "which",
      adress: "address",
      buisness: "business",
      managment: "management",
    };
  
    const badSlides: number[] = [];
    const found: string[] = [];
  
    for (const slide of slides) {
      // Split the text into lowercase words
      const words = slide.text.toLowerCase().match(/[a-z]+/g) ?? [];
      for (const word of words) {
        if (typos[word]) {
          badSlides.push(slide.number);
          found.push(`${word} → ${typos[word]}`);
        }
      }
    }
  
    if (badSlides.length === 0) return null;
  
    return {
      ruleId: "CL-06",
      title: "Possible typo",
      slides: badSlides,
      found: found[0],
      tip: `Fix the spelling: ${found[0]}. The spell checker (Review › Spelling) catches these as you type.`,
    };
  }
  
  // ---------- Rule LA-02: Not too many words ----------
  function notTooManyWords(slides: Slide[]): Finding | null {
    const maxWords = 80;
  
    const badSlides: number[] = [];
    let most = 0;
  
    for (const slide of slides) {
      const wordCount = slide.text.split(/\s+/).filter((w) => w.length > 0).length;
      if (wordCount > maxWords) {
        badSlides.push(slide.number);
        most = Math.max(most, wordCount);
      }
    }
  
    if (badSlides.length === 0) return null;
  
    return {
      ruleId: "LA-02",
      title: "Too many words on one slide",
      slides: badSlides,
      found: `${most} words`,
      expected: `${maxWords} max`,
      tip: "Keep the key points as short bullets, and move the details to the speaker notes.",
    };
  }
  // ---------- Rule BR-01: Only use approved fonts ----------
function approvedFonts(slides: Slide[], settings: BrandSettings): Finding | null {
    const allowed = settings.fonts.map((f) => f.toLowerCase()); // ["inter", "arial"]
  
    const badSlides: number[] = [];
    const badFonts: string[] = [];
  
    for (const slide of slides) {
      for (const run of slide.runs) {
        if (!run.font) continue; // no font info: skip
        const font = run.font.toLowerCase();
        // "Inter", "Inter Bold"… all count as Inter
        const isAllowed = allowed.some((a) => font.startsWith(a));
        if (!isAllowed) {
          badSlides.push(slide.number);
          if (!badFonts.includes(run.font)) badFonts.push(run.font);
        }
      }
    }
  
    if (badSlides.length === 0) return null;
  
    return {
      ruleId: "BR-01",
      title: "Font not on your approved list",
      slides: [...new Set(badSlides)], // remove duplicate slide numbers
      found: badFonts.join(", "),
      expected: settings.fonts.join(" or "),
      tip: `In PowerPoint go to Home › Replace › Replace Fonts, and replace ${badFonts[0]} with ${settings.fonts[0]}. This fixes every slide at once.`,
    };
  }
  
  // ---------- Rule BR-02: Only use brand colors ----------
  
  // "#1E3A8A" → [30, 58, 138]  (red, green, blue)
  function hexToRgb(hex: string): number[] {
    const h = hex.replace("#", "");
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  }
  
  // How different two colors are. 0 = identical. Small numbers = very similar.
  function colorDistance(a: string, b: string): number {
    const [r1, g1, b1] = hexToRgb(a);
    const [r2, g2, b2] = hexToRgb(b);
    return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
  }
  
  function brandColors(slides: Slide[], settings: BrandSettings): Finding | null {
    const palette = settings.colors.map((c) => c.hex);
    const closeEnough = 40; // colors this close to a brand color are OK
  
    const badSlides: number[] = [];
    const badColors: string[] = [];
  
    for (const slide of slides) {
      for (const run of slide.runs) {
        if (!run.color) continue;
        const isBrandColor = palette.some((p) => colorDistance(run.color!, p) <= closeEnough);
        if (!isBrandColor) {
          badSlides.push(slide.number);
          if (!badColors.includes(run.color)) badColors.push(run.color);
        }
      }
    }
  
    if (badSlides.length === 0) return null;
  
    return {
      ruleId: "BR-02",
      title: "Color not in the brand palette",
      slides: [...new Set(badSlides)],
      found: badColors.join(", "),
      expected: palette.join(", "),
      tip: `Change ${badColors[0]} to one of your brand colors. Saving your brand colors as theme colors puts them one click away.`,
    };
  }
  
  // ---------- Rule LC-01: Confidential footer on every slide ----------
  function confidentialFooter(slides: Slide[], settings: BrandSettings): Finding | null {
    const required = settings.footerText.toLowerCase(); // "confidential"
  
    const missing: number[] = [];
  
    for (const slide of slides) {
      // All the footer text on this slide
      const footer = slide.runs
        .filter((r) => r.isFooter)
        .map((r) => r.text)
        .join(" ")
        .toLowerCase();
  
      if (!footer.includes(required)) missing.push(slide.number);
    }
  
    if (missing.length === 0) return null;
  
    return {
      ruleId: "LC-01",
      title: "Confidential footer is missing",
      slides: missing,
      found: missing.length === slides.length ? "No footer" : `Missing on ${missing.length} of ${slides.length} slides`,
      expected: `${settings.footerText} – ${settings.companyName}`,
      tip: `Go to Insert › Header & Footer, tick Footer, type "${settings.footerText} – ${settings.companyName}" and click Apply to All.`,
    };
  }
// ---------- Run all the rules ----------
export function runRules(slides: Slide[], settings: BrandSettings): Finding[] {
  const results = [
    noPlaceholderText(slides),
    companyNameSpelling(slides, settings),
    noCommonTypos(slides),
    notTooManyWords(slides),
    approvedFonts(slides, settings),
    brandColors(slides, settings),
    confidentialFooter(slides, settings),
  ];
  
    // Keep only the rules that found something
    return results.filter((r): r is Finding => r !== null);
  }