type Props = { passed: boolean };

export function StatusPill({ passed }: Props) {
  if (passed) {
    return (
      <span className="rounded-full bg-[#ECFDF3] px-2.5 py-0.5 text-xs font-semibold text-[#15803D]">
        Passed
      </span>
    );
  }
  return (
    <span className="rounded-full bg-[#FEF2F2] px-2.5 py-0.5 text-xs font-semibold text-[#B91C1C]">
      Needs fixes
    </span>
  );
}