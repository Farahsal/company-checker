type Props = {
  label: string;
  value: string;
  note: string;
};

export function StatCard({ label, value, note }: Props) {
  return (
    <div className="rounded-[16px] border border-line bg-card p-5">
      <div className="text-[13px] font-medium text-muted">{label}</div>
      <div className="mt-1.5 text-[28px] font-bold text-ink">{value}</div>
      <div className="mt-2.5 text-[13px] text-muted">{note}</div>
    </div>
  );
}