'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useDebounce } from '@/hooks/use-debounce';
import { getProduct, getProducts, ApiError } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { Category, Product } from '@/lib/types';
import { useStore } from '@/components/providers/store-provider';
import { useToast } from '@/components/providers/toast-provider';
import { Button, EmptyState, Input, Skeleton } from '@/components/ui/primitives';
import { Select } from '@/components/ui/select';
import {
  FilterIcon,
  GridIcon,
  SearchIcon,
  StarIcon,
} from '@/components/ui/icons';
import { ProductCard } from './product-card';
import { ProductQuickView } from './product-quick-view';

type SortOption = 'recommended' | 'price_asc' | 'price_desc' | 'newest';

const SORT_LABELS: Record<SortOption, string> = {
  recommended: 'Recomendados',
  price_asc: 'Precio: menor a mayor',
  price_desc: 'Precio: mayor a menor',
  newest: 'Más recientes',
};

const SORT_OPTIONS = (Object.keys(SORT_LABELS) as SortOption[]).map((value) => ({
  value,
  label: SORT_LABELS[value],
}));

export function Storefront({
  initialCategories,
  initialProducts,
  initialTotal,
}: {
  initialCategories: Category[];
  initialProducts: Product[];
  initialTotal: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const productParam = searchParams.get('product');
  const { toast } = useToast();
  const {
    searchQuery,
    setSearchQuery,
    selectedProduct,
    openProduct,
    closeProduct,
    addToCart,
    toggleFavorite,
    isFavorite,
  } = useStore();

  const [categories] = useState(initialCategories);
  const [products, setProducts] = useState(initialProducts);
  const [total, setTotal] = useState(initialTotal);
  const [activeCategory, setActiveCategory] = useState<string | undefined>();
  const [draftMin, setDraftMin] = useState('');
  const [draftMax, setDraftMax] = useState('');
  const [draftInStock, setDraftInStock] = useState(false);
  const [minPrice, setMinPrice] = useState<number | undefined>();
  const [maxPrice, setMaxPrice] = useState<number | undefined>();
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState<SortOption>('recommended');
  const [grid, setGrid] = useState<3 | 4>(3);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const debouncedSearch = useDebounce(searchQuery, 350);
  const firstLoad = useRef(true);
  const handledDeepLink = useRef<string | null>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem('georgina_grid_columns');
    if (stored === '4') setGrid(4);
  }, []);

  useEffect(() => {
    const identifier = productParam?.trim();
    if (!identifier) {
      handledDeepLink.current = null;
      return;
    }
    if (handledDeepLink.current === identifier) return;

    let cancelled = false;
    getProduct(identifier)
      .then((product) => {
        if (cancelled) return;
        handledDeepLink.current = identifier;
        openProduct(product);
      })
      .catch((requestError) => {
        if (cancelled) return;
        if (requestError instanceof DOMException && requestError.name === 'AbortError') return;
        handledDeepLink.current = identifier;
        toast(
          requestError instanceof ApiError && requestError.status === 404
            ? 'Producto no encontrado'
            : 'No pudimos abrir el producto',
          'error',
        );
        const params = new URLSearchParams(window.location.search);
        params.delete('product');
        const query = params.toString();
        router.replace(query ? `/?${query}` : '/', { scroll: false });
      });

    return () => {
      cancelled = true;
    };
  }, [productParam, openProduct, router, toast]);

  const handleCloseProduct = () => {
    closeProduct();
    if (!productParam) return;
    const params = new URLSearchParams(window.location.search);
    params.delete('product');
    const query = params.toString();
    router.replace(query ? `/?${query}` : '/', { scroll: false });
  };

  useEffect(() => {
    if (firstLoad.current) {
      firstLoad.current = false;
      const hasInitialFilters =
        Boolean(debouncedSearch.trim()) ||
        Boolean(activeCategory) ||
        minPrice !== undefined ||
        maxPrice !== undefined ||
        inStock ||
        sort !== 'recommended';
      if (!hasInitialFilters) return;
    }

    let cancelled = false;
    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getProducts(
          {
            search: debouncedSearch.trim() || undefined,
            categoryId: activeCategory,
            minPrice,
            maxPrice,
            inStock: inStock || undefined,
            sort,
            limit: 100,
          },
          controller.signal,
        );
        if (cancelled) return;
        setProducts(data.items);
        setTotal(data.total);
      } catch (requestError) {
        if (cancelled) return;
        if (requestError instanceof DOMException && requestError.name === 'AbortError') return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'No pudimos cargar el catálogo. Intenta de nuevo.',
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [debouncedSearch, activeCategory, minPrice, maxPrice, inStock, sort, refreshTick]);

  const activeFilters =
    (minPrice !== undefined || maxPrice !== undefined ? 1 : 0) + (inStock ? 1 : 0);

  const applyFilters = () => {
    const parsedMin = draftMin.trim() ? Number(draftMin) : undefined;
    const parsedMax = draftMax.trim() ? Number(draftMax) : undefined;
    setMinPrice(Number.isFinite(parsedMin) ? parsedMin : undefined);
    setMaxPrice(Number.isFinite(parsedMax) ? parsedMax : undefined);
    setInStock(draftInStock);
    setFiltersOpen(false);
  };

  const clearFilters = () => {
    setActiveCategory(undefined);
    setDraftMin('');
    setDraftMax('');
    setDraftInStock(false);
    setMinPrice(undefined);
    setMaxPrice(undefined);
    setInStock(false);
    setSort('recommended');
    setSearchQuery('');
    setFiltersOpen(false);
  };

  const changeGrid = (columns: 3 | 4) => {
    setGrid(columns);
    window.localStorage.setItem('georgina_grid_columns', String(columns));
  };

  return (
    <>
      <section id="catalogo" className="mx-auto w-full max-w-7xl scroll-mt-28 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 border-b border-brand-100 pb-5">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-brand-500">
                Catálogo
              </span>
              <h2 className="mt-1 font-display text-3xl text-ink-900 sm:text-4xl">
                Nuestra colección
              </h2>
            </div>
            <p className="text-sm text-ink-500">
              {loading ? 'Actualizando...' : `${total} ${total === 1 ? 'pieza' : 'piezas'}`}
            </p>
          </div>

          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setActiveCategory(undefined)}
              className={cn(
                'shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition',
                !activeCategory
                  ? 'border-brand-600 bg-brand-600 text-on-primary shadow-sm'
                  : 'border-brand-200 bg-card/70 text-ink-700 hover:border-brand-400 hover:text-brand-700',
              )}
            >
              Todos
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setActiveCategory(category.id)}
                className={cn(
                  'shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition',
                  activeCategory === category.id
                    ? 'border-brand-600 bg-brand-600 text-on-primary shadow-sm'
                    : 'border-brand-200 bg-card/70 text-ink-700 hover:border-brand-400 hover:text-brand-700',
                )}
              >
                {category.name}
                <span className="ml-1.5 opacity-60">{category.productCount}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFiltersOpen((open) => !open)}
                aria-expanded={filtersOpen}
              >
                <FilterIcon className="h-4 w-4" />
                Filtros
                {activeFilters > 0 ? (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-on-primary">
                    {activeFilters}
                  </span>
                ) : null}
              </Button>

              {filtersOpen ? (
                <>
                  <button
                    type="button"
                    aria-label="Cerrar filtros"
                    className="fixed inset-0 z-30 cursor-default"
                    onClick={() => setFiltersOpen(false)}
                  />
                  <div className="absolute left-0 top-12 z-40 w-[min(92vw,22rem)] rounded-3xl border border-brand-100 bg-cream p-5 shadow-2xl animate-fade-in">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg text-ink-900">Filtrar catálogo</h3>
                      <FilterIcon className="h-4 w-4 text-brand-500" />
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <label className="space-y-1">
                        <span className="text-xs font-medium text-ink-500">Mín (€)</span>
                        <Input
                          type="number"
                          min="0"
                          value={draftMin}
                          onChange={(event) => setDraftMin(event.target.value)}
                          placeholder="0"
                          className="h-10"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-xs font-medium text-ink-500">Máx (€)</span>
                        <Input
                          type="number"
                          min="0"
                          value={draftMax}
                          onChange={(event) => setDraftMax(event.target.value)}
                          placeholder="200"
                          className="h-10"
                        />
                      </label>
                    </div>

                    <label className="mt-4 flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-brand-50 px-3.5 py-3">
                      <span className="text-sm font-medium text-ink-900">Solo en stock</span>
                      <span
                        className={cn(
                          'relative h-6 w-11 rounded-full transition',
                          draftInStock ? 'bg-brand-600' : 'bg-brand-200',
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={draftInStock}
                          onChange={(event) => setDraftInStock(event.target.checked)}
                          className="peer sr-only"
                        />
                        <span
                          className={cn(
                            'absolute top-0.5 h-5 w-5 rounded-full bg-card shadow-sm transition',
                            draftInStock ? 'left-[22px]' : 'left-0.5',
                          )}
                        />
                      </span>
                    </label>

                    <div className="mt-4 flex gap-2">
                      <Button variant="ghost" size="sm" className="flex-1" onClick={clearFilters}>
                        Limpiar
                      </Button>
                      <Button size="sm" className="flex-1" onClick={applyFilters}>
                        Ver {total} resultados
                      </Button>
                    </div>
                  </div>
                </>
              ) : null}
            </div>

            <div className="flex items-center gap-2">
              <Select
                options={SORT_OPTIONS}
                value={sort}
                onChange={(value) => setSort(value as SortOption)}
                aria-label="Ordenar productos"
                variant="pill"
                className="w-auto"
                menuClassName="left-auto right-0"
              />

              <div className="hidden items-center rounded-full border border-brand-200 bg-card/70 p-0.5 sm:flex">
                {[3, 4].map((columns) => (
                  <button
                    key={columns}
                    type="button"
                    onClick={() => changeGrid(columns as 3 | 4)}
                    aria-label={`Vista de ${columns} columnas`}
                    className={cn(
                      'grid h-8 w-8 place-items-center rounded-full transition',
                      grid === columns
                        ? 'bg-brand-600 text-on-primary'
                        : 'text-ink-500 hover:text-brand-700',
                    )}
                  >
                    <GridIcon className="h-4 w-4" />
                    <span className="sr-only">{columns}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {activeFilters > 0 || activeCategory || searchQuery ? (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-ink-400">Filtros activos:</span>
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="rounded-full bg-brand-100 px-2.5 py-1 text-brand-700"
                >
                  “{searchQuery}” ×
                </button>
              ) : null}
              {activeCategory ? (
                <button
                  type="button"
                  onClick={() => setActiveCategory(undefined)}
                  className="rounded-full bg-brand-100 px-2.5 py-1 text-brand-700"
                >
                  {categories.find((category) => category.id === activeCategory)?.name} ×
                </button>
              ) : null}
              {minPrice !== undefined || maxPrice !== undefined ? (
                <button
                  type="button"
                  onClick={() => {
                    setMinPrice(undefined);
                    setMaxPrice(undefined);
                    setDraftMin('');
                    setDraftMax('');
                  }}
                  className="rounded-full bg-brand-100 px-2.5 py-1 text-brand-700"
                >
                  Precio {minPrice ?? 0}–{maxPrice ?? '∞'} € ×
                </button>
              ) : null}
              {inStock ? (
                <button
                  type="button"
                  onClick={() => {
                    setInStock(false);
                    setDraftInStock(false);
                  }}
                  className="rounded-full bg-brand-100 px-2.5 py-1 text-brand-700"
                >
                  Solo en stock ×
                </button>
              ) : null}
              <button
                type="button"
                onClick={clearFilters}
                className="ml-1 text-ink-400 underline decoration-brand-300 underline-offset-2 hover:text-brand-700"
              >
                Limpiar todo
              </button>
            </div>
          ) : null}
        </div>

        {error ? (
          <div className="mt-8 rounded-3xl border border-red-200 bg-red-50/70 p-6 text-center">
            <p className="text-sm text-red-700">{error}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => setRefreshTick((value) => value + 1)}
            >
              Reintentar
            </Button>
          </div>
        ) : products.length === 0 && !loading ? (
          <div className="mt-8">
            <EmptyState
              title="No encontramos piezas con esos filtros"
              description="Prueba con otra búsqueda, categoría o rango de precio."
              icon={<SearchIcon className="h-9 w-9" />}
              action={
                <Button variant="secondary" onClick={clearFilters}>
                  Limpiar filtros
                </Button>
              }
            />
          </div>
        ) : (
          <div
            aria-busy={loading}
            className={cn(
              'mt-7 grid grid-cols-2 gap-3 transition duration-300 sm:gap-5 md:grid-cols-3',
              grid === 4 ? 'xl:grid-cols-4' : 'lg:grid-cols-3',
              loading && 'pointer-events-none opacity-55',
            )}
          >
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                isFavorite={isFavorite(product.id)}
                onOpen={() => openProduct(product)}
                onToggleFavorite={() => toggleFavorite(product)}
                onQuickAdd={() => addToCart(product)}
                priority={index < 4}
              />
            ))}
          </div>
        )}

        {loading && products.length === 0 ? (
          <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="space-y-3">
                <Skeleton className="aspect-[3/4] rounded-3xl" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            ))}
          </div>
        ) : null}

        <div className="mt-10 flex items-center justify-center gap-3 text-xs text-ink-400">
          <StarIcon className="h-4 w-4 text-brand-300" />
          Piezas seleccionadas con cariño para ti
          <StarIcon className="h-4 w-4 text-brand-300" />
        </div>
      </section>

      <ProductQuickView
        product={selectedProduct}
        open={Boolean(selectedProduct)}
        onClose={handleCloseProduct}
        isFavorite={selectedProduct ? isFavorite(selectedProduct.id) : false}
        onToggleFavorite={() => selectedProduct && toggleFavorite(selectedProduct)}
        onAddToCart={addToCart}
      />
    </>
  );
}
