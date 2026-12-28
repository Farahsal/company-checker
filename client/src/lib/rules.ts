import type { Rule } from "../types";

// The built-in rules that really check files so far (server/src/rules/index.ts)
const BUILT_RULES = ["BR-01", "BR-02", "BR-04", "CL-05", "CL-06", "LA-02", "LC-01"];

// Does this rule actually check files? Custom rules always do.
export function isBuilt(rule: Rule): boolean {
  return rule.custom === true || BUILT_RULES.includes(rule.id);
}
