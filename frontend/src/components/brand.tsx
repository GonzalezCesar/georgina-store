import { cn } from '@/lib/utils';

export function FlowerMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden
      className={cn('h-8 w-8', className)}
      fill="none"
    >
      <path
        d="M24 8c4.5 4.5 4.5 10.5 0 15-4.5-4.5-4.5-10.5 0-15Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M14 17c6-1.8 11 1.2 13 7-6 1.8-11-1.2-13-7Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M34 17c-6-1.8-11 1.2-13 7 6 1.8 11-1.2 13-7Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M24 22c3 0 5 2 5 5s-2 5-5 5-5-2-5-5 2-5 5-5Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path d="M24 32v8M20 37c2 1.5 6 1.5 8 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-100 text-brand-600">
        <FlowerMark className="h-7 w-7" />
      </span>
      {!compact ? (
        <span className="leading-none">
          <span className="block font-display text-xl tracking-wide text-ink-900">
            Georgina
          </span>
          <span className="block text-[10px] font-medium uppercase tracking-[0.34em] text-brand-600">
            Atelier
          </span>
        </span>
      ) : null}
    </span>
  );
}

export function FloralCorner({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 260 260"
      aria-hidden
      className={cn('pointer-events-none absolute text-brand-400', className)}
      fill="none"
    >
      <g stroke="currentColor" strokeWidth="1.2" opacity="0.42">
        <path d="M34 30c18 18 18 44 0 62-18-18-18-44 0-62Z" />
        <path d="M8 56c24-8 46 6 54 30-24 8-46-6-54-30Z" />
        <path d="M60 56c-24-8-46 6-54 30 24 8 46-6 54-30Z" />
        <circle cx="34" cy="62" r="5" fill="currentColor" stroke="none" />
        <path d="M132 8c14 14 14 34 0 48-14-14-14-34 0-48Z" />
        <path d="M112 28c18-6 34 4 40 22-18 6-34-4-40-22Z" />
        <path d="M152 28c-18-6-34 4-40 22 18 6 34-4 40-22Z" />
        <path d="M120 210c16 16 16 38 0 54-16-16-16-38 0-54Z" />
        <path d="M96 232c20-7 38 4 45 24-20 7-38-4-45-24Z" />
        <path d="M144 232c-20-7-38 4-45 24 20 7 38-4 45-24Z" />
      </g>
    </svg>
  );
}

export function FloralDivider({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center justify-center gap-3 text-brand-300', className)}>
      <span className="h-px w-14 bg-gradient-to-r from-transparent to-brand-300" />
      <FlowerMark className="h-5 w-5" />
      <span className="h-px w-14 bg-gradient-to-l from-transparent to-brand-300" />
    </div>
  );
}
