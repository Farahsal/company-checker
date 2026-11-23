import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Toggle } from "./Toggle";
import type { Rule } from "../mocks/settings";

const SEVERITY = {
    must: {
      label: "Must fix",
      className: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA] hover:border-[#F87171]",
      dot: "bg-[#DC2626]",
    },
    should: {
      label: "Should fix",
      className: "bg-[#FFF7E6] text-[#B45309] border-[#FDE68A] hover:border-[#F59E0B]",
      dot: "bg-[#F59E0B]",
    },
    nice: {
      label: "Nice to have",
      className: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE] hover:border-[#60A5FA]",
      dot: "bg-[#3B82F6]",
    },
  };

type Props = {
  title: string;
  rules: Rule[];
  startOpen?: boolean;
  onToggle: (id: string, on: boolean) => void;
  onSeverityChange: (id: string, severity: Rule["severity"]) => void;
};

export function RuleGroup({ title, rules, startOpen = false, onToggle, onSeverityChange }: Props) {
  const [open, setOpen] = useState(startOpen);
  const onCount = rules.filter((r) => r.enabled).length;

  return (
    <div className="overflow-hidden rounded-[16px] border border-[#E8EAF0]">
      <button
        onClick={() => setOpen(!open)}
        className="flex min-h-14 w-full items-center justify-between bg-[#FAFBFC] px-4.5"
      >
        <span className="text-[15px] font-bold text-[#111827]">{title}</span>
        <span className="flex items-center gap-2 text-[13px] text-[#6B7280]">
          {onCount} of {rules.length} on
          <ChevronDown className={`size-4.5 transition-transform ${open ? "rotate-180" : ""}`} />
        </span>
      </button>

      {open &&
        rules.map((rule) => (
          <div key={rule.id} className="flex items-center gap-4 border-t border-[#F1F2F6] px-4.5 py-3.5">
            <div className="flex-1">
              <div className={`text-[15px] font-semibold ${rule.enabled ? "text-[#111827]" : "text-[#6B7280]"}`}>
                {rule.name}
              </div>
              <div className="text-[13px] text-[#6B7280]">{rule.description}</div>
            </div>

            {/* Level dropdown (Must fix / Should fix / Nice to have) */}
                        {/* Level dropdown */}
                        <div className="relative shrink-0">
              {/* Colored dot on the left */}
              <span
                className={`pointer-events-none absolute top-1/2 left-3 size-2 -translate-y-1/2 rounded-full ${SEVERITY[rule.severity].dot}`}
              />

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

              {/* Our own arrow on the right */}
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 opacity-70" />
            </div>

            <Toggle on={rule.enabled} label={rule.name} onChange={(on) => onToggle(rule.id, on)} />
          </div>
        ))}
    </div>
  );
}