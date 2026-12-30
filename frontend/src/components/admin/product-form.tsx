'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/auth-provider';
import { useToast } from '@/components/providers/toast-provider';
import { Button, Field, Input, Spinner, Textarea } from '@/components/ui/primitives';
import { Select } from '@/components/ui/select';
import { ImageUploader, type DraftImage } from './image-uploader';
import { ProductCard } from '@/components/store/product-card';
import { ProductQuickView } from '@/components/store/product-quick-view';
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  ExternalIcon,
  EyeIcon,
} from '@/components/ui/icons';
import {
  ApiError,
  createProduct,
  getCategories,
  getProduct,
  updateProduct,
} from '@/lib/api';
import { cn } from '@/lib/utils';
import type { Category, Product } from '@/lib/types';

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function ProductForm({ productId }: { productId?: string }) {
  const { token } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('0');
  const [categoryId, setCategoryId] = useState('');
  const [isRecommended, setIsRecommended] = useState(false);
  const [images, setImages] = useState<DraftImage[]>([]);
  const [savedSlug, setSavedSlug] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<'form' | 'preview'>('form');
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    const controller = new AbortController();
    setLoading(true);

    const load = async () => {
      try {
        const loadedCategories = await getCategories(controller.signal);
        if (cancelled) return;
        setCategories(loadedCategories);

        if (productId) {
          const product = await getProduct(productId, controller.signal);
          if (cancelled) return;
          setTitle(product.title);
          setDescription(product.description);
          setPrice(String(product.price));
          setStock(String(product.stock));
          setCategoryId(product.categoryId);
          setIsRecommended(product.isRecommended);
          setImages(product.images.map((image) => ({ url: image.url })));
          setSavedSlug(product.slug);
        } else if (loadedCategories[0]) {
          setCategoryId(loadedCategories[0].id);
        }
      } catch (loadError) {
        if (cancelled) return;
        setError(
          loadError instanceof ApiError
            ? loadError.message
            : 'No pudimos cargar el formulario.',
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [token, productId]);

  const selectedCategory =
    categories.find((category) => category.id === categoryId) ?? categories[0];

  const draftProduct = useMemo<Product>(() => {
    const numericPrice = Number(price);
    const numericStock = Number.parseInt(stock, 10);
    return {
      id: productId ?? 'preview',
      title: title.trim() || 'Título del producto',
      slug: slugify(title) || savedSlug || 'producto',
      description:
        description.trim() ||
        'Aquí aparecerá la descripción del producto tal como la verán tus clientas.',
      price: Number.isFinite(numericPrice) ? numericPrice : 0,
      stock: Number.isFinite(numericStock) ? numericStock : 0,
      inStock: Number.isFinite(numericStock) && numericStock > 0,
      isRecommended,
      categoryId: selectedCategory?.id ?? '',
      category: {
        id: selectedCategory?.id ?? '',
        name: selectedCategory?.name ?? 'Categoría',
        slug: selectedCategory?.slug ?? '',
      },
      images: images.map((image, index) => ({
        id: `preview-${index}`,
        url: image.url,
        order: index,
      })),
      createdAt: '',
      updatedAt: '',
    };
  }, [
    productId,
    savedSlug,
    title,
    description,
    price,
    stock,
    isRecommended,
    selectedCategory,
    images,
  ]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token) return;

    setError(null);

    if (!title.trim()) return setError('El título es obligatorio');
    if (!description.trim()) return setError('La descripción es obligatoria');
    if (!categoryId) return setError('Selecciona una categoría');
    if (!Number.isFinite(Number(price)) || Number(price) < 0) {
      return setError('El precio debe ser un número mayor o igual a 0');
    }
    if (!Number.isInteger(Number(stock)) || Number(stock) < 0) {
      return setError('El stock debe ser un número entero mayor o igual a 0');
    }
    if (images.length > 10) return setError('Máximo 10 imágenes por producto');

    const payload = {
      title: title.trim(),
      description: description.trim(),
      price: Number(price),
      stock: Number(stock),
      categoryId,
      isRecommended,
      images: images.map((image, index) => ({ url: image.url, order: index })),
    };

    setSaving(true);
    try {
      if (productId) {
        await updateProduct(productId, payload, token);
        toast('Producto actualizado');
      } else {
        await createProduct(payload, token);
        toast('Producto creado');
      }
      router.push('/admin/productos');
    } catch (saveError) {
      const message =
        saveError instanceof ApiError
          ? saveError.message
          : 'No pudimos guardar el producto.';
      setError(message);
      toast(message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner className="h-7 w-7 text-brand-600" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <Link
            href="/admin/productos"
            className="mt-1 grid h-9 w-9 place-items-center rounded-full border border-brand-200 bg-white/70 text-ink-600 transition hover:border-brand-400 hover:text-brand-700"
            aria-label="Volver a productos"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </Link>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-brand-500">
              {productId ? 'Editar producto' : 'Nuevo producto'}
            </p>
            <h1 className="mt-1 font-display text-3xl text-ink-900">
              {productId ? title || 'Editar producto' : 'Crear una nueva pieza'}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {productId && savedSlug ? (
            <Link
              href={`/?product=${encodeURIComponent(savedSlug)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-brand-300 bg-card/70 px-5 text-sm font-medium text-brand-700 transition hover:border-brand-500 hover:bg-brand-50"
            >
              <ExternalIcon className="h-4 w-4" />
              Ver en tienda
            </Link>
          ) : null}
          <Button type="submit" disabled={saving}>
            {saving ? 'Guardando...' : productId ? 'Guardar cambios' : 'Publicar producto'}
            {!saving ? <ArrowRightIcon className="h-4 w-4" /> : null}
          </Button>
        </div>
      </div>

      <div className="flex rounded-full border border-brand-200 bg-white/70 p-0.5 text-xs lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('form')}
          className={cn(
            'flex-1 rounded-full px-3 py-2 font-medium transition',
            mobileTab === 'form' ? 'bg-brand-600 text-white' : 'text-ink-600',
          )}
        >
          Formulario
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={cn(
            'flex-1 rounded-full px-3 py-2 font-medium transition',
            mobileTab === 'preview' ? 'bg-brand-600 text-white' : 'text-ink-600',
          )}
        >
          Vista previa
        </button>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-start">
        <div className={cn('space-y-6', mobileTab === 'preview' && 'hidden lg:block')}>
          <section className="rounded-3xl border border-brand-100 bg-white/75 p-5 shadow-[0_10px_30px_-28px_rgba(63,42,50,0.4)]">
            <h2 className="font-display text-xl text-ink-900">Información básica</h2>
            <div className="mt-4 space-y-4">
              <Field label="Título del producto">
                <Input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Ej. Vestido Aurora"
                  required
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Categoría" group>
                  <Select
                    value={categoryId}
                    onChange={setCategoryId}
                    aria-label="Categoría"
                    options={[
                      { value: '', label: 'Selecciona una categoría' },
                      ...categories.map((category) => ({
                        value: category.id,
                        label: category.name,
                      })),
                    ]}
                  />
                </Field>

                <Field label="Slug (URL)">
                  <Input value={slugify(title)} readOnly className="bg-brand-50/70 text-ink-400" />
                </Field>
              </div>

              <Field label="Descripción">
                <Textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Describe el diseño, la tela, el calce y los detalles especiales..."
                  required
                />
              </Field>
            </div>
          </section>

          <section className="rounded-3xl border border-brand-100 bg-white/75 p-5 shadow-[0_10px_30px_-28px_rgba(63,42,50,0.4)]">
            <h2 className="font-display text-xl text-ink-900">Precio y disponibilidad</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Precio (€)">
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  placeholder="89.90"
                  required
                />
              </Field>
              <Field label="Stock">
                <Input
                  type="number"
                  min="0"
                  step="1"
                  value={stock}
                  onChange={(event) => setStock(event.target.value)}
                  placeholder="8"
                  required
                />
              </Field>
            </div>

            <label className="mt-4 flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-brand-50 px-4 py-3">
              <span>
                <span className="block text-sm font-medium text-ink-900">
                  Producto recomendado
                </span>
                <span className="block text-xs text-ink-400">
                  Aparecerá primero en el catálogo y con una etiqueta especial.
                </span>
              </span>
              <span
                className={cn(
                  'relative h-6 w-11 shrink-0 rounded-full transition',
                  isRecommended ? 'bg-brand-600' : 'bg-brand-200',
                )}
              >
                <input
                  type="checkbox"
                  checked={isRecommended}
                  onChange={(event) => setIsRecommended(event.target.checked)}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition',
                    isRecommended ? 'left-[22px]' : 'left-0.5',
                  )}
                />
              </span>
            </label>
          </section>

          <section className="rounded-3xl border border-brand-100 bg-white/75 p-5 shadow-[0_10px_30px_-28px_rgba(63,42,50,0.4)]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl text-ink-900">Galería de imágenes</h2>
              <span className="text-xs text-ink-400">{images.length} / 10</span>
            </div>
            <div className="mt-4">
              <ImageUploader
                images={images}
                onChange={setImages}
                token={token ?? ''}
              />
            </div>
          </section>
        </div>

        <aside
          className={cn(
            'space-y-4 lg:sticky lg:top-24',
            mobileTab === 'form' && 'hidden lg:block',
          )}
        >
          <div className="rounded-3xl border border-brand-100 bg-white/75 p-5 shadow-[0_10px_30px_-28px_rgba(63,42,50,0.4)]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl text-ink-900">Vista previa en vivo</h2>
                <p className="text-xs text-ink-400">Así lo verán tus clientas</p>
              </div>
              <EyeIcon className="h-5 w-5 text-brand-400" />
            </div>

            <div className="mx-auto mt-5 max-w-[280px]">
              <ProductCard
                product={draftProduct}
                isFavorite={false}
                onOpen={() => setPreviewOpen(true)}
                onToggleFavorite={() => undefined}
                onQuickAdd={() =>
                  toast('Vista previa: el producto aún no está guardado', 'info')
                }
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="mt-4 w-full"
              onClick={() => setPreviewOpen(true)}
            >
              <EyeIcon className="h-4 w-4" />
              Abrir ficha completa
            </Button>

            <p className="mt-4 text-center text-[11px] leading-relaxed text-ink-400">
              Haz clic en la tarjeta o en el botón para abrir la ficha completa con
              los datos que estás editando. Son los mismos componentes de la tienda
              pública.
            </p>
          </div>

          <div className="rounded-3xl border border-brand-100 bg-brand-50/70 p-5 text-xs leading-relaxed text-ink-500">
            <p className="font-semibold text-ink-900">Consejo de publicación</p>
            <p className="mt-2">
              Usa la primera imagen como portada, mantén un fondo limpio y escribe una
              descripción cálida. La etiqueta de recomendado ayuda a destacar tus
              piezas estrella.
            </p>
          </div>
        </aside>
      </div>

      <div className="flex justify-end gap-2 border-t border-brand-100 pt-5">
        <Link
          href="/admin/productos"
          className="inline-flex h-11 items-center rounded-full border border-brand-200 bg-white/70 px-5 text-sm font-medium text-ink-700 transition hover:border-brand-400"
        >
          Cancelar
        </Link>
        <Button type="submit" disabled={saving}>
          {saving ? 'Guardando...' : 'Guardar producto'}
        </Button>
      </div>

      <ProductQuickView
        product={draftProduct}
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        isFavorite={false}
        onToggleFavorite={() => undefined}
        onAddToCart={() =>
          toast('Vista previa: el producto aún no está guardado', 'info')
        }
        preview
      />
    </form>
  );
}
