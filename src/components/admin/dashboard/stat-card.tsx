interface StatCardProps {
  label: string;
  value: string;
  sub: string;
  highlight?: boolean;
}

export function StatCard({ label, value, sub, highlight }: StatCardProps) {
  return (
    <div className="rounded-[20px] border border-line bg-paper p-4 sm:p-6">
      <div className="text-[12.5px] uppercase tracking-[0.08em] text-taupe">
        {label}
      </div>
      <div className="mt-2 font-display text-[26px] font-semibold sm:mt-2.5 sm:text-[32px]">
        {value}
      </div>
      <div
        className={`mt-1.5 text-[13px] ${highlight ? "text-[#A97F2C]" : "text-taupe"}`}
      >
        {sub}
      </div>
    </div>
  );
}
