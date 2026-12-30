'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Logo, FloralCorner } from '@/components/brand';
import { useAuth } from '@/components/providers/auth-provider';
import { Spinner } from '@/components/ui/primitives';
import { cn } from '@/lib/utils';
import {
  DashboardIcon,
  LogOutIcon,
  MenuIcon,
  OrdersIcon,
  PackageIcon,
  PaletteIcon,
  CloseIcon,
  TagsIcon,
  ExternalIcon,
} from '@/components/ui/icons';

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: DashboardIcon, exact: true },
  { href: '/admin/productos', label: 'Productos', icon: PackageIcon },
  { href: '/admin/pedidos', label: 'Pedidos', icon: OrdersIcon },
  { href: '/admin/categorias', label: 'Categorías', icon: TagsIcon },
  { href: '/admin/configuracion', label: 'Configuración', icon: PaletteIcon },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [today, setToday] = useState('');

  useEffect(() => {
    if (!loading && !isAuthenticated) router.replace('/admin/login');
  }, [loading, isAuthenticated, router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    setToday(
      new Date().toLocaleDateString('es-VE', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }),
    );
  }, []);

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-brand-50 text-brand-600">
        <div className="flex flex-col items-center gap-3">
          <Spinner className="h-7 w-7" />
          <p className="text-sm text-ink-500">Cargando panel...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 py-5">
        <Link href="/admin" aria-label="Ir al dashboard">
          <Logo />
        </Link>
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={() => setMobileOpen(false)}
          className="rounded-full p-2 text-ink-500 hover:bg-brand-100 lg:hidden"
        >
          <CloseIcon />
        </button>
      </div>

      <div className="relative mx-4 overflow-hidden rounded-2xl bg-brand-600 px-4 py-4 text-white">
        <FloralCorner className="-right-6 -top-8 h-28 w-28 text-white/25" />
        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-white/65">
          Panel administrativo
        </p>
        <p className="mt-1 font-display text-xl">{user?.name ?? 'Georgina'}</p>
        <p className="truncate text-[11px] text-white/70">{user?.email}</p>
      </div>

      <nav className="mt-5 flex-1 space-y-1 px-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                active
                  ? 'bg-brand-100 text-brand-700'
                  : 'text-ink-600 hover:bg-brand-50 hover:text-brand-700',
              )}
            >
              <Icon className="h-[18px] w-[18px]" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-brand-100 px-3 py-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-600 transition hover:bg-brand-50 hover:text-brand-700"
        >
          <ExternalIcon className="h-[18px] w-[18px]" />
          Ver tienda
        </Link>
        <button
          type="button"
          onClick={() => {
            logout();
            router.replace('/admin/login');
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-600 transition hover:bg-red-50 hover:text-red-700"
        >
          <LogOutIcon className="h-[18px] w-[18px]" />
          Cerrar sesión
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-50/60">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-brand-100 bg-cream lg:block">
        {sidebar}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Cerrar menú"
            className="absolute inset-0 bg-ink-900/35 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative h-full w-72 border-r border-brand-100 bg-cream shadow-2xl animate-slide-in">
            {sidebar}
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-brand-100 bg-brand-50/85 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Abrir menú"
              onClick={() => setMobileOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-full border border-brand-200 bg-white/70 text-ink-700 lg:hidden"
            >
              <MenuIcon />
            </button>
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-brand-500">
                Georgina Atelier
              </p>
              <p className="text-sm font-semibold text-ink-900">
                {navItems.find((item) =>
                  item.exact ? pathname === item.href : pathname.startsWith(item.href),
                )?.label ?? 'Administración'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-ink-500 sm:block">{today}</span>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-600 text-sm font-semibold text-white">
              {(user?.name ?? 'G').slice(0, 1).toUpperCase()}
            </span>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
