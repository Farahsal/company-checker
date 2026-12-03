import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import { RuleGroup } from "../components/RuleGroup";
import type { Rule } from "../mocks/settings";
import { api } from "../lib/api";

const CATEGORIES = ["Branding", "Content", "Legal", "Layout"] as const;

export default function Settings() {
  // Everything the user can edit lives in state
  const [companyName, setCompanyName] = useState("");
  const [footerText, setFooterText] = useState("");
  const [fonts, setFonts] = useState<string[]>([]);
  const [colors, setColors] = useState<{ name: string; hex: string }[]>([]);
  const [rules, setRules] = useState<Rule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load the real data from the server once, when the page opens
  useEffect(() => {
    Promise.all([api.getSettings(), api.getRules()])
      .then(([settings, rulesFromServer]) => {
        setCompanyName(settings.companyName);
        setFooterText(settings.footerText);
        setFonts(settings.fonts);
        setColors(settings.colors);
        setRules(rulesFromServer);
      })
      .catch(() => setError("Couldn't load your settings. Is the server running?"))
      .finally(() => setLoading(false));
  }, []);

  // Small inputs for adding things
  const [newFont, setNewFont] = useState("");
  const [newColorName, setNewColorName] = useState("");
  const [newColorHex, setNewColorHex] = useState("#4F46E5");

  const [saved, setSaved] = useState(false);

  function addFont() {
    if (newFont.trim() === "") return;
    setFonts([...fonts, newFont.trim()]);
    setNewFont("");
  }

  function addColor() {
    if (newColorName.trim() === "") return;
    setColors([...colors, { name: newColorName.trim(), hex: newColorHex.toUpperCase() }]);
    setNewColorName("");
  }

  function toggleRule(id: string, on: boolean) {
    setRules(rules.map((r) => (r.id === id ? { ...r, enabled: on } : r)));
  }
  function changeSeverity(id: string, severity: "must" | "should" | "nice") {
    setRules(rules.map((r) => (r.id === id ? { ...r, severity } : r)));
  }
  function addRule(rule: Rule) {
    setRules([...rules, rule]);
  }

  function deleteRule(id: string) {
    setRules(rules.filter((r) => r.id !== id));
  }
  async function save() {
    try {
      await api.saveSettings({ companyName, footerText, fonts, colors });
      await api.saveRules(rules);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      setError("Couldn't save. Is the server running?");
    }
  }

  const enabledCount = rules.filter((r) => r.enabled).length;
  if (loading) return <p className="text-muted">Loading your settings…</p>;
  if (error) return <p className="font-semibold text-must-text">{error}</p>;
  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-[#111827]">Brand &amp; rules</h1>
          <p className="mt-1.5 text-[#6B7280]">Tell the checker what "on brand" means for you.</p>
        </div>
        <div className="flex items-center gap-3">
          {saved && <span className="text-sm font-semibold text-[#15803D]">✓ Saved</span>}
          <button
            onClick={save}
            className="min-h-11 rounded-[10px] bg-[#4F46E5] px-5 text-sm font-semibold text-white hover:bg-[#4338CA]"
          >
            Save changes
          </button>
        </div>
      </div>

      {/* Brand card */}
      <div className="flex flex-col gap-6 rounded-[20px] border border-[#E8EAF0] bg-white p-7">
        <div>
          <h2 className="text-lg font-bold text-[#111827]">Your brand</h2>
          <p className="mt-1 text-sm text-[#6B7280]">These values power the branding and legal rules.</p>
        </div>

        <div className="grid grid-cols-2 gap-5">
          <label className="flex flex-col gap-2 text-sm font-semibold text-[#111827]">
            Company name
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="min-h-11 rounded-xl border border-[#D1D5DB] px-3.5 font-medium outline-none focus:border-[#4F46E5]"
            />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold text-[#111827]">
            Footer must include
            <input
              value={footerText}
              onChange={(e) => setFooterText(e.target.value)}
              className="min-h-11 rounded-xl border border-[#D1D5DB] px-3.5 font-medium outline-none focus:border-[#4F46E5]"
            />
          </label>
        </div>

        {/* Fonts */}
        <div className="flex flex-col gap-2.5">
          <span className="text-sm font-semibold text-[#111827]">Fonts you allow</span>
          <div className="flex flex-wrap items-center gap-2.5">
            {fonts.map((font) => (
              <div key={font} className="flex items-center gap-3 rounded-[14px] border border-[#E8EAF0] py-2 pr-2 pl-4">
                <span className="text-2xl font-semibold" style={{ fontFamily: font }}>Aa</span>
                <span className="text-sm font-semibold text-[#111827]">{font}</span>
                <button
                  onClick={() => setFonts(fonts.filter((f) => f !== font))}
                  aria-label={`Remove ${font}`}
                  className="flex size-8 items-center justify-center rounded-lg hover:bg-[#F1F2F6]"
                >
                  <X className="size-4 text-[#6B7280]" />
                </button>
              </div>
            ))}
            <input
              value={newFont}
              onChange={(e) => setNewFont(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addFont()}
              placeholder="Add a font"
              className="min-h-11 w-40 rounded-xl border border-[#D1D5DB] px-3.5 text-sm outline-none focus:border-[#4F46E5]"
            />
            <button onClick={addFont} aria-label="Add font" className="flex size-11 items-center justify-center rounded-xl border border-[#D1D5DB] hover:bg-[#F1F2F6]">
              <Plus className="size-4.5 text-[#4B5563]" />
            </button>
          </div>
        </div>

        {/* Colors */}
        <div className="flex flex-col gap-2.5">
          <span className="text-sm font-semibold text-[#111827]">Brand colors</span>
          <div className="grid grid-cols-5 gap-2.5">
            {colors.map((color) => (
              <div key={color.hex} className="relative overflow-hidden rounded-[14px] border border-[#E8EAF0]">
                <div className="h-14 border-b border-[#E8EAF0]" style={{ background: color.hex }} />
                <div className="px-3 py-2">
                  <div className="text-[13px] font-semibold text-[#111827]">{color.name}</div>
                  <div className="font-mono text-xs text-[#6B7280]">{color.hex}</div>
                </div>
                <button
                  onClick={() => setColors(colors.filter((c) => c.hex !== color.hex))}
                  aria-label={`Remove ${color.name}`}
                  className="absolute top-1.5 right-1.5 flex size-7 items-center justify-center rounded-full bg-white/90 shadow-sm"
                >
                  <X className="size-3.5 text-[#4B5563]" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={newColorHex}
              onChange={(e) => setNewColorHex(e.target.value)}
              aria-label="Pick a color"
              className="size-11 cursor-pointer rounded-xl border border-[#D1D5DB] p-1"
            />
            <input
              value={newColorName}
              onChange={(e) => setNewColorName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addColor()}
              placeholder="Color name, e.g. Navy"
              className="min-h-11 w-52 rounded-xl border border-[#D1D5DB] px-3.5 text-sm outline-none focus:border-[#4F46E5]"
            />
            <button onClick={addColor} className="flex min-h-11 items-center gap-2 rounded-[10px] border border-[#D1D5DB] px-4 text-sm font-semibold text-[#111827] hover:bg-[#F1F2F6]">
              <Plus className="size-4.5" /> Add color
            </button>
          </div>
        </div>
      </div>

      {/* Rules card */}
      <div className="flex flex-col gap-4 rounded-[20px] border border-[#E8EAF0] bg-white p-7">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#111827]">Rules</h2>
            <p className="mt-1 text-sm text-[#6B7280]">Switch off anything that doesn't apply to you.</p>
          </div>
          <span className="text-[13px] font-semibold text-[#4B5563]">
            {enabledCount} of {rules.length} on
          </span>
        </div>

        {CATEGORIES.map((category, i) => (
                    <RuleGroup
                    key={category}
                    title={category}
                    rules={rules.filter((r) => r.category === category)}
                    startOpen={i === 0}
                    onToggle={toggleRule}
                    onSeverityChange={changeSeverity}
                    onAdd={addRule}
                    onDelete={deleteRule}
                  />
            
        ))}
      </div>
    </div>
  );
}