'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/providers/auth-provider';
import { useToast } from '@/components/providers/toast-provider';
import { useDebounce } from '@/hooks/use-debounce';
import { Badge, Button, EmptyState, Input, Spinner } from '@/components/ui/primitives';
import { Modal as ModalOverlay } from '@/components/ui/overlays';
import {
  EditIcon,
  ExternalIcon,
  GridIcon,
  ListIcon,
  PackageIcon,
  PlusIcon,
  SearchIcon,
  StarIcon,
  TrashIcon,
} from '@/components/ui/icons';
import { ProductImage } from '@/components/store/product-image';
import { ApiError, deleteProduct, getProducts, updateProduct } from '@/lib/api';
import { cn, formatPrice } from '@/lib/utils';
import type { Product } from '@/lib/types';

const VIEW_STORAGE_KEY = 'georgina_admin_products_view';

type ProductsView = 'list' | 'grid';

function storeProductHref(product: Product): string {
  return `/?product=${encodeURIComponent(product.slug || product.id)}`;
}

function ProductRow({
  product,
  token,
  onUpdated,
  onDelete,
}: {
  product: Product;
  token: string;
  onUpdated: (product: Product) => void;
  onDelete: (product: Product) => void;
}) {
  const { toast } = useToast();
  const [price, setPrice] = useState(String(product.price));
  const [stock, setStock] = useState(String(product.stock));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setPrice(String(product.price));
    setStock(String(product.stock));
  }, [product.price, product.stock]);

  const save = async (patch: { price?: number; stock?: number; isRecommended?: boolean }) => {
    setSaving(true);
    try {
      const updated = await updateProduct(product.id, patch, token);
      onUpdated(updated);
      toast('Producto actualizado');
    } catch (error) {
      toast(
        error instanceof ApiError ? error.message : 'No pudimos actualizar el producto',
        'error',
      );
      setPrice(String(product.price));
      setStock(String(product.stock));
    } finally {
      setSaving(false);
    }
  };

  const handlePriceBlur = () => {
    const value = Number(price);
    if (!Number.isFinite(value) || value < 0) {
      setPrice(String(product.price));
      return;
    }
    if (Math.abs(value - product.price) > 0.001) void save({ price: value });
  };

  const handleStockBlur = () => {
    const value = Number.parseInt(stock, 10);
    if (!Number.isInteger(value) || value < 0) {
      setStock(String(product.stock));
      return;
    }
    if (value !== product.stock) void save({ stock: value });
  };

  return (
    <div className="grid gap-3 rounded-3xl border border-brand-100 bg-white/75 p-3 shadow-[0_10px_30px_-30px_rgba(63,42,50,0.4)] sm:grid-cols-[64px_1.5fr_0.7fr_0.6fr_0.7fr_auto] sm:items-center sm:gap-4 sm:p-4">
      <div className="hidden h-20 w-16 overflow-hidden rounded-xl bg-brand-50 sm:block">
        <ProductImage
          src={product.images[0]?.url}
          alt={product.title}
          className="h-full w-full"
        />
      </div>

      <div className="flex items-center gap-3 sm:block">
        <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-brand-50 sm:hidden">
          <ProductImage src={product.images[0]?.url} alt={product.title} className="h-full w-full" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-display text-base text-ink-900">{product.title}</h3>
            {product.isRecommended ? (
              <StarIcon filled className="h-3.5 w-3.5 shrink-0 text-brand-500" />
            ) : null}
          </div>
          <p className="mt-0.5 text-[11px] text-ink-400">{product.category.name}</p>
          <p className="mt-1 text-xs text-ink-500 sm:hidden">{formatPrice(product.price)}</p>
        </div>
      </div>

      <label className="space-y-1">
        <span className="text-[10px] font-medium uppercase tracking-wide text-ink-400 sm:hidden">
          Precio (€)
        </span>
        <Input
          type="number"
          min="0"
          step="0.01"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          onBlur={handlePriceBlur}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur();
          }}
          className="h-9 text-xs"
          aria-label={`Precio de ${product.title}`}
        />
      </label>

      <label className="space-y-1">
        <span className="text-[10px] font-medium uppercase tracking-wide text-ink-400 sm:hidden">
          Stock
        </span>
        <Input
          type="number"
          min="0"
          step="1"
          value={stock}
          onChange={(event) => setStock(event.target.value)}
          onBlur={handleStockBlur}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur();
          }}
          className="h-9 text-xs"
          aria-label={`Stock de ${product.title}`}
        />
      </label>

      <div className="flex items-center gap-2">
        <Badge tone={product.inStock ? 'green' : 'neutral'}>
          {product.inStock ? 'En stock' : 'Agotado'}
        </Badge>
        {saving ? <Spinner className="h-4 w-4 text-brand-500" /> : null}
      </div>

      <div className="flex items-center justify-end gap-1">
        <button
          type="button"
          onClick={() => void save({ isRecommended: !product.isRecommended })}
          disabled={saving}
          aria-label={
            product.isRecommended ? 'Quitar de recomendados' : 'Marcar como recomendado'
          }
          className={cn(
            'grid h-9 w-9 place-items-center rounded-full border transition',
            product.isRecommended
              ? 'border-brand-300 bg-brand-100 text-brand-700'
              : 'border-brand-200 bg-white text-ink-400 hover:text-brand-700',
          )}
        >
          <StarIcon filled={product.isRecommended} className="h-4 w-4" />
        </button>
        <Link
          href={`/admin/productos/${product.id}/editar`}
          className="grid h-9 w-9 place-items-center rounded-full border border-brand-200 bg-white text-ink-500 transition hover:border-brand-400 hover:text-brand-700"
          aria-label={`Editar ${product.title}`}
        >
          <EditIcon className="h-4 w-4" />
        </Link>
        <Link
          href={storeProductHref(product)}
          target="_blank"
          rel="noopener noreferrer"
          title="Ver en tienda"
          className="grid h-9 w-9 place-items-center rounded-full border border-brand-200 bg-white text-ink-500 transition hover:border-brand-400 hover:text-brand-700"
          aria-label={`Ver ${product.title} en la tienda`}
        >
          <ExternalIcon className="h-4 w-4" />
        </Link>
        <button
          type="button"
          onClick={() => onDelete(product)}
          className="grid h-9 w-9 place-items-center rounded-full border border-brand-200 bg-white text-ink-500 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
          aria-label={`Eliminar ${product.title}`}
        >
          <TrashIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function ProductGridCard({
  product,
  token,
  onUpdated,
  onDelete,
}: {
  product: Product;
  token: string;
  onUpdated: (product: Product) => void;
  onDelete: (product: Product) => void;
}) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const soldOut = !product.inStock || product.stock <= 0;
  const editHref = `/admin/productos/${product.id}/editar`;

  const toggleRecommended = async () => {
    setSaving(true);
    try {
      const updated = await updateProduct(
        product.id,
        { isRecommended: !product.isRecommended },
        token,
      );
      onUpdated(updated);
      toast('Producto actualizado');
    } catch (error) {
      toast(
        error instanceof ApiError ? error.message : 'No pudimos actualizar el producto',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-brand-100 bg-white/85 shadow-[0_10px_30px_-24px_rgba(63,42,50,0.35)] transition duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-soft">
      <div className="relative aspect-[3/4] overflow-hidden bg-brand-50">
        <Link href={editHref} className="block h-full w-full" aria-label={`Editar ${product.title}`}>
          <ProductImage
            src={product.images[0]?.url}
            alt={product.title}
            className="h-full w-full transition duration-700 group-hover:scale-[1.04]"
          />
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {soldOut ? <Badge tone="neutral">Agotado</Badge> : null}
          {product.isRecommended ? (
            <Badge tone="rose" className="gap-1">
              <StarIcon filled className="h-3 w-3" />
              Recomendado
            </Badge>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1 px-4 pb-4 pt-3.5">
        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-brand-500">
          {product.category.name}
        </span>
        <Link
          href={editHref}
          className="line-clamp-2 font-display text-lg leading-snug text-ink-900 transition hover:text-brand-700"
        >
          {product.title}
        </Link>
        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-ink-900">
            {formatPrice(product.price)}
          </span>
          {soldOut ? (
            <span className="text-[11px] font-medium text-ink-400">Sin stock</span>
          ) : (
            <span className="text-[11px] text-ink-500">{product.stock} disponibles</span>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-1 border-t border-brand-100 pt-3">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => void toggleRecommended()}
              disabled={saving}
              aria-label={
                product.isRecommended ? 'Quitar de recomendados' : 'Marcar como recomendado'
              }
              className={cn(
                'grid h-9 w-9 place-items-center rounded-full border transition',
                product.isRecommended
                  ? 'border-brand-300 bg-brand-100 text-brand-700'
                  : 'border-brand-200 bg-white text-ink-400 hover:text-brand-700',
              )}
            >
              {saving ? (
                <Spinner className="h-4 w-4" />
              ) : (
                <StarIcon filled={product.isRecommended} className="h-4 w-4" />
              )}
            </button>
            <Link
              href={editHref}
              className="grid h-9 w-9 place-items-center rounded-full border border-brand-200 bg-white text-ink-500 transition hover:border-brand-400 hover:text-brand-700"
              aria-label={`Editar ${product.title}`}
            >
              <EditIcon className="h-4 w-4" />
            </Link>
          </div>
          <div className="flex items-center gap-1">
            <Link
              href={storeProductHref(product)}
              target="_blank"
              rel="noopener noreferrer"
              title="Ver en tienda"
              className="grid h-9 w-9 place-items-center rounded-full border border-brand-200 bg-white text-ink-500 transition hover:border-brand-400 hover:text-brand-700"
              aria-label={`Ver ${product.title} en la tienda`}
            >
              <ExternalIcon className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => onDelete(product)}
              className="grid h-9 w-9 place-items-center rounded-full border border-brand-200 bg-white text-ink-500 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
              aria-label={`Eliminar ${product.title}`}
            >
              <TrashIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function AdminProductsPage() {
  const { token } = useAuth();
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [view, setView] = useState<ProductsView>('list');
  const debouncedSearch = useDebounce(search, 350);

  useEffect(() => {
    const stored = window.localStorage.getItem(VIEW_STORAGE_KEY);
    if (stored === 'grid' || stored === 'list') setView(stored);
  }, []);

  const changeView = (nextView: ProductsView) => {
    setView(nextView);
    window.localStorage.setItem(VIEW_STORAGE_KEY, nextView);
  };

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    getProducts({ search: debouncedSearch.trim() || undefined, limit: 100 }, controller.signal)
      .then((response) => {
        if (!cancelled) setProducts(response.items);
      })
      .catch((requestError) => {
        if (cancelled) return;
        if (requestError instanceof DOMException && requestError.name === 'AbortError') return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'No pudimos cargar los productos.',
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [token, debouncedSearch, refreshTick]);

  const updateInList = (updated: Product) => {
    setProducts((current) =>
      current.map((item) => (item.id === updated.id ? updated : item)),
    );
  };

  const handleDelete = async () => {
    if (!deleteTarget || !token) return;
    setDeleting(true);
    try {
      await deleteProduct(deleteTarget.id, token);
      setProducts((current) => current.filter((product) => product.id !== deleteTarget.id));
      toast('Producto eliminado');
      setDeleteTarget(null);
    } catch (deleteError) {
      toast(
        deleteError instanceof ApiError
          ? deleteError.message
          : 'No pudimos eliminar el producto',
        'error',
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-brand-500">
            Catálogo
          </p>
          <h1 className="mt-1 font-display text-3xl text-ink-900 sm:text-4xl">
            Gestión de productos
          </h1>
          <p className="mt-2 text-sm text-ink-500">
            Edita precio y stock en línea, destaca tus favoritos y mantén el catálogo al día.
          </p>
        </div>
        <Link
          href="/admin/productos/nuevo"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700"
        >
          <PlusIcon className="h-4 w-4" />
          Nuevo producto
        </Link>
      </div>

      <div className="flex flex-col gap-3 rounded-3xl border border-brand-100 bg-white/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative w-full sm:max-w-sm">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar productos..."
            className="pl-10"
          />
        </label>
        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <p className="text-xs text-ink-400">
            {loading ? 'Cargando...' : `${products.length} productos encontrados`}
          </p>
          <div
            role="group"
            aria-label="Vista de productos"
            className="inline-flex shrink-0 rounded-full border border-brand-200 bg-brand-50 p-0.5"
          >
            <button
              type="button"
              onClick={() => changeView('list')}
              aria-pressed={view === 'list'}
              className={cn(
                'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition',
                view === 'list'
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-ink-500 hover:text-brand-700',
              )}
            >
              <ListIcon className="h-4 w-4" />
              Lista
            </button>
            <button
              type="button"
              onClick={() => changeView('grid')}
              aria-pressed={view === 'grid'}
              className={cn(
                'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition',
                view === 'grid'
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-ink-500 hover:text-brand-700',
              )}
            >
              <GridIcon className="h-4 w-4" />
              Cuadrícula
            </button>
          </div>
        </div>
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

      {loading && products.length === 0 ? (
        <div className={view === 'grid' ? 'grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4' : 'space-y-3'}>
          {Array.from({ length: view === 'grid' ? 8 : 4 }).map((_, index) => (
            <div
              key={index}
              className={cn(
                'animate-pulse rounded-3xl bg-brand-100/60',
                view === 'grid' ? 'aspect-[3/4]' : 'h-24',
              )}
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          title={search ? 'No encontramos productos' : 'Tu catálogo está vacío'}
          description={
            search
              ? 'Prueba con otra búsqueda o limpia el campo.'
              : 'Crea tu primer producto para empezar a vender.'
          }
          icon={<PackageIcon className="h-9 w-9" />}
          action={
            <Link
              href="/admin/productos/nuevo"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-medium text-white"
            >
              <PlusIcon className="h-4 w-4" />
              Crear producto
            </Link>
          }
        />
      ) : view === 'grid' ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-4">
          {products.map((product) => (
            <ProductGridCard
              key={product.id}
              product={product}
              token={token ?? ''}
              onUpdated={updateInList}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {products.map((product) => (
            <ProductRow
              key={product.id}
              product={product}
              token={token ?? ''}
              onUpdated={updateInList}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <ModalOverlay
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Eliminar producto"
        description="Esta acción no se puede deshacer."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleDelete} disabled={deleting}>
              {deleting ? 'Eliminando...' : 'Eliminar'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-700">
          ¿Seguro que quieres eliminar{' '}
          <strong className="text-ink-900">{deleteTarget?.title}</strong> del catálogo?
        </p>
      </ModalOverlay>
    </div>
  );
}
