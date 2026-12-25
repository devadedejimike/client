import { ReactNode } from 'react';
import { cn } from '../../lib/cn';

type Tone = 'slate' | 'sky' | 'emerald' | 'amber' | 'rose' | 'violet';

const tones: Record<Tone, string> = {
  slate: 'bg-slate-100 text-slate-700',
  sky: 'bg-sky-100 text-sky-700',
  emerald: 'bg-emerald-100 text-emerald-700',
  amber: 'bg-amber-100 text-amber-700',
  rose: 'bg-rose-100 text-rose-700',
  violet: 'bg-violet-100 text-violet-700',
};

export function Badge({ tone = 'slate', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <span className={cn('badge', tones[tone], className)}>{children}</span>;
}
