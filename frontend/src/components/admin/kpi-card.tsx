'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function KpiCard({
  label,
  value,
  hint,
  icon,
  tone = 'rose',
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: ReactNode;
  tone?: 'rose' | 'green' | 'amber' | 'blue' | 'neutral';
}) {
  const tones = {
    rose: 'bg-brand-100 text-brand-700',
    green: 'bg-emerald-100 text-emerald-700',
    amber: 'bg-amber-100 text-amber-700',
    blue: 'bg-sky-100 text-sky-700',
    neutral: 'bg-stone-100 text-stone-600',
  } as const;

  return (
    <div className="rounded-3xl border border-brand-100 bg-white/75 p-5 shadow-[0_10px_30px_-28px_rgba(63,42,50,0.4)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-400">
            {label}
          </p>
          <p className="mt-2 font-display text-3xl text-ink-900">{value}</p>
        </div>
        <span className={cn('grid h-10 w-10 place-items-center rounded-2xl', tones[tone])}>
          {icon}
        </span>
      </div>
      {hint ? <p className="mt-3 text-xs text-ink-400">{hint}</p> : null}
    </div>
  );
}
