'use client';

import { cn } from '@/lib/utils';
import { resolveImageUrl } from '@/lib/api';
import { FlowerMark } from '@/components/brand';

export function ProductImage({
  src,
  alt,
  className,
  priority = false,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  if (!src) {
    return (
      <div
        className={cn(
          'grid place-items-center bg-gradient-to-br from-brand-100 via-brand-50 to-brand-200 text-brand-400',
          className,
        )}
      >
        <FlowerMark className="h-12 w-12 opacity-70" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolveImageUrl(src)}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      className={cn('h-full w-full object-cover', className)}
    />
  );
}
