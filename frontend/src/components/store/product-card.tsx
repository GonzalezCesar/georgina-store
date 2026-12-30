'use client';

import { Badge } from '@/components/ui/primitives';
import { BagIcon, HeartIcon, StarIcon } from '@/components/ui/icons';
import { cn, formatPrice } from '@/lib/utils';
import type { Product } from '@/lib/types';
import { ProductImage } from './product-image';

export function ProductCard({
  product,
  isFavorite,
  onOpen,
  onToggleFavorite,
  onQuickAdd,
  priority = false,
  preview = false,
}: {
  product: Product;
  isFavorite: boolean;
  onOpen: () => void;
  onToggleFavorite: () => void;
  onQuickAdd: () => void;
  priority?: boolean;
  preview?: boolean;
}) {
  const soldOut = !product.inStock || product.stock <= 0;
  const primary = product.images[0]?.url;
  const secondary = product.images[1]?.url;

  return (
    <article
      className={cn(
        'group relative flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-brand-100 bg-card/85 shadow-[0_10px_30px_-24px_rgba(63,42,50,0.35)] transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-soft',
        preview && 'pointer-events-none',
      )}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') onOpen();
      }}
      role="button"
      tabIndex={0}
      aria-label={`Ver ${product.title}`}
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-brand-50">
        <ProductImage
          src={primary}
          alt={product.title}
          className={cn(
            'absolute inset-0 transition duration-700 group-hover:scale-[1.04]',
            secondary && 'group-hover:opacity-0',
          )}
          priority={priority}
        />
        {secondary ? (
          <ProductImage
            src={secondary}
            alt={`${product.title} vista alternativa`}
            className="absolute inset-0 opacity-0 transition duration-700 group-hover:scale-[1.04] group-hover:opacity-100"
          />
        ) : null}

        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {soldOut ? <Badge tone="neutral">Agotado</Badge> : null}
          {product.isRecommended && !soldOut ? (
            <Badge tone="rose" className="gap-1">
              <StarIcon filled className="h-3 w-3" />
              Recomendado
            </Badge>
          ) : null}
        </div>

        <button
          type="button"
          aria-label={isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
          onClick={(event) => {
            event.stopPropagation();
            onToggleFavorite();
          }}
          className={cn(
            'absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full border border-brand-100/70 bg-card/85 text-ink-700 shadow-sm backdrop-blur transition hover:scale-105 hover:text-brand-600',
            isFavorite && 'border-brand-200 bg-brand-50 text-brand-600',
          )}
        >
          <HeartIcon filled={isFavorite} className="h-[18px] w-[18px]" />
        </button>

        <button
          type="button"
          aria-label="Añadir al carrito"
          disabled={soldOut}
          onClick={(event) => {
            event.stopPropagation();
            onQuickAdd();
          }}
          className={cn(
            'absolute bottom-3 right-3 grid h-11 w-11 place-items-center rounded-full bg-brand-600 text-on-primary shadow-lg transition hover:scale-105 hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-ink-300',
            'opacity-100 sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100',
          )}
        >
          <BagIcon className="h-[18px] w-[18px]" />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-1 px-4 pb-4 pt-3.5">
        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-brand-500">
          {product.category.name}
        </span>
        <h3 className="line-clamp-2 font-display text-lg leading-snug text-ink-900">
          {product.title}
        </h3>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-sm font-semibold text-ink-900">
            {formatPrice(product.price)}
          </span>
          {soldOut ? (
            <span className="text-[11px] font-medium text-ink-400">Sin stock</span>
          ) : (
            <span className="text-[11px] text-ink-500">{product.stock} disponibles</span>
          )}
        </div>
      </div>
    </article>
  );
}
