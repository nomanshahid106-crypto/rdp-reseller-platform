import type { ReactNode } from 'react';

export default function StatCard({ label, value, icon }: { label: string; value: any; icon?: ReactNode }) {
  return (
    <div className="card p-5 flex items-start gap-4">
      {icon && (
        <span className="flex items-center justify-center w-11 h-11 rounded-[10px] bg-[#e8f2fd] text-brand shrink-0">
          {icon}
        </span>
      )}
      <div className="min-w-0">
        <p className="text-slate-500 text-[13px] font-medium tracking-wide">{label}</p>
        <p className="text-ink text-[26px] leading-tight font-bold mt-1 tracking-[-0.01em]">{value}</p>
      </div>
    </div>
  );
}
