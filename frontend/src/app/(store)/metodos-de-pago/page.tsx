import type { Metadata } from 'next';
import { PaymentMethodsContent } from '@/components/store/payment-methods';

export const metadata: Metadata = {
  title: 'Métodos de pago',
  description:
    'Pago Móvil, efectivo, PayPal y Zelle. Solicita los datos de pago por WhatsApp.',
};

export default function PaymentMethodsPage() {
  return <PaymentMethodsContent />;
}
