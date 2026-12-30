'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { resolveImageUrl } from '@/lib/api';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '@/components/ui/icons';
import { ProductImage } from './product-image';

export function Lightbox({
  images,
  initialIndex,
  title,
  onClose,
}: {
  images: string[];
  initialIndex: number;
  title: string;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setIndex(initialIndex);
    setZoomed(false);
  }, [initialIndex]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') {
        setIndex((current) => (current - 1 + images.length) % images.length);
        setZoomed(false);
      }
      if (event.key === 'ArrowRight') {
        setIndex((current) => (current + 1) % images.length);
        setZoomed(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [images.length, onClose]);

  if (images.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex flex-col bg-ink-900/85 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Galería de ${title}`}
    >
      <div className="flex items-center justify-between text-white">
        <span className="text-sm text-white/70">
          {index + 1} / {images.length}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoomed((value) => !value)}
            className="rounded-full border border-white/20 px-3 py-1.5 text-xs text-white/85 transition hover:bg-white/10"
          >
            {zoomed ? 'Reducir' : 'Zoom'}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar galería"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-white transition hover:bg-white/10"
          >
            <CloseIcon />
          </button>
        </div>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-auto py-4">
        {images.length > 1 ? (
          <button
            type="button"
            aria-label="Imagen anterior"
            onClick={() => {
              setIndex((current) => (current - 1 + images.length) % images.length);
              setZoomed(false);
            }}
            className="absolute left-0 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-ink-900/40 text-white backdrop-blur transition hover:bg-white/10"
          >
            <ChevronLeftIcon />
          </button>
        ) : null}

        <button
          type="button"
          className={cn(
            'max-h-full max-w-full cursor-zoom-in transition',
            zoomed && 'cursor-zoom-out',
          )}
          onClick={() => setZoomed((value) => !value)}
          aria-label={zoomed ? 'Reducir imagen' : 'Ampliar imagen'}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={resolveImageUrl(images[index])}
            alt={`${title} ${index + 1}`}
            className={cn(
              'max-h-[72vh] w-auto max-w-full rounded-xl object-contain transition duration-300',
              zoomed && 'max-h-none max-w-none scale-150',
            )}
          />
        </button>

        {images.length > 1 ? (
          <button
            type="button"
            aria-label="Imagen siguiente"
            onClick={() => {
              setIndex((current) => (current + 1) % images.length);
              setZoomed(false);
            }}
            className="absolute right-0 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-ink-900/40 text-white backdrop-blur transition hover:bg-white/10"
          >
            <ChevronRightIcon />
          </button>
        ) : null}
      </div>

      <div className="no-scrollbar flex justify-center gap-2 overflow-x-auto pb-1">
        {images.map((image, imageIndex) => (
          <button
            key={`${image}-${imageIndex}`}
            type="button"
            onClick={() => {
              setIndex(imageIndex);
              setZoomed(false);
            }}
            className={cn(
              'h-14 w-11 shrink-0 overflow-hidden rounded-lg border-2 transition',
              imageIndex === index ? 'border-white' : 'border-transparent opacity-60',
            )}
            aria-label={`Ver imagen ${imageIndex + 1}`}
          >
            <ProductImage src={image} alt="" className="h-full w-full" />
          </button>
        ))}
      </div>
    </div>
  );
}
