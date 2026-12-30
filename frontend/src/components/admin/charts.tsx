'use client';

import { useEffect, useState, type ReactNode } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { cn, formatPrice } from '@/lib/utils';
import type { AnalyticsSummary } from '@/lib/types';
import { EmptyState, Skeleton } from '@/components/ui/primitives';
import { EyeIcon, StarIcon } from '@/components/ui/icons';

const COLORS = ['#B84A6B', '#DD93AD', '#EFB8CD', '#9E3A58', '#C96A87'];

function ChartFrame({ children, loading }: { children: ReactNode; loading?: boolean }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted || loading) {
    return <Skeleton className="h-72 w-full rounded-2xl" />;
  }

  return <div className="h-72 w-full">{children}</div>;
}

export function CategoryPerformanceChart({
  summary,
  loading,
}: {
  summary: AnalyticsSummary | null;
  loading?: boolean;
}) {
  const data =
    summary?.categories.map((category) => ({
      name: category.name,
      Vistas: category.views,
      Favoritos: category.favorites,
      Carrito: category.addToCart,
      'Clics WhatsApp': category.whatsappClicks,
      Ventas: category.completedSales,
    })) ?? [];

  const hasData = data.some((item) =>
    ['Vistas', 'Favoritos', 'Carrito', 'Clics WhatsApp', 'Ventas'].some(
      (key) => Number(item[key as keyof typeof item]) > 0,
    ),
  );

  return (
    <div className="rounded-3xl border border-brand-100 bg-white/75 p-5 shadow-[0_10px_30px_-28px_rgba(63,42,50,0.4)]">
      <div className="mb-1 flex items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl text-ink-900">Vestidos vs. Accesorios</h3>
          <p className="text-xs text-ink-400">Interacción y ventas por categoría</p>
        </div>
      </div>
      {!hasData && !loading ? (
        <div className="py-8">
          <EmptyState
            title="Aún no hay interacciones"
            description="Cuando las clientas vean, guarden o compren productos, verás la comparativa aquí."
            icon={<EyeIcon className="h-8 w-8" />}
          />
        </div>
      ) : (
        <ChartFrame loading={loading}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 16, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F9D5E5" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#7A5C68' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#7A5C68' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  borderRadius: 14,
                  border: '1px solid #F9D5E5',
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="Vistas" fill="#DD93AD" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Carrito" fill="#B84A6B" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Ventas" fill="#9E3A58" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
      )}
    </div>
  );
}

export function RevenuePieChart({
  summary,
  loading,
}: {
  summary: AnalyticsSummary | null;
  loading?: boolean;
}) {
  const data =
    summary?.categories
      .filter((category) => category.revenue > 0)
      .map((category) => ({ name: category.name, value: category.revenue })) ?? [];

  return (
    <div className="rounded-3xl border border-brand-100 bg-white/75 p-5 shadow-[0_10px_30px_-28px_rgba(63,42,50,0.4)]">
      <h3 className="font-display text-xl text-ink-900">Ingresos por categoría</h3>
      <p className="text-xs text-ink-400">Solo pedidos completados</p>
      {data.length === 0 && !loading ? (
        <div className="py-8">
          <EmptyState
            title="Sin ventas completadas"
            description="Marca un pedido como vendido para ver la distribución de ingresos."
            icon={<StarIcon className="h-8 w-8" />}
          />
        </div>
      ) : (
        <ChartFrame loading={loading}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={58}
                outerRadius={92}
                paddingAngle={4}
              >
                {data.map((entry, index) => (
                  <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => formatPrice(Number(value))}
                contentStyle={{
                  borderRadius: 14,
                  border: '1px solid #F9D5E5',
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartFrame>
      )}
    </div>
  );
}

export function SalesTrendChart({
  summary,
  loading,
}: {
  summary: AnalyticsSummary | null;
  loading?: boolean;
}) {
  const data =
    summary?.dailySales.map((day) => ({
      date: new Intl.DateTimeFormat('es-VE', { day: '2-digit', month: 'short' }).format(
        new Date(`${day.date}T12:00:00Z`),
      ),
      Ingresos: day.revenue,
      Pedidos: day.orders,
    })) ?? [];

  return (
    <div className="rounded-3xl border border-brand-100 bg-white/75 p-5 shadow-[0_10px_30px_-28px_rgba(63,42,50,0.4)]">
      <h3 className="font-display text-xl text-ink-900">Tendencia de ventas</h3>
      <p className="text-xs text-ink-400">Ingresos diarios de pedidos completados</p>
      {data.length === 0 && !loading ? (
        <div className="py-8">
          <EmptyState
            title="Todavía no hay ventas"
            description="La tendencia aparecerá cuando completes tus primeros pedidos."
          />
        </div>
      ) : (
        <ChartFrame loading={loading}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 16, right: 8, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#B84A6B" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#B84A6B" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F9D5E5" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#7A5C68' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#7A5C68' }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(value) => formatPrice(Number(value))}
                contentStyle={{
                  borderRadius: 14,
                  border: '1px solid #F9D5E5',
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="Ingresos"
                stroke="#B84A6B"
                strokeWidth={2.2}
                fill="url(#salesGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartFrame>
      )}
    </div>
  );
}

type TopTab = 'viewed' | 'cart' | 'sold';

export function TopProductsPanel({
  summary,
  loading,
}: {
  summary: AnalyticsSummary | null;
  loading?: boolean;
}) {
  const [tab, setTab] = useState<TopTab>('viewed');
  const items =
    tab === 'viewed'
      ? summary?.topViewed ?? []
      : tab === 'cart'
        ? summary?.topAddedToCart ?? []
        : summary?.topSold ?? [];

  const max = Math.max(
    1,
    ...items.map((item) => item.count ?? item.quantity ?? 0),
  );

  return (
    <div className="rounded-3xl border border-brand-100 bg-white/75 p-5 shadow-[0_10px_30px_-28px_rgba(63,42,50,0.4)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl text-ink-900">Productos estrella</h3>
          <p className="text-xs text-ink-400">Ranking de los más buscados</p>
        </div>
        <div className="flex rounded-full border border-brand-200 bg-brand-50 p-0.5 text-[11px]">
          {[
            ['viewed', 'Vistos'],
            ['cart', 'Carrito'],
            ['sold', 'Vendidos'],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setTab(value as TopTab)}
              className={cn(
                'rounded-full px-2.5 py-1.5 font-medium transition',
                tab === value ? 'bg-brand-600 text-white' : 'text-ink-600 hover:text-brand-700',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="mt-4 space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-10 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="py-6">
          <EmptyState title="Sin datos para este ranking" />
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {items.map((item, index) => {
            const value = item.count ?? item.quantity ?? 0;
            return (
              <div key={`${item.productId}-${index}`} className="flex items-center gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-100 text-[11px] font-bold text-brand-700">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium text-ink-900">{item.title}</p>
                    <span className="shrink-0 text-xs font-semibold text-brand-700">
                      {tab === 'sold' ? `${value} und.` : value}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-brand-100">
                    <div
                      className="h-full rounded-full bg-brand-500"
                      style={{ width: `${Math.max(6, (value / max) * 100)}%` }}
                    />
                  </div>
                  {tab === 'sold' && item.revenue !== undefined ? (
                    <p className="mt-1 text-[10px] text-ink-400">
                      {formatPrice(item.revenue)}
                    </p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
