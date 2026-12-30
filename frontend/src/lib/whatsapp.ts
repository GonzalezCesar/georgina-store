import { formatPrice } from './utils';
import type { Order, Product } from './types';

export function getWhatsAppNumber(): string {
  return (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '584120637397').replace(/\D/g, '');
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${getWhatsAppNumber()}?text=${encodeURIComponent(message)}`;
}

export function openWhatsApp(message: string) {
  const url = buildWhatsAppUrl(message);
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function productWhatsAppMessage(product: Product): string {
  return [
    '¡Hola Georgina Atelier! 🌸',
    '',
    `Me interesa este producto: *${product.title}*`,
    `Precio: ${formatPrice(product.price)}`,
    product.inStock ? 'Está disponible en la tienda.' : 'Vi que está agotado, ¿tendrán reposición?',
    '',
    '¿Me puedes dar más información?',
  ].join('\n');
}

export function orderWhatsAppMessage(order: Order): string {
  const lines = [
    '¡Hola Georgina Atelier! 🌸',
    '',
    `Quiero confirmar mi pedido *#${order.id.slice(0, 8).toUpperCase()}*:`,
    '',
    ...order.items.map(
      (item) =>
        `• ${item.title} x${item.quantity} — ${formatPrice(item.subtotal)}`,
    ),
    '',
    `*Total: ${formatPrice(order.total)}*`,
  ];

  if (order.customerName) lines.push(`Nombre: ${order.customerName}`);
  if (order.customerPhone) lines.push(`Teléfono: ${order.customerPhone}`);
  if (order.note) lines.push(`Nota: ${order.note}`);

  lines.push('', '¿Me indican los datos de pago para completar la compra?');

  return lines.join('\n');
}

export function cartWhatsAppMessage(items: {
  title: string;
  quantity: number;
  price: number;
}[]): string {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return [
    '¡Hola Georgina Atelier! 🌸',
    '',
    'Quiero consultar por estos productos:',
    '',
    ...items.map(
      (item) => `• ${item.title} x${item.quantity} — ${formatPrice(item.price * item.quantity)}`,
    ),
    '',
    `*Total: ${formatPrice(total)}*`,
    '',
    '¿Me ayudan a completar el pedido?',
  ].join('\n');
}
