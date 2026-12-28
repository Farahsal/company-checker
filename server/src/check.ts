import { db, getSettings } from "./db.js";
import { readPptx } from "./readers/pptx.js";
import { readPdf } from "./readers/pdf.js";
import { runRules } from "./rules/index.js";
import { runCustomRules, type CustomRule } from "./rules/custom.js"; 
// [2] → "Slide 2",  [1, 3] → "Slides 1, 3",  all of them → "All slides"
function formatLocation(slideNumbers: number[], totalSlides: number): string {
  if (slideNumbers.length === 0) return "Whole file";
  if (slideNumbers.length === totalSlides && totalSlides > 1) return "All slides";
  if (slideNumbers.length === 1) return `Slide ${slideNumbers[0]}`;
  return `Slides ${slideNumbers.join(", ")}`;
}

// Read a file, run the rules, work out the score, and save everything
export async function checkScan(scanId: number, filePath: string) {
  // 1. Read the file and run the rules
  const isPdf = filePath.toLowerCase().endsWith(".pdf");
  const slides = isPdf ? await readPdf(filePath) : await readPptx(filePath);

  // A scanned PDF (only pictures of pages) has no text we can check
  if (slides.every((s) => !s.text.trim())) {
    db.prepare("UPDATE scans SET status = 'failed' WHERE id = ?").run(scanId);
    return { score: null, passed: false, issueCount: 0 };
  }
  const findings = runRules(slides, getSettings());

  const rules = db.prepare("SELECT id, name, severity, enabled, check_json FROM rules").all() as {
    id: string;
    name: string;
    severity: "must" | "should" | "nice";
    enabled: number;
    check_json: string | null;
  }[];
  const ruleById = new Map(rules.map((r) => [r.id, r]));

  // 2b. Run your own custom rules too (only custom rules have a check_json)
  const customRules: CustomRule[] = rules
    .filter((r) => r.check_json)
    .map((r) => ({ id: r.id, name: r.name, check: JSON.parse(r.check_json!) }));
  findings.push(...runCustomRules(slides, customRules));

  // 3. Keep only the problems from rules that are switched ON
  const issues = findings.filter((f) => ruleById.get(f.ruleId)?.enabled === 1);

  // 4. Score: start at 100, −10 per must-fix, −3 per should-fix
  const mustCount = issues.filter((f) => ruleById.get(f.ruleId)!.severity === "must").length;
  const shouldCount = issues.filter((f) => ruleById.get(f.ruleId)!.severity === "should").length;
  const score = Math.max(0, 100 - mustCount * 10 - shouldCount * 3);
  const passed = score >= 80 && mustCount === 0;

  // 5. Save the issues and the score (all together, in one transaction)
  const insertIssue = db.prepare(`
    INSERT INTO issues (scan_id, rule_id, title, severity, location, found, expected, tip)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const saveAll = db.transaction(() => {
    db.prepare("DELETE FROM issues WHERE scan_id = ?").run(scanId); // remove old results if checked again

    for (const f of issues) {
      insertIssue.run(
        scanId,
        f.ruleId,
        f.title,
        ruleById.get(f.ruleId)!.severity,
        formatLocation(f.slides, slides.length),
        f.found ?? null,
        f.expected ?? null,
        f.tip
      );
    }

    db.prepare("UPDATE scans SET status = 'done', score = ?, passed = ? WHERE id = ?").run(
      score,
      passed ? 1 : 0,
      scanId
    );
  });

  saveAll();
  return { score, passed, issueCount: issues.length };
}