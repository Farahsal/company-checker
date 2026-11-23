import { useState } from "react";
import type { CheckType, Rule } from "../mocks/settings";

const CHECK_TYPES: { value: CheckType; label: string }[] = [
  { value: "must_not_contain", label: "This text must NOT appear" },
  { value: "must_contain", label: "This text must appear somewhere" },
  { value: "every_slide", label: "This text must appear on every slide" },
];

type Props = {
  category: Rule["category"]; // the section the rule goes into
  onAdd: (rule: Rule) => void;
  onCancel: () => void;
};

export function AddRuleForm({ category, onAdd, onCancel }: Props) {
  const [name, setName] = useState("");
  const [checkType, setCheckType] = useState<CheckType>("must_not_contain");
  const [text, setText] = useState("");
  const [severity, setSeverity] = useState<Rule["severity"]>("should");
  const [error, setError] = useState("");

  function submit() {
    if (name.trim() === "" || text.trim() === "") {
      setError("Please fill in the rule name and the text to look for.");
      return;
    }
    const descriptions: Record<CheckType, string> = {
      must_not_contain: `Flags "${text.trim()}" anywhere in the file`,
      must_contain: `"${text.trim()}" must appear somewhere in the file`,
      every_slide: `"${text.trim()}" must appear on every slide`,
    };
    onAdd({
      id: `CU-${Date.now()}`,
      category,
      name: name.trim(),
      description: descriptions[checkType],
      severity,
      enabled: true,
      custom: true,
      check: { type: checkType, text: text.trim() },
    });
  }

  const field = "min-h-11 rounded-xl border border-[#D1D5DB] bg-white px-3.5 text-sm font-medium outline-none focus:border-[#4F46E5]";
  const labelStyle = "flex flex-col gap-2 text-sm font-semibold text-[#111827]";

  return (
    <div className="flex flex-col gap-4 rounded-[14px] border-2 border-dashed border-[#C7CBF5] bg-[#FAFAFF] p-5">
      <h3 className="font-bold text-[#111827]">New {category} rule</h3>

      <label className={labelStyle}>
        Rule name
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Don't mention competitors" className={field} />
      </label>

      <div className="grid grid-cols-3 gap-4">
        <label className={labelStyle}>
          What to check
          <select value={checkType} onChange={(e) => setCheckType(e.target.value as CheckType)} className={field}>
            {CHECK_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </label>
        <label className={labelStyle}>
          Text to look for
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Acme Corp" className={field} />
        </label>
        <label className={labelStyle}>
          Level
          <select value={severity} onChange={(e) => setSeverity(e.target.value as Rule["severity"])} className={field}>
            <option value="must">Must fix</option>
            <option value="should">Should fix</option>
            <option value="nice">Nice to have</option>
          </select>
        </label>
      </div>

      {error && <div className="rounded-xl bg-[#FEF2F2] px-3.5 py-2.5 text-sm text-[#991B1B]">{error}</div>}

      <div className="flex justify-end gap-2">
        <button onClick={onCancel} className="min-h-11 rounded-[10px] border border-[#D1D5DB] bg-white px-4 text-sm font-semibold text-[#111827] hover:bg-[#F1F2F6]">
          Cancel
        </button>
        <button onClick={submit} className="min-h-11 rounded-[10px] bg-[#4F46E5] px-4 text-sm font-semibold text-white hover:bg-[#4338CA]">
          Add rule
        </button>
      </div>
    </div>
  );
}
