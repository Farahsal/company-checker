import { StatCard } from "../components/StatCard";
import { QuickDrop } from "../components/QuickDrop";
import { NeedsAttention } from "../components/NeedsAttention";
import { CommonMistakes } from "../components/CommonMistakes";
import { RecentChecks } from "../components/RecentChecks";

export default function Home() {
  return (
    <div className="p-10">
      <h1 className="text-[28px] font-bold text-[#111827]">Good afternoon, Farah</h1>
      <p className="mt-1.5 text-base text-[#6B7280]">
        2 of your last 5 files need fixes.
      </p>
      <QuickDrop />
      <div className="mt-6 grid grid-cols-3 gap-4">
        <StatCard label="Pass rate" value="67%" note="16 of 24 files passed" />
        <StatCard label="Average score" value="81" note="Just above the pass mark of 80" />
        <StatCard label="This week" value="5 checks" note="3 passed, 2 need fixes" />
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4">
        <NeedsAttention />
        <CommonMistakes />
       
      </div>
      <RecentChecks />
    </div>
  );
}