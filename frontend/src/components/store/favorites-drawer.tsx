'use client';

import { Drawer } from '@/components/ui/overlays';
import { Button, EmptyState } from '@/components/ui/primitives';
import { BagIcon, HeartIcon, TrashIcon } from '@/components/ui/icons';
import { useStore } from '@/components/providers/store-provider';
import { formatPrice } from '@/lib/utils';
import type { FavoriteItem, Product } from '@/lib/types';
import { ProductImage } from './product-image';

function favoriteToProduct(favorite: FavoriteItem): Product {
  return {
    id: favorite.productId,
    title: favorite.title,
    slug: favorite.slug,
    description: '',
    price: favorite.price,
    stock: favorite.stock,
    inStock: favorite.stock > 0,
    isRecommended: false,
    categoryId: favorite.categoryId,
    category: { id: favorite.categoryId, name: favorite.categoryName, slug: '' },
    images: favorite.imageUrl
      ? [{ id: `${favorite.productId}-favorite`, url: favorite.imageUrl, order: 0 }]
      : [],
    createdAt: '',
    updatedAt: '',
  };
}

export function FavoritesDrawer() {
  const {
    favorites,
    isFavoritesOpen,
    closeFavorites,
    removeFavorite,
    addToCart,
    openProduct,
  } = useStore();

  return (
    <Drawer open={isFavoritesOpen} onClose={closeFavorites} title="Tus favoritos" width="md">
      {favorites.length === 0 ? (
        <EmptyState
          title="Aún no tienes favoritos"
          description="Toca el corazón de los productos que te gusten y los guardaremos aquí."
          icon={<HeartIcon className="h-9 w-9" />}
          action={
            <Button variant="secondary" onClick={closeFavorites}>
              Descubrir productos
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {favorites.map((favorite) => {
            const product = favoriteToProduct(favorite);
            return (
              <div
                key={favorite.productId}
                className="flex gap-3 rounded-2xl border border-brand-100 bg-card/70 p-3"
              >
                <button
                  type="button"
                  className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-brand-50"
                  onClick={() => {
                    openProduct(product);
                    closeFavorites();
                  }}
                  aria-label={`Ver ${favorite.title}`}
                >
                  <ProductImage
                    src={favorite.imageUrl}
                    alt={favorite.title}
                    className="h-full w-full"
                  />
                </button>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      className="text-left"
                      onClick={() => {
                        openProduct(product);
                        closeFavorites();
                      }}
                    >
                      <p className="text-[10px] uppercase tracking-[0.16em] text-brand-500">
                        {favorite.categoryName}
                      </p>
                      <h3 className="line-clamp-2 font-display text-base leading-snug text-ink-900">
                        {favorite.title}
                      </h3>
                    </button>
                    <button
                      type="button"
                      aria-label={`Eliminar ${favorite.title} de favoritos`}
                      onClick={() => removeFavorite(favorite.productId)}
                      className="rounded-full p-1.5 text-ink-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                    <span className="text-sm font-semibold text-ink-900">
                      {formatPrice(favorite.price)}
                    </span>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={favorite.stock <= 0}
                      onClick={() => {
                        addToCart(product);
                        closeFavorites();
                      }}
                    >
                      <BagIcon className="h-3.5 w-3.5" />
                      Añadir
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Drawer>
  );
}
