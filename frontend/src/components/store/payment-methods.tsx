'use client';

import { Button } from '@/components/ui/primitives';
import { FloralDivider } from '@/components/brand';
import {
  CreditCardIcon,
  EuroIcon,
  ExternalIcon,
  SparkleIcon,
  WhatsAppIcon,
} from '@/components/ui/icons';
import { trackEvent } from '@/lib/api';
import { openWhatsApp } from '@/lib/whatsapp';

const methods = [
  {
    title: 'Pago Móvil',
    description:
      'Transferencia inmediata desde tu banco. Te compartimos los datos de la cuenta y el teléfono asociado al confirmar tu pedido.',
    icon: CreditCardIcon,
    tag: 'Venezuela',
  },
  {
    title: 'Efectivo',
    description:
      'Puedes pagar en efectivo al momento de la entrega o retiro. Coordinamos contigo el punto de encuentro.',
    icon: EuroIcon,
    tag: 'Entrega coordinada',
  },
  {
    title: 'PayPal',
    description:
      'Ideal si estás fuera del país. Te enviamos el enlace de pago seguro de PayPal con el monto total de tu pedido.',
    icon: ExternalIcon,
    tag: 'Internacional',
  },
  {
    title: 'Zelle',
    description:
      'Transferencia en dólares desde tu banco estadounidense. Solicita los datos de la cuenta por WhatsApp.',
    icon: SparkleIcon,
    tag: 'USD',
  },
];

export function PaymentMethodsContent() {
  const handleWhatsApp = () => {
    void trackEvent({ type: 'WHATSAPP_CLICK' });
    openWhatsApp(
      '¡Hola Georgina Atelier! 🌸 Quisiera recibir los datos de pago para completar mi compra. ¿Me los pueden enviar?',
    );
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-[2rem] border border-brand-100 bg-card/65 px-6 py-10 text-center shadow-soft sm:px-12">
        <div className="floral-bg absolute inset-0 opacity-70" aria-hidden />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-brand-700">
            <CreditCardIcon className="h-3.5 w-3.5" />
            Compra segura
          </span>
          <h1 className="mt-5 font-display text-4xl text-ink-900 sm:text-5xl">
            Métodos de pago
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-ink-500">
            Elige la opción que prefieras. Antes de transferir, escríbenos por
            WhatsApp para confirmar el total y recibir los datos actualizados.
          </p>
          <FloralDivider className="mt-6" />
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {methods.map((method) => {
          const Icon = method.icon;
          return (
            <article
              key={method.title}
              className="group rounded-3xl border border-brand-100 bg-card/70 p-6 shadow-[0_10px_30px_-26px_rgba(63,42,50,0.4)] transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-brand-600">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-brand-600">
                  {method.tag}
                </span>
              </div>
              <h2 className="mt-4 font-display text-2xl text-ink-900">{method.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">
                {method.description}
              </p>
            </article>
          );
        })}
      </div>

      <div className="mt-8 rounded-3xl bg-brand-600 px-6 py-8 text-center text-on-primary sm:px-12">
        <h2 className="font-display text-2xl sm:text-3xl">¿Lista para completar tu compra?</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-on-primary/80">
          Pide los datos de pago por WhatsApp. Te atendemos personalmente para
          confirmar disponibilidad, envío y forma de pago.
        </p>
        <Button
          className="mt-5 bg-card text-brand-700 hover:bg-brand-50"
          onClick={handleWhatsApp}
        >
          <WhatsAppIcon className="h-4 w-4" />
          Pedir los datos por WhatsApp
        </Button>
      </div>

      <p className="mt-6 text-center text-xs leading-relaxed text-ink-400">
        Georgina Atelier nunca solicita contraseñas ni datos bancarios por medios
        distintos a nuestros canales oficiales. Confirma siempre el número de
        WhatsApp de la tienda.
      </p>
    </div>
  );
}
