import Link from 'next/link';
import { Suspense } from 'react';
import { connection } from 'next/server';
import { serverRequest } from '@/lib/api';
import type { Category, ProductListResponse } from '@/lib/types';
import { Hero } from '@/components/store/hero';
import { Storefront } from '@/components/store/storefront';
import { CatalogSkeleton } from '@/components/store/catalog-skeleton';
import { StorefrontError } from '@/components/store/storefront-error';
import { CreditCardIcon, WhatsAppIcon } from '@/components/ui/icons';

async function CatalogData() {
  await connection();

  let categories: Category[];
  let products: ProductListResponse;

  try {
    [categories, products] = await Promise.all([
      serverRequest<Category[]>('/categories'),
      serverRequest<ProductListResponse>('/products?limit=100'),
    ]);
  } catch {
    return <StorefrontError />;
  }

  return (
    <Storefront
      initialCategories={categories}
      initialProducts={products.items}
      initialTotal={products.total}
    />
  );
}

const whatsappNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '584120000000').replace(
  /\D/g,
  '',
);

export default function HomePage() {
  return (
    <>
      <Hero />

      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogData />
      </Suspense>

      <section className="mx-auto mt-16 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] border border-brand-100 bg-card/65 px-6 py-8 sm:px-10">
          <div className="floral-bg-soft absolute inset-0 opacity-70" aria-hidden />
          <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-brand-600">
                <CreditCardIcon className="h-4 w-4" />
                Paga como prefieras
              </span>
              <h2 className="mt-2 font-display text-3xl text-ink-900">
                Pago Móvil, efectivo, PayPal y Zelle
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">
                Solicita los datos de pago por WhatsApp y te acompañamos hasta
                completar tu compra.
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                href="/metodos-de-pago"
                className="inline-flex h-11 items-center justify-center rounded-full border border-brand-300 bg-card/80 px-5 text-sm font-medium text-brand-700 transition hover:border-brand-500 hover:bg-brand-50"
              >
                Ver métodos de pago
              </Link>
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 text-sm font-semibold text-white transition hover:brightness-95"
              >
                <WhatsAppIcon className="h-4 w-4" />
                Escríbenos
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
