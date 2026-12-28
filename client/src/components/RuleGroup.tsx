import { useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { Toggle } from "./Toggle";
import { AddRuleForm } from "./AddRuleForm";
import type { Rule } from "../types";
import { isBuilt } from "../lib/rules";
const SEVERITY = {
  must: { label: "Must fix", className: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA] hover:border-[#F87171]", dot: "bg-[#DC2626]" },
  should: { label: "Should fix", className: "bg-[#FFF7E6] text-[#B45309] border-[#FDE68A] hover:border-[#F59E0B]", dot: "bg-[#F59E0B]" },
  nice: { label: "Nice to have", className: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE] hover:border-[#60A5FA]", dot: "bg-[#3B82F6]" },
};

type Props = {
  title: Rule["category"];
  rules: Rule[];
  startOpen?: boolean;
  onToggle: (id: string, on: boolean) => void;
  onSeverityChange: (id: string, severity: Rule["severity"]) => void;
  onAdd: (rule: Rule) => void;
  onDelete: (id: string) => void;
};

export function RuleGroup({ title, rules, startOpen = false, onToggle, onSeverityChange, onAdd, onDelete }: Props) {
  const [open, setOpen] = useState(startOpen);
  const [adding, setAdding] = useState(false);
  const onCount = rules.filter((r) => r.enabled).length;

  return (
    <div className="overflow-hidden rounded-[16px] border border-[#E8EAF0]">
      {/* Section header (click to open/close) */}
      <button onClick={() => setOpen(!open)} className="flex min-h-14 w-full items-center justify-between bg-[#FAFBFC] px-4.5">
        <span className="text-[15px] font-bold text-[#111827]">{title}</span>
        <span className="flex items-center gap-2 text-[13px] text-[#6B7280]">
          {onCount} of {rules.length} on
          <ChevronDown className={`size-4.5 transition-transform ${open ? "rotate-180" : ""}`} />
        </span>
      </button>

      {open && (
        <>
          {/* The rules in this section */}
          {rules.map((rule) => (
                        <div
                        key={rule.id}
                        className={`flex items-center gap-4 border-t border-[#F1F2F6] px-4.5 py-3.5 ${isBuilt(rule) ? "" : "opacity-60"}`}
                      >
              <div className="flex-1">
                <div className={`flex items-center gap-2 text-[15px] font-semibold ${rule.enabled ? "text-[#111827]" : "text-[#6B7280]"}`}>
                  {rule.name}
                  {rule.custom && (
                    <span className="rounded-full bg-[#EEF0FF] px-2 py-0.5 text-[11px] font-semibold text-[#4338CA]">Custom</span>
                  )}
                                    {!isBuilt(rule) && (
                    <span className="rounded-full bg-[#F1F2F6] px-2 py-0.5 text-[11px] font-semibold text-[#6B7280]">Coming soon</span>
                  )}
                </div>
                <div className="text-[13px] text-[#6B7280]">{rule.description}</div>
              </div>

              {/* Level dropdown */}
              <div className="relative shrink-0">
                <span className={`pointer-events-none absolute top-1/2 left-3 size-2 -translate-y-1/2 rounded-full ${SEVERITY[rule.severity].dot}`} />
                <select
                  value={rule.severity}
                  onChange={(e) => onSeverityChange(rule.id, e.target.value as Rule["severity"])}
                  aria-label={`Level for ${rule.name}`}
                  className={`h-9 w-[150px] cursor-pointer appearance-none rounded-full border pr-8 pl-7 text-[13px] font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${SEVERITY[rule.severity].className}`}
                >
                  <option value="must">Must fix</option>
                  <option value="should">Should fix</option>
                  <option value="nice">Nice to have</option>
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 opacity-70" />
              </div>

              <Toggle on={rule.enabled} label={rule.name} onChange={(on) => onToggle(rule.id, on)} />

              {/* Delete (custom rules only). Built-in rules get an empty space so everything lines up */}
              {rule.custom ? (
                <button
                  onClick={() => onDelete(rule.id)}
                  aria-label={`Delete ${rule.name}`}
                  className="flex size-9 items-center justify-center rounded-lg text-[#9CA3AF] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                >
                  <Trash2 className="size-4.5" />
                </button>
              ) : (
                <span className="size-9" />
              )}
            </div>
          ))}

          {/* Add a custom rule to THIS section */}
          <div className="border-t border-[#F1F2F6] p-4">
            {adding ? (
              <AddRuleForm
                category={title}
                onAdd={(rule) => {
                  onAdd(rule);
                  setAdding(false);
                }}
                onCancel={() => setAdding(false)}
              />
            ) : (
              <button
                onClick={() => setAdding(true)}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#C7CBF5] text-sm font-semibold text-[#4338CA] hover:bg-[#EEF0FF]"
              >
                <Plus className="size-4.5" /> Add a custom {title} rule
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}