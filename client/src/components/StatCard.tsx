type Props = {
    label: string;
    value: string;
    note: string;
  };
  
  export function StatCard({ label, value, note }: Props) {
    return (
      <div className="rounded-[16px] border border-[#E8EAF0] bg-white p-5">
        <div className="text-[13px] font-medium text-[#6B7280]">{label}</div>
        <div className="mt-1.5 text-[28px] font-bold text-[#111827]">{value}</div>
        <div className="mt-2.5 text-[13px] text-[#6B7280]">{note}</div>
      </div>
    );
  }