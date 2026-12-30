'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { useToast } from '@/components/providers/toast-provider';
import { useDebounce } from '@/hooks/use-debounce';
import { Badge, Button, EmptyState, Input, Skeleton } from '@/components/ui/primitives';
import { Drawer } from '@/components/ui/overlays';
import {
  CheckIcon,
  OrdersIcon,
  SearchIcon,
  TrashIcon,
  WhatsAppIcon,
} from '@/components/ui/icons';
import { ProductImage } from '@/components/store/product-image';
import { ApiError, getOrders, updateOrderStatus } from '@/lib/api';
import { cn, formatDateTime, formatPrice, shortId } from '@/lib/utils';
import type { Order, OrderStatus } from '@/lib/types';

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Pendiente',
  COMPLETED: 'Vendido',
  CANCELLED: 'Cancelado',
};

function statusTone(status: OrderStatus) {
  if (status === 'COMPLETED') return 'green' as const;
  if (status === 'CANCELLED') return 'red' as const;
  return 'amber' as const;
}

const FILTERS: { value: OrderStatus | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'Todos' },
  { value: 'PENDING', label: 'Pendientes' },
  { value: 'COMPLETED', label: 'Vendidos' },
  { value: 'CANCELLED', label: 'Cancelados' },
];

export default function AdminOrdersPage() {
  const { token } = useAuth();
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<OrderStatus | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Order | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const debouncedSearch = useDebounce(search, 350);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    getOrders(
      {
        status: filter === 'ALL' ? undefined : filter,
        search: debouncedSearch.trim() || undefined,
        limit: 100,
      },
      token,
      controller.signal,
    )
      .then((response) => {
        if (!cancelled) setOrders(response.items);
      })
      .catch((requestError) => {
        if (cancelled) return;
        if (requestError instanceof DOMException && requestError.name === 'AbortError') return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'No pudimos cargar los pedidos.',
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [token, filter, debouncedSearch, refreshTick]);

  const handleStatus = async (order: Order, status: 'COMPLETED' | 'CANCELLED') => {
    if (!token) return;
    setActionLoading(true);

    try {
      const updated = await updateOrderStatus(order.id, status, token);
      setOrders((current) => {
        const shouldStayVisible = filter === 'ALL' || filter === updated.status;
        if (!shouldStayVisible) {
          return current.filter((item) => item.id !== updated.id);
        }
        return current.map((item) => (item.id === updated.id ? updated : item));
      });
      setSelected((current) => (current?.id === updated.id ? updated : current));
      toast(
        status === 'COMPLETED'
          ? 'Pedido marcado como vendido. El stock fue actualizado.'
          : 'Pedido cancelado',
      );
    } catch (actionError) {
      toast(
        actionError instanceof ApiError
          ? actionError.message
          : 'No pudimos actualizar el pedido',
        'error',
      );
    } finally {
      setActionLoading(false);
    }
  };

  const pendingCount = orders.filter((order) => order.status === 'PENDING').length;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-brand-500">
          Ventas
        </p>
        <h1 className="mt-1 font-display text-3xl text-ink-900 sm:text-4xl">
          Pedidos por WhatsApp
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          Revisa cada pedido, confirma el pago y marca las ventas completadas.
          {pendingCount > 0 ? ` Tienes ${pendingCount} pendientes.` : ''}
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-3xl border border-brand-100 bg-white/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={cn(
                'rounded-full border px-3.5 py-2 text-xs font-medium transition',
                filter === item.value
                  ? 'border-brand-600 bg-brand-600 text-white'
                  : 'border-brand-200 bg-white/70 text-ink-600 hover:border-brand-400 hover:text-brand-700',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <label className="relative w-full sm:max-w-xs">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por cliente o pedido..."
            className="pl-10"
          />
        </label>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
          <button
            type="button"
            onClick={() => setRefreshTick((value) => value + 1)}
            className="ml-2 underline"
          >
            Reintentar
          </button>
        </div>
      ) : null}

      {loading && orders.length === 0 ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-24 rounded-3xl" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          title="No hay pedidos con este filtro"
          description="Cuando una clienta pida por WhatsApp, el pedido aparecerá aquí automáticamente."
          icon={<OrdersIcon className="h-9 w-9" />}
        />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <button
              key={order.id}
              type="button"
              onClick={() => setSelected(order)}
              className="grid w-full gap-3 rounded-3xl border border-brand-100 bg-white/75 p-4 text-left shadow-[0_10px_30px_-30px_rgba(63,42,50,0.4)] transition hover:border-brand-200 hover:shadow-card sm:grid-cols-[1.2fr_1fr_0.7fr_0.7fr_auto] sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-ink-900">
                    #{shortId(order.id)}
                  </span>
                  <Badge tone={statusTone(order.status)}>
                    {STATUS_LABELS[order.status]}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-ink-400">{formatDateTime(order.createdAt)}</p>
              </div>

              <div>
                <p className="text-sm text-ink-900">{order.customerName || 'Cliente sin nombre'}</p>
                <p className="mt-0.5 text-xs text-ink-400">
                  {order.customerPhone || 'Sin teléfono'} · {order.items.length} producto(s)
                </p>
              </div>

              <div className="text-sm font-semibold text-ink-900">
                {formatPrice(order.total)}
              </div>

              <div className="flex -space-x-2">
                {order.items.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="h-10 w-9 overflow-hidden rounded-lg border-2 border-white bg-brand-50"
                  >
                    <ProductImage src={item.imageUrl} alt={item.title} className="h-full w-full" />
                  </div>
                ))}
                {order.items.length > 3 ? (
                  <span className="grid h-10 w-9 place-items-center rounded-lg border-2 border-white bg-brand-100 text-[10px] font-semibold text-brand-700">
                    +{order.items.length - 3}
                  </span>
                ) : null}
              </div>

              <span className="text-xs font-medium text-brand-600">Ver detalle →</span>
            </button>
          ))}
        </div>
      )}

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Pedido #${shortId(selected.id)}` : 'Pedido'}
        width="lg"
        footer={
          selected?.status === 'PENDING' ? (
            <div className="grid gap-2 sm:grid-cols-2">
              <Button
                variant="outline"
                onClick={() => handleStatus(selected, 'CANCELLED')}
                disabled={actionLoading}
                className="border-red-200 text-red-600 hover:border-red-300 hover:bg-red-50"
              >
                <TrashIcon className="h-4 w-4" />
                Cancelar pedido
              </Button>
              <Button
                onClick={() => handleStatus(selected, 'COMPLETED')}
                disabled={actionLoading}
              >
                <CheckIcon className="h-4 w-4" />
                {actionLoading ? 'Actualizando...' : 'Marcar como vendido'}
              </Button>
            </div>
          ) : undefined
        }
      >
        {selected ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={statusTone(selected.status)}>
                {STATUS_LABELS[selected.status]}
              </Badge>
              <span className="text-xs text-ink-400">{formatDateTime(selected.createdAt)}</span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-brand-50/70 p-4">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">
                  Cliente
                </p>
                <p className="mt-1 text-sm text-ink-900">
                  {selected.customerName || 'Sin nombre'}
                </p>
                <p className="text-xs text-ink-500">
                  {selected.customerPhone || 'Sin teléfono'}
                </p>
              </div>
              <div className="rounded-2xl bg-brand-50/70 p-4">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">
                  Total
                </p>
                <p className="mt-1 font-display text-2xl text-ink-900">
                  {formatPrice(selected.total)}
                </p>
                <p className="text-xs text-ink-500">{selected.items.length} producto(s)</p>
              </div>
            </div>

            {selected.note ? (
              <div className="rounded-2xl border border-brand-100 bg-white/70 p-4">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-400">
                  Nota de la clienta
                </p>
                <p className="mt-1 text-sm text-ink-700">{selected.note}</p>
              </div>
            ) : null}

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-500">
                Productos
              </h3>
              <div className="mt-3 space-y-2">
                {selected.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3 rounded-2xl border border-brand-100 bg-white/70 p-3"
                  >
                    <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-brand-50">
                      <ProductImage src={item.imageUrl} alt={item.title} className="h-full w-full" />
                    </div>
                    <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-ink-900">{item.title}</p>
                        <p className="text-xs text-ink-400">
                          {item.categoryName} · {item.quantity} × {formatPrice(item.price)}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-ink-900">
                        {formatPrice(item.subtotal)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {selected.status === 'PENDING' ? (
              <div className="flex items-start gap-2 rounded-2xl bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">
                <WhatsAppIcon className="mt-0.5 h-4 w-4 shrink-0" />
                Al marcar el pedido como vendido, se descontará automáticamente el
                stock de cada producto. Verifica el pago antes de confirmar.
              </div>
            ) : null}
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
