export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  productCount: number;
  createdAt: string;
  updatedAt: string;
};

export type ProductImage = {
  id: string;
  url: string;
  order: number;
};

export type Product = {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  inStock: boolean;
  isRecommended: boolean;
  categoryId: string;
  category: { id: string; name: string; slug: string };
  images: ProductImage[];
  createdAt: string;
  updatedAt: string;
};

export type ProductListResponse = {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type ProductQuery = {
  search?: string;
  categoryId?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sort?: 'recommended' | 'price_asc' | 'price_desc' | 'newest';
  page?: number;
  limit?: number;
};

export type CartItem = {
  productId: string;
  title: string;
  price: number;
  imageUrl: string | null;
  categoryId: string;
  categoryName: string;
  stock: number;
  quantity: number;
};

export type FavoriteItem = {
  productId: string;
  title: string;
  price: number;
  imageUrl: string | null;
  categoryId: string;
  categoryName: string;
  stock: number;
  slug: string;
};

export type OrderStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED';

export type OrderItem = {
  id: string;
  productId: string | null;
  title: string;
  imageUrl: string | null;
  categoryId: string | null;
  categoryName: string | null;
  price: number;
  quantity: number;
  subtotal: number;
};

export type Order = {
  id: string;
  status: OrderStatus;
  total: number;
  customerName: string | null;
  customerPhone: string | null;
  note: string | null;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
};

export type OrderListResponse = {
  items: Order[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type AuthUser = {
  id: string;
  email: string;
  name: string;
};

export type LoginResponse = {
  accessToken: string;
  user: AuthUser;
};

export type StoreSettings = {
  id: string;
  themePreset: string;
  backgroundColor: string;
  primaryColor: string;
  accentColor: string;
  cardColor: string;
  createdAt: string;
  updatedAt: string;
};

export type ThemeColors = Pick<
  StoreSettings,
  'themePreset' | 'backgroundColor' | 'primaryColor' | 'accentColor' | 'cardColor'
>;

export type UpdateStoreSettingsPayload = Partial<ThemeColors>;

export type AnalyticsEventType =
  | 'VIEW_PRODUCT'
  | 'FAVORITE'
  | 'ADD_TO_CART'
  | 'WHATSAPP_CLICK';

export type CategoryMetric = {
  id: string;
  name: string;
  slug: string;
  views: number;
  favorites: number;
  addToCart: number;
  whatsappClicks: number;
  completedSales: number;
  revenue: number;
  interestRate: number;
  conversionRate: number;
};

export type TopProduct = {
  productId: string;
  title: string;
  imageUrl: string | null;
  categoryName?: string | null;
  count?: number;
  quantity?: number;
  revenue?: number;
};

export type AnalyticsSummary = {
  range: { from: string; to: string };
  kpis: {
    revenue: number;
    completedOrders: number;
    pendingOrders: number;
    cancelledOrders: number;
    totalOrders: number;
    views: number;
    favorites: number;
    addToCart: number;
    whatsappClicks: number;
    totalEvents: number;
  };
  categories: CategoryMetric[];
  topViewed: TopProduct[];
  topAddedToCart: TopProduct[];
  topSold: TopProduct[];
  dailySales: { date: string; revenue: number; orders: number }[];
};
