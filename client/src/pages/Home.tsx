import { useEffect, useState } from "react";
import { StatCard } from "../components/StatCard";
import { QuickDrop } from "../components/QuickDrop";
import { NeedsAttention } from "../components/NeedsAttention";
import { CommonMistakes } from "../components/CommonMistakes";
import { RecentChecks } from "../components/RecentChecks";
import { api, type Mistake } from "../lib/api";
import { toCheck } from "../lib/checks";
import type { Check } from "../mocks/history";

export default function Home() {
  const [checks, setChecks] = useState<Check[]>([]); // all checks, newest first
  const [mistakes, setMistakes] = useState<Mistake[]>([]); // common mistakes
  // Load all checks once, when the page opens
  useEffect(() => {
    api
      .getScans()
      .then((list) => setChecks(list.map(toCheck)))
      .catch(() => console.log("Couldn't load checks. Is the server running?"));

    api
    .getMistakes()
    .then(setMistakes)
    .catch(() => console.log("Couldn't load common mistakes."));
  }, []);

  // Only checks that got a score count for the stats
  const scored = checks.filter((c) => c.status !== "failed");
  const passedCount = scored.filter((c) => c.status === "passed").length;
  const passRate = scored.length ? Math.round((passedCount / scored.length) * 100) : 0;
  const average = scored.length
    ? Math.round(scored.reduce((sum, c) => sum + (c.score ?? 0), 0) / scored.length)
    : 0;

  const thisWeek = scored.filter((c) => c.thisWeek);
  const weekPassed = thisWeek.filter((c) => c.status === "passed").length;

  const lastFive = scored.slice(0, 5);
  const lastFiveNeedFixes = lastFive.filter((c) => c.status === "needs_fixes").length;
  const needsFixes = scored.filter((c) => c.status === "needs_fixes").slice(0, 3); // up to 3 files
  // "Good morning" / "Good afternoon" / "Good evening"
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div>
      <h1 className="text-[28px] font-bold text-[#111827]">{greeting}, Farah</h1>
      <p className="mt-1.5 text-base text-[#6B7280]">
        {scored.length === 0
          ? "Check your first file to see your stats here."
          : `${lastFiveNeedFixes} of your last ${lastFive.length} files need fixes.`}
      </p>
      <QuickDrop />
      <div className="mt-6 grid grid-cols-3 gap-4">
        <StatCard
          label="Pass rate"
          value={`${passRate}%`}
          note={`${passedCount} of ${scored.length} files passed`}
        />
        <StatCard
          label="Average score"
          value={`${average}`}
          note={average >= 80 ? "At or above the pass mark of 80" : "Below the pass mark of 80"}
        />
        <StatCard
          label="This week"
          value={`${thisWeek.length} ${thisWeek.length === 1 ? "check" : "checks"}`}
          note={`${weekPassed} passed, ${thisWeek.length - weekPassed} need fixes`}
        />
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4">
        <NeedsAttention checks={needsFixes} />
        <CommonMistakes mistakes={mistakes} />
      </div>
      <RecentChecks checks={lastFive} />
    </div>
  );
}