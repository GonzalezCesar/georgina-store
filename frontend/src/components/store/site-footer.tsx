'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Logo, FloralDivider } from '@/components/brand';
import { trackEvent } from '@/lib/api';
import { openWhatsApp } from '@/lib/whatsapp';
import { CreditCardIcon, WhatsAppIcon } from '@/components/ui/icons';

export function SiteFooter() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const handleWhatsApp = () => {
    void trackEvent({ type: 'WHATSAPP_CLICK' });
    openWhatsApp('¡Hola Georgina Atelier! 🌸 Quisiera más información sobre sus productos.');
  };

  return (
    <footer className="mt-20 border-t border-brand-100 bg-card/55">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-500">
              Vestidos y accesorios seleccionados con cariño para acompañarte en cada
              momento. Atención cercana, compra sencilla y pedidos por WhatsApp.
            </p>
            <FloralDivider className="mt-6 justify-start" />
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-500">
              Tienda
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-700">
              <li>
                <Link href="/#catalogo" className="transition hover:text-brand-700">
                  Catálogo completo
                </Link>
              </li>
              <li>
                <Link href="/metodos-de-pago" className="transition hover:text-brand-700">
                  Métodos de pago
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handleWhatsApp}
                  className="inline-flex items-center gap-1.5 transition hover:text-brand-700"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Pedir por WhatsApp
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-500">
              Pagos aceptados
            </h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {['Pago Móvil', 'Efectivo', 'PayPal', 'Zelle'].map((method) => (
                <span
                  key={method}
                  className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-card/70 px-3 py-1.5 text-xs text-ink-700"
                >
                  <CreditCardIcon className="h-3.5 w-3.5 text-brand-500" />
                  {method}
                </span>
              ))}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-ink-500">
              Solicita los datos de pago directamente por WhatsApp antes de transferir.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-brand-100 pt-6 text-xs text-ink-400 sm:flex-row">
          <p>© {year ?? ''} Georgina Atelier. Todos los derechos reservados.</p>
          <Link href="/admin/login" className="transition hover:text-brand-700">
            Acceso administración
          </Link>
        </div>
      </div>
    </footer>
  );
}
