'use client';

import { useEffect, useState } from 'react';
import { Drawer, Modal } from '@/components/ui/overlays';
import { Button } from '@/components/ui/primitives';
import {
  BagIcon,
  HeartIcon,
  MinusIcon,
  PlusIcon,
  WhatsAppIcon,
} from '@/components/ui/icons';
import { useMediaQuery } from '@/hooks/use-media-query';
import { trackEvent } from '@/lib/api';
import { cn, formatPrice } from '@/lib/utils';
import { openWhatsApp, productWhatsAppMessage } from '@/lib/whatsapp';
import type { Product } from '@/lib/types';
import { ProductImage } from './product-image';
import { Lightbox } from './lightbox';

export function ProductQuickView({
  product,
  open,
  onClose,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
  preview = false,
}: {
  product: Product | null;
  open: boolean;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  preview?: boolean;
}) {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [selected, setSelected] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [lightbox, setLightbox] = useState(false);

  useEffect(() => {
    setSelected(0);
    setQuantity(1);
    setLightbox(false);
  }, [product?.id, open]);

  if (!product) return null;

  const soldOut = !product.inStock || product.stock <= 0;
  const images = product.images.map((image) => image.url);
  const title = preview ? 'Vista previa del producto' : 'Detalle del producto';

  const handleWhatsApp = () => {
    if (preview) return;
    void trackEvent({
      type: 'WHATSAPP_CLICK',
      productId: product.id,
      categoryId: product.categoryId,
    });
    openWhatsApp(productWhatsAppMessage(product));
  };

  const actions = (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-[0.16em] text-ink-500">
          Cantidad
        </span>
        <div className="flex items-center gap-1 rounded-full border border-brand-200 bg-card p-1">
          <button
            type="button"
            aria-label="Quitar uno"
            disabled={quantity <= 1}
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            className="grid h-8 w-8 place-items-center rounded-full text-ink-700 transition hover:bg-brand-100 disabled:opacity-40"
          >
            <MinusIcon className="h-4 w-4" />
          </button>
          <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
          <button
            type="button"
            aria-label="Añadir uno"
            disabled={quantity >= product.stock}
            onClick={() => setQuantity((value) => Math.min(product.stock, value + 1))}
            className="grid h-8 w-8 place-items-center rounded-full text-ink-700 transition hover:bg-brand-100 disabled:opacity-40"
          >
            <PlusIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Button variant="outline" onClick={handleWhatsApp} disabled={preview}>
          <WhatsAppIcon className="h-4 w-4" />
          Preguntar por WhatsApp
        </Button>
        <Button
          onClick={() => onAddToCart(product, quantity)}
          disabled={soldOut}
        >
          <BagIcon className="h-4 w-4" />
          {soldOut ? 'Agotado' : 'Agregar al carrito'}
        </Button>
      </div>
    </div>
  );

  const content = (
    <div className="grid gap-6 md:grid-cols-[1.05fr_1fr]">
      <div>
        <button
          type="button"
          onClick={() => images.length > 0 && setLightbox(true)}
          className="group relative block w-full overflow-hidden rounded-3xl border border-brand-100 bg-brand-50"
          aria-label="Abrir galería"
        >
          <div className="aspect-[3/4]">
            <ProductImage
              src={images[selected]}
              alt={product.title}
              priority
              className="transition duration-500 group-hover:scale-[1.03]"
            />
          </div>
          <span className="absolute bottom-3 right-3 rounded-full bg-card/90 px-3 py-1 text-[11px] font-medium text-ink-700 shadow-sm">
            Ver galería · {images.length || 1}
          </span>
        </button>

        {images.length > 1 ? (
          <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
            {images.map((image, index) => (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => setSelected(index)}
                aria-label={`Ver imagen ${index + 1}`}
                className={cn(
                  'h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-brand-50 transition',
                  selected === index
                    ? 'border-brand-500'
                    : 'border-transparent opacity-70 hover:opacity-100',
                )}
              >
                <ProductImage src={image} alt="" className="h-full w-full" />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex flex-col">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-brand-500">
              {product.category.name}
            </span>
            <h2 className="mt-1 font-display text-3xl leading-tight text-ink-900">
              {product.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onToggleFavorite}
            aria-label={isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
            className={cn(
              'grid h-10 w-10 shrink-0 place-items-center rounded-full border border-brand-200 bg-card text-ink-700 transition hover:text-brand-600',
              isFavorite && 'border-brand-300 bg-brand-50 text-brand-600',
            )}
          >
            <HeartIcon filled={isFavorite} className="h-[18px] w-[18px]" />
          </button>
        </div>

        <p className="mt-3 text-2xl font-semibold text-ink-900">
          {formatPrice(product.price)}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {soldOut ? (
            <span className="inline-flex items-center rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-600">
              Agotado por ahora
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              Disponible · {product.stock} en stock
            </span>
          )}
          {product.isRecommended ? (
            <span className="inline-flex items-center rounded-full bg-brand-100 px-3 py-1 text-xs font-medium text-brand-700">
              Recomendado
            </span>
          ) : null}
        </div>

        <div className="mt-6 border-t border-brand-100 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-500">
            Descripción
          </h3>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-700">
            {product.description}
          </p>
        </div>

        {isDesktop ? (
          <div className="mt-6 border-t border-brand-100 pt-5">{actions}</div>
        ) : null}

        <div className="mt-6 rounded-2xl bg-brand-50/80 p-4 text-xs leading-relaxed text-ink-500">
          ¿Tienes dudas con la talla o el color? Escríbenos por WhatsApp y te
          ayudamos a elegir. También puedes consultar nuestros métodos de pago.
        </div>
      </div>
    </div>
  );

  return (
    <>
      {isDesktop ? (
        <Modal open={open} onClose={onClose} title={title} size="2xl">
          {content}
        </Modal>
      ) : (
        <Drawer open={open} onClose={onClose} title={title} width="xl" footer={actions}>
          {content}
        </Drawer>
      )}

      {lightbox ? (
        <Lightbox
          images={images}
          initialIndex={selected}
          title={product.title}
          onClose={() => setLightbox(false)}
        />
      ) : null}
    </>
  );
}
