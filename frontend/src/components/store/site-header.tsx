'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { Logo } from '@/components/brand';
import { useStore } from '@/components/providers/store-provider';
import { trackEvent } from '@/lib/api';
import { openWhatsApp } from '@/lib/whatsapp';
import {
  BagIcon,
  CreditCardIcon,
  HeartIcon,
  SearchIcon,
  WhatsAppIcon,
} from '@/components/ui/icons';

export function SiteHeader() {
  const {
    cartCount,
    favoritesCount,
    searchQuery,
    setSearchQuery,
    openCart,
    openFavorites,
  } = useStore();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
  };

  const handleWhatsApp = () => {
    void trackEvent({ type: 'WHATSAPP_CLICK' });
    openWhatsApp(
      '¡Hola Georgina Atelier! 🌸 Quisiera recibir información sobre los vestidos y accesorios disponibles.',
    );
  };

  return (
    <header className="sticky top-0 z-50 border-b border-brand-100/80 glass">
      <div className="bg-brand-600 px-4 py-1.5 text-center text-[11px] font-medium tracking-wide text-on-primary">
        Envíos a todo el país · Atención personalizada por WhatsApp
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" aria-label="Georgina Atelier, ir al inicio">
            <Logo />
          </Link>

          <div className="hidden flex-1 justify-center px-6 lg:flex">
            <label className="relative w-full max-w-md">
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-400" />
              <input
                ref={inputRef}
                value={searchQuery}
                onChange={(event) => handleSearch(event.target.value)}
                placeholder="Buscar vestidos, accesorios..."
                aria-label="Buscar productos"
                className="h-11 w-full rounded-full border border-brand-200 bg-card/80 pl-11 pr-10 text-sm text-ink-900 outline-none transition placeholder:text-ink-300 focus:border-brand-400 focus:ring-2 focus:ring-brand-200/60"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-400 transition hover:bg-brand-100 hover:text-brand-700"
                  aria-label="Limpiar búsqueda"
                >
                  ×
                </button>
              ) : null}
            </label>
          </div>

          <nav className="flex items-center gap-0.5 sm:gap-1" aria-label="Acciones de la tienda">
            <Link
              href="/metodos-de-pago"
              className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-ink-700 transition hover:bg-brand-100/70 hover:text-brand-700 md:inline-flex"
            >
              <CreditCardIcon className="h-4 w-4" />
              Métodos de pago
            </Link>

            <button
              type="button"
              onClick={handleWhatsApp}
              className="hidden h-10 items-center gap-1.5 rounded-full bg-[#25D366] px-3.5 text-xs font-semibold text-white transition hover:brightness-95 sm:inline-flex"
            >
              <WhatsAppIcon className="h-4 w-4" />
              WhatsApp
            </button>

            <button
              type="button"
              onClick={openFavorites}
              aria-label="Abrir favoritos"
              className="relative grid h-10 w-10 place-items-center rounded-full text-ink-700 transition hover:bg-brand-100 hover:text-brand-700"
            >
              <HeartIcon className="h-[19px] w-[19px]" />
              {favoritesCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-on-primary">
                  {favoritesCount}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label="Abrir carrito"
              className="relative grid h-10 w-10 place-items-center rounded-full text-ink-700 transition hover:bg-brand-100 hover:text-brand-700"
            >
              <BagIcon className="h-[19px] w-[19px]" />
              {cartCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-on-primary">
                  {cartCount}
                </span>
              ) : null}
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <label className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={searchQuery}
              onChange={(event) => handleSearch(event.target.value)}
              placeholder="Buscar productos..."
              aria-label="Buscar productos"
              className="h-10 w-full rounded-full border border-brand-200 bg-card/80 pl-10 pr-9 text-sm outline-none transition placeholder:text-ink-300 focus:border-brand-400 focus:ring-2 focus:ring-brand-200/60"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-400"
                aria-label="Limpiar búsqueda"
              >
                ×
              </button>
            ) : null}
          </label>
          <Link
            href="/metodos-de-pago"
            aria-label="Métodos de pago"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-brand-200 bg-card/70 text-ink-700"
          >
            <CreditCardIcon className="h-[18px] w-[18px]" />
          </Link>
          <button
            type="button"
            onClick={handleWhatsApp}
            aria-label="Escribir por WhatsApp"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#25D366] text-white"
          >
            <WhatsAppIcon className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>
    </header>
  );
}
