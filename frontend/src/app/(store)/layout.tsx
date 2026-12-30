import { StoreProvider } from '@/components/providers/store-provider';
import { StoreThemeProvider } from '@/components/providers/store-theme-provider';
import { SiteHeader } from '@/components/store/site-header';
import { SiteFooter } from '@/components/store/site-footer';
import { CartDrawer } from '@/components/store/cart-drawer';
import { FavoritesDrawer } from '@/components/store/favorites-drawer';

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <StoreThemeProvider>
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <CartDrawer />
        <FavoritesDrawer />
      </StoreThemeProvider>
    </StoreProvider>
  );
}
