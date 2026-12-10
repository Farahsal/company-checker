import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { CheckRow } from "../components/CheckRow";
import type { Check } from "../mocks/history";
import { api } from "../lib/api";
import { toCheck } from "../lib/checks";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "passed", label: "Passed" },
  { key: "needs_fixes", label: "Needs fixes" },
  { key: "failed", label: "Couldn't read" },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

export default function History() {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [search, setSearch] = useState("");
  const [checks, setChecks] = useState<Check[]>([]); // the real list from the server
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load all checks once, when the page opens
  useEffect(() => {
    api
      .getScans()
      .then((list) => setChecks(list.map(toCheck))) // server shape → row shape
      .catch(() => setError("Couldn't load your checks. Is the server running?"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-[#6B7280]">Loading your checks…</p>;
  if (error) return <p className="text-[#991B1B]">{error}</p>;

  // Keep only the checks that match the filter AND the search text
  const shown = checks.filter(
    (c) =>
      (filter === "all" || c.status === filter) &&
      c.name.toLowerCase().includes(search.toLowerCase()),
  );

  const thisWeek = shown.filter((c) => c.thisWeek);
  const earlier = shown.filter((c) => !c.thisWeek);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[28px] font-bold text-[#111827]">History</h1>
        <p className="mt-1.5 text-[#6B7280]">{checks.length} files checked. Click one to see its issues.</p>
      </div>

      {/* Filters + search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const count = f.key === "all" ? checks.length : checks.filter((c) => c.status === f.key).length;
            return (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`min-h-10 rounded-full border px-4 text-sm ${
                  filter === f.key
                    ? "border-[#111827] bg-[#111827] font-semibold text-white"
                    : "border-[#E8EAF0] bg-white font-medium text-[#111827] hover:bg-[#F1F2F6]"
                }`}
              >
                {f.label} · {count}
              </button>
            );
          })}
        </div>

        <label className="relative flex w-[300px] items-center">
          <Search className="pointer-events-none absolute left-3.5 size-4.5 text-[#9CA3AF]" />
          <input
            type="search"
            placeholder="Search files"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="min-h-11 w-full rounded-xl border border-[#E8EAF0] bg-white pr-3.5 pl-10 text-sm outline-none focus:border-[#4F46E5]"
          />
        </label>
      </div>

      {/* The list */}
      {shown.length === 0 ? (
        <div className="rounded-[16px] border border-[#E8EAF0] bg-white py-12 text-center font-semibold text-[#111827]">
          No files match.
        </div>
      ) : (
        <div className="overflow-hidden rounded-[16px] border border-[#E8EAF0] bg-white">
          <Group label="This week" items={thisWeek} />
          <Group label="Earlier" items={earlier} />
        </div>
      )}
    </div>
  );
}

// A small heading ("THIS WEEK") with its rows under it
function Group({ label, items }: { label: string; items: Check[] }) {
  if (items.length === 0) return null;
  return (
    <>
      <div className="bg-[#FAFBFC] px-5 py-2.5 text-xs font-bold tracking-wider text-[#6B7280] uppercase">
        {label}
      </div>
      {items.map((c) => (
        <CheckRow key={c.id} check={c} />
      ))}
    </>
  );
}