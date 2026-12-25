import { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/cn';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: 'sky' | 'emerald' | 'amber' | 'rose' | 'slate' | 'violet';
  hint?: string;
}

const tones = {
  sky: { iconBg: 'bg-sky-50 text-sky-600' },
  emerald: { iconBg: 'bg-emerald-50 text-emerald-600' },
  amber: { iconBg: 'bg-amber-50 text-amber-600' },
  rose: { iconBg: 'bg-rose-50 text-rose-600' },
  slate: { iconBg: 'bg-slate-100 text-slate-600' },
  violet: { iconBg: 'bg-violet-50 text-violet-600' },
};

export function StatCard({ label, value, icon: Icon, tone = 'slate', hint }: StatCardProps) {
  const palette = tones[tone];
  return (
    <div className="card p-5 transition hover:shadow-md hover:shadow-slate-200/50">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <div className={cn('flex h-9 w-9 items-center justify-center rounded-lg', palette.iconBg)}>
          <Icon className="h-4.5 w-4.5" />
        </div>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}
