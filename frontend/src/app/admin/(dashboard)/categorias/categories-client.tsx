'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/providers/auth-provider';
import { useToast } from '@/components/providers/toast-provider';
import {
  Badge,
  Button,
  EmptyState,
  Field,
  Input,
  Skeleton,
  Textarea,
} from '@/components/ui/primitives';
import { Drawer, Modal } from '@/components/ui/overlays';
import {
  EditIcon,
  ExternalIcon,
  PackageIcon,
  PlusIcon,
  TagsIcon,
  TrashIcon,
} from '@/components/ui/icons';
import { ProductImage } from '@/components/store/product-image';
import {
  ApiError,
  createCategory,
  deleteCategory,
  getCategories,
  getProducts,
  updateCategory,
} from '@/lib/api';
import { formatDate, formatPrice } from '@/lib/utils';
import type { Category, Product } from '@/lib/types';

export default function AdminCategoriesPage() {
  const { token } = useAuth();
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Category | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [productsCategory, setProductsCategory] = useState<Category | null>(null);
  const [categoryProducts, setCategoryProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [productsRefreshTick, setProductsRefreshTick] = useState(0);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    const controller = new AbortController();
    setLoading(true);

    getCategories(controller.signal)
      .then((response) => {
        if (!cancelled) setCategories(response);
      })
      .catch((requestError) => {
        if (cancelled) return;
        if (requestError instanceof DOMException && requestError.name === 'AbortError') return;
        setError(
          requestError instanceof ApiError
            ? requestError.message
            : 'No pudimos cargar las categorías.',
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [token, refreshTick]);

  useEffect(() => {
    if (!token || !productsCategory) return;

    let cancelled = false;
    const controller = new AbortController();
    setProductsLoading(true);
    setProductsError(null);
    setCategoryProducts([]);

    getProducts({ categoryId: productsCategory.id, limit: 100 }, controller.signal)
      .then((response) => {
        if (!cancelled) setCategoryProducts(response.items);
      })
      .catch((requestError) => {
        if (cancelled) return;
        if (requestError instanceof DOMException && requestError.name === 'AbortError') return;
        setProductsError(
          requestError instanceof ApiError
            ? requestError.message
            : 'No pudimos cargar los productos de esta categoría.',
        );
      })
      .finally(() => {
        if (!cancelled) setProductsLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [token, productsCategory, productsRefreshTick]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setFormOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setName(category.name);
    setDescription(category.description ?? '');
    setFormOpen(true);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token || !name.trim()) return;
    setSaving(true);

    try {
      if (editing) {
        const updated = await updateCategory(
          editing.id,
          { name: name.trim(), description: description.trim() || undefined },
          token,
        );
        setCategories((current) =>
          current.map((category) => (category.id === updated.id ? updated : category)),
        );
        toast('Categoría actualizada');
      } else {
        const created = await createCategory(
          { name: name.trim(), description: description.trim() || undefined },
          token,
        );
        setCategories((current) => [...current, created].sort((a, b) => a.name.localeCompare(b.name)));
        toast('Categoría creada');
      }
      setFormOpen(false);
    } catch (saveError) {
      toast(
        saveError instanceof ApiError ? saveError.message : 'No pudimos guardar la categoría',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || !token) return;
    setDeleting(true);

    try {
      await deleteCategory(deleteTarget.id, token);
      setCategories((current) => current.filter((category) => category.id !== deleteTarget.id));
      setDeleteTarget(null);
      toast('Categoría eliminada');
    } catch (deleteError) {
      toast(
        deleteError instanceof ApiError
          ? deleteError.message
          : 'No pudimos eliminar la categoría',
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
            Organización
          </p>
          <h1 className="mt-1 font-display text-3xl text-ink-900 sm:text-4xl">
            Categorías
          </h1>
          <p className="mt-2 text-sm text-ink-500">
            Crea tantas categorías como necesites para organizar vestidos, accesorios
            y nuevas colecciones.
          </p>
        </div>
        <Button onClick={openCreate}>
          <PlusIcon className="h-4 w-4" />
          Nueva categoría
        </Button>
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

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-40 rounded-3xl" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          title="Aún no hay categorías"
          description="Crea la primera categoría para empezar a organizar tus productos."
          icon={<TagsIcon className="h-9 w-9" />}
          action={<Button onClick={openCreate}>Crear categoría</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <article
              key={category.id}
              className="flex flex-col rounded-3xl border border-brand-100 bg-white/75 p-5 shadow-[0_10px_30px_-28px_rgba(63,42,50,0.4)]"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-100 text-brand-700">
                  <TagsIcon className="h-5 w-5" />
                </span>
                <Badge tone="rose">
                  {category.productCount} producto{category.productCount === 1 ? '' : 's'}
                </Badge>
              </div>
              <h2 className="mt-4 font-display text-xl text-ink-900">{category.name}</h2>
              <p className="mt-1 text-xs text-ink-400">/categoria/{category.slug}</p>
              <p className="mt-3 line-clamp-2 flex-1 text-sm leading-relaxed text-ink-500">
                {category.description || 'Sin descripción.'}
              </p>
              <p className="mt-3 text-[10px] text-ink-300">
                Creada el {formatDate(category.createdAt)}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-brand-100 pt-3">
                <button
                  type="button"
                  onClick={() => setProductsCategory(category)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand-100 px-3.5 text-xs font-medium text-brand-700 transition hover:bg-brand-200"
                >
                  <PackageIcon className="h-3.5 w-3.5" />
                  Ver productos ({category.productCount})
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(category)}
                    className="grid h-9 w-9 place-items-center rounded-full border border-brand-200 bg-white text-ink-500 transition hover:border-brand-400 hover:text-brand-700"
                    aria-label={`Editar ${category.name}`}
                  >
                    <EditIcon className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(category)}
                    disabled={category.productCount > 0}
                    title={
                      category.productCount > 0
                        ? 'No puedes eliminar una categoría con productos'
                        : 'Eliminar categoría'
                    }
                    className="grid h-9 w-9 place-items-center rounded-full border border-brand-200 bg-white text-ink-500 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label={`Eliminar ${category.name}`}
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Drawer
        open={Boolean(productsCategory)}
        onClose={() => setProductsCategory(null)}
        title={
          productsCategory ? `Productos de ${productsCategory.name}` : 'Productos'
        }
        width="xl"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-ink-500">
              {productsLoading
                ? 'Cargando productos...'
                : `${categoryProducts.length} producto${categoryProducts.length === 1 ? '' : 's'}`}
            </p>
            <Link
              href="/admin/productos"
              className="text-xs font-medium text-brand-700 underline decoration-brand-300 underline-offset-2 transition hover:text-brand-600"
            >
              Ir a productos
            </Link>
          </div>

          {productsError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {productsError}
              <button
                type="button"
                onClick={() => setProductsRefreshTick((value) => value + 1)}
                className="ml-2 underline"
              >
                Reintentar
              </button>
            </div>
          ) : null}

          {productsLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 rounded-2xl border border-brand-100 bg-white/75 p-3"
                >
                  <Skeleton className="h-20 w-16 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                </div>
              ))}
            </div>
          ) : !productsError && categoryProducts.length === 0 ? (
            <EmptyState
              title="Sin productos en esta categoría"
              description="Cuando asignes productos a esta categoría aparecerán aquí."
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
          ) : !productsError ? (
            <div className="space-y-3">
              {categoryProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center gap-3 rounded-2xl border border-brand-100 bg-white/75 p-3"
                >
                  <Link
                    href={`/admin/productos/${product.id}/editar`}
                    className="flex min-w-0 flex-1 items-center gap-3"
                  >
                    <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-brand-50">
                      <ProductImage
                        src={product.images[0]?.url}
                        alt={product.title}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-brand-500">
                        {product.category.name}
                      </p>
                      <h3 className="line-clamp-2 font-display text-base leading-snug text-ink-900">
                        {product.title}
                      </h3>
                      <p className="mt-1 text-sm font-semibold text-ink-900">
                        {formatPrice(product.price)}
                      </p>
                    </div>
                  </Link>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <Badge tone={product.inStock ? 'green' : 'neutral'}>
                      {product.inStock ? `${product.stock} en stock` : 'Agotado'}
                    </Badge>
                    <div className="flex items-center gap-1">
                      <Link
                        href={`/admin/productos/${product.id}/editar`}
                        className="grid h-9 w-9 place-items-center rounded-full border border-brand-200 bg-white text-ink-500 transition hover:border-brand-400 hover:text-brand-700"
                        aria-label={`Editar ${product.title}`}
                      >
                        <EditIcon className="h-4 w-4" />
                      </Link>
                      <Link
                        href={`/?product=${encodeURIComponent(product.slug || product.id)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="grid h-9 w-9 place-items-center rounded-full border border-brand-200 bg-white text-ink-500 transition hover:border-brand-400 hover:text-brand-700"
                        aria-label={`Ver ${product.title} en la tienda`}
                      >
                        <ExternalIcon className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </Drawer>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Editar categoría' : 'Nueva categoría'}
        description="El slug se genera automáticamente a partir del nombre."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setFormOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="category-form" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar'}
            </Button>
          </>
        }
      >
        <form id="category-form" onSubmit={handleSave} className="space-y-4">
          <Field label="Nombre">
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ej. Carteras"
              required
            />
          </Field>
          <Field label="Descripción">
            <Textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Describe esta categoría..."
              className="min-h-24"
            />
          </Field>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Eliminar categoría"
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
          <strong className="text-ink-900">{deleteTarget?.name}</strong>?
        </p>
      </Modal>
    </div>
  );
}
