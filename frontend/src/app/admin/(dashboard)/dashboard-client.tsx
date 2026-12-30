'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/providers/auth-provider';
import { KpiCard } from '@/components/admin/kpi-card';
import {
  CategoryPerformanceChart,
  RevenuePieChart,
  SalesTrendChart,
  TopProductsPanel,
} from '@/components/admin/charts';
import { Button, Skeleton } from '@/components/ui/primitives';
import {
  BagIcon,
  CursorClickIcon,
  EuroIcon,
  EyeIcon,
  OrdersIcon,
  StarIcon,
} from '@/components/ui/icons';
import { ApiError, getAnalyticsSummary } from '@/lib/api';
import { cn, formatPrice, toDateInputValue } from '@/lib/utils';
import type { AnalyticsSummary } from '@/lib/types';

type RangePreset = '7d' | '30d' | '90d' | 'all' | 'custom';

const PRESETS: { value: RangePreset; label: string }[] = [
  { value: '7d', label: '7 días' },
  { value: '30d', label: '30 días' },
  { value: '90d', label: '90 días' },
  { value: 'all', label: 'Todo' },
  { value: 'custom', label: 'Personalizado' },
];

export default function AdminDashboardPage() {
  const { token } = useAuth();
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [range, setRange] = useState<RangePreset>('30d');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const now = new Date();
    setCustomFrom(toDateInputValue(new Date(now.getTime() - 30 * 86400000)));
    setCustomTo(toDateInputValue(now));
  }, []);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    const now = new Date();
    let params: { from?: string; to?: string } = {};

    if (range === 'all') {
      params = { from: '2020-01-01', to: now.toISOString() };
    } else if (range === 'custom') {
      params = {
        from: customFrom ? `${customFrom}T00:00:00.000Z` : undefined,
        to: customTo ? `${customTo}T23:59:59.999Z` : undefined,
      };
    } else {
      const days = range === '7d' ? 7 : range === '90d' ? 90 : 30;
      params = {
        from: new Date(now.getTime() - days * 86400000).toISOString(),
        to: now.toISOString(),
      };
    }

    getAnalyticsSummary(params, token, controller.signal)
      .then((data) => {
        if (!cancelled) setSummary(data);
      })
      .catch((requestError) => {
        if (cancelled) return;
        if (requestError instanceof DOMException && requestError.name === 'AbortError') return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'No pudimos cargar las métricas.',
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [token, range, customFrom, customTo, refreshTick]);

  const kpis = summary?.kpis;
  const categoryText = summary?.categories
    .map((category) => `${category.name}: ${category.interestRate.toFixed(0)}% interés`)
    .join(' · ');

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-brand-500">
            Resumen general
          </p>
          <h1 className="mt-1 font-display text-3xl text-ink-900 sm:text-4xl">
            Dashboard de Georgina
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-500">
            Ventas, interés y comportamiento del catálogo en un solo lugar.
            {categoryText ? ` ${categoryText}.` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              onClick={() => setRange(preset.value)}
              className={cn(
                'rounded-full border px-3.5 py-2 text-xs font-medium transition',
                range === preset.value
                  ? 'border-brand-600 bg-brand-600 text-white'
                  : 'border-brand-200 bg-white/70 text-ink-600 hover:border-brand-400 hover:text-brand-700',
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {range === 'custom' ? (
        <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-brand-100 bg-white/70 p-4">
          <label className="space-y-1 text-xs text-ink-500">
            Desde
            <input
              type="date"
              value={customFrom}
              onChange={(event) => setCustomFrom(event.target.value)}
              className="block h-10 rounded-xl border border-brand-200 bg-white px-3 text-sm text-ink-900 outline-none focus:border-brand-400"
            />
          </label>
          <label className="space-y-1 text-xs text-ink-500">
            Hasta
            <input
              type="date"
              value={customTo}
              onChange={(event) => setCustomTo(event.target.value)}
              className="block h-10 rounded-xl border border-brand-200 bg-white px-3 text-sm text-ink-900 outline-none focus:border-brand-400"
            />
          </label>
          <Button size="sm" variant="secondary" onClick={() => setRefreshTick((value) => value + 1)}>
            Aplicar
          </Button>
        </div>
      ) : null}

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

      {loading && !summary ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-36 rounded-3xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <KpiCard
            label="Ingresos"
            value={formatPrice(kpis?.revenue ?? 0)}
            hint="Pedidos completados"
            icon={<EuroIcon className="h-5 w-5" />}
            tone="green"
          />
          <KpiCard
            label="Ventas"
            value={kpis?.completedOrders ?? 0}
            hint="Pedidos marcados como vendidos"
            icon={<StarIcon className="h-5 w-5" />}
            tone="rose"
          />
          <KpiCard
            label="Pendientes"
            value={kpis?.pendingOrders ?? 0}
            hint="Pedidos por confirmar"
            icon={<OrdersIcon className="h-5 w-5" />}
            tone="amber"
          />
          <KpiCard
            label="Vistas"
            value={kpis?.views ?? 0}
            hint={`${kpis?.favorites ?? 0} favoritos · ${kpis?.addToCart ?? 0} al carrito`}
            icon={<EyeIcon className="h-5 w-5" />}
            tone="blue"
          />
          <KpiCard
            label="Clics WhatsApp"
            value={kpis?.whatsappClicks ?? 0}
            hint="Contactos generados desde la tienda"
            icon={<CursorClickIcon className="h-5 w-5" />}
            tone="neutral"
          />
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <CategoryPerformanceChart summary={summary} loading={loading} />
        </div>
        <RevenuePieChart summary={summary} loading={loading} />
        <div className="xl:col-span-2">
          <SalesTrendChart summary={summary} loading={loading} />
        </div>
        <TopProductsPanel summary={summary} loading={loading} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/productos"
          className="group flex items-center justify-between rounded-3xl border border-brand-100 bg-white/70 p-5 transition hover:border-brand-200 hover:shadow-card"
        >
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-100 text-brand-700">
              <BagIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink-900">Gestionar productos</p>
              <p className="text-xs text-ink-400">Añade, edita o reordena tu catálogo</p>
            </div>
          </div>
          <span className="text-brand-500 transition group-hover:translate-x-1">→</span>
        </Link>
        <Link
          href="/admin/pedidos"
          className="group flex items-center justify-between rounded-3xl border border-brand-100 bg-white/70 p-5 transition hover:border-brand-200 hover:shadow-card"
        >
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-100 text-brand-700">
              <OrdersIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink-900">Revisar pedidos</p>
              <p className="text-xs text-ink-400">
                {kpis?.pendingOrders ?? 0} pendientes de confirmación
              </p>
            </div>
          </div>
          <span className="text-brand-500 transition group-hover:translate-x-1">→</span>
        </Link>
      </div>
    </div>
  );
}
