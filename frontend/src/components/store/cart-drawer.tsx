'use client';

import { useState } from 'react';
import { Drawer } from '@/components/ui/overlays';
import { Button, EmptyState, Field, Input, Textarea } from '@/components/ui/primitives';
import { BagIcon, MinusIcon, PlusIcon, TrashIcon, WhatsAppIcon } from '@/components/ui/icons';
import { useStore } from '@/components/providers/store-provider';
import { useToast } from '@/components/providers/toast-provider';
import { ApiError, createOrder, trackEvent } from '@/lib/api';
import { formatPrice } from '@/lib/utils';
import { cartWhatsAppMessage, openWhatsApp, orderWhatsAppMessage } from '@/lib/whatsapp';
import { ProductImage } from './product-image';

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useStore();
  const { toast } = useToast();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleOrder = async () => {
    if (cart.length === 0) return;
    setSubmitting(true);

    try {
      const order = await createOrder({
        customerName: customerName.trim() || undefined,
        customerPhone: customerPhone.trim() || undefined,
        note: note.trim() || undefined,
        items: cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      });

      cart.forEach((item) => {
        void trackEvent({
          type: 'WHATSAPP_CLICK',
          productId: item.productId,
          categoryId: item.categoryId,
        });
      });

      openWhatsApp(orderWhatsAppMessage(order));
      clearCart();
      closeCart();
      setCustomerName('');
      setCustomerPhone('');
      setNote('');
      toast('Pedido registrado. Te esperamos en WhatsApp 🌸');
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'No pudimos registrar el pedido en este momento.';
      openWhatsApp(cartWhatsAppMessage(cart));
      toast(`${message} Te abrimos WhatsApp para completar la consulta.`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer
      open={isCartOpen}
      onClose={closeCart}
      title="Tu carrito"
      width="lg"
      footer={
        cart.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-ink-500">
              <span>Subtotal</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-brand-100 pt-2 text-sm">
              <span className="text-ink-500">Total</span>
              <span className="text-lg font-semibold text-ink-900">{formatPrice(total)}</span>
            </div>
            <Button
              className="w-full bg-[#25D366] hover:bg-[#1fb857]"
              onClick={handleOrder}
              disabled={submitting}
            >
              <WhatsAppIcon className="h-4 w-4" />
              {submitting ? 'Registrando pedido...' : 'Pedir por WhatsApp'}
            </Button>
            <p className="text-center text-[11px] leading-relaxed text-ink-400">
              Registraremos tu pedido como pendiente y te enviaremos el resumen por
              WhatsApp para coordinar el pago.
            </p>
          </div>
        ) : undefined
      }
    >
      {cart.length === 0 ? (
        <EmptyState
          title="Tu carrito está vacío"
          description="Explora la colección y añade tus piezas favoritas para pedirlas por WhatsApp."
          icon={<BagIcon className="h-9 w-9" />}
          action={
            <Button onClick={closeCart} variant="secondary">
              Seguir viendo la colección
            </Button>
          }
        />
      ) : (
        <div className="space-y-5">
          <div className="space-y-3">
            {cart.map((item) => (
              <div
                key={item.productId}
                className="flex gap-3 rounded-2xl border border-brand-100 bg-card/70 p-3"
              >
                <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-brand-50">
                  <ProductImage src={item.imageUrl} alt={item.title} className="h-full w-full" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-brand-500">
                        {item.categoryName}
                      </p>
                      <h3 className="line-clamp-2 font-display text-base leading-snug text-ink-900">
                        {item.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      aria-label={`Eliminar ${item.title}`}
                      onClick={() => removeFromCart(item.productId)}
                      className="rounded-full p-1.5 text-ink-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                    <div className="flex items-center gap-1 rounded-full border border-brand-200 bg-card p-0.5">
                      <button
                        type="button"
                        aria-label="Quitar uno"
                        disabled={item.quantity <= 1}
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="grid h-7 w-7 place-items-center rounded-full text-ink-700 hover:bg-brand-100 disabled:opacity-40"
                      >
                        <MinusIcon className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Añadir uno"
                        disabled={item.quantity >= item.stock}
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="grid h-7 w-7 place-items-center rounded-full text-ink-700 hover:bg-brand-100 disabled:opacity-40"
                      >
                        <PlusIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-ink-900">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-3 rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-500">
              Datos para tu pedido (opcional)
            </p>
            <Field label="Nombre">
              <Input
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="Tu nombre"
              />
            </Field>
            <Field label="Teléfono">
              <Input
                value={customerPhone}
                onChange={(event) => setCustomerPhone(event.target.value)}
                placeholder="Ej. 584120000000"
              />
            </Field>
            <Field label="Nota">
              <Textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Talla, color o cualquier detalle que debamos saber"
                className="min-h-20"
              />
            </Field>
          </div>
        </div>
      )}
    </Drawer>
  );
}
