import type {
  AnalyticsEventType,
  AnalyticsSummary,
  AuthUser,
  Category,
  LoginResponse,
  Order,
  OrderListResponse,
  OrderStatus,
  Product,
  ProductListResponse,
  ProductQuery,
  StoreSettings,
  UpdateStoreSettingsPayload,
} from './types';

export const API_ORIGIN = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001').replace(
  /\/$/,
  '',
);

export class ApiError extends Error {
  status: number;
  details: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  token?: string | null;
  signal?: AbortSignal;
};

function buildQuery(params?: Record<string, unknown>): string {
  if (!params) return '';
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    query.set(key, String(value));
  }
  const result = query.toString();
  return result ? `?${result}` : '';
}

async function parseError(response: Response): Promise<ApiError> {
  let details: unknown = null;
  let message = 'Ocurrió un error inesperado';

  try {
    details = await response.json();
    const body = details as { message?: string | string[]; error?: string };
    if (Array.isArray(body.message)) message = body.message.join('. ');
    else if (body.message) message = body.message;
    else if (body.error) message = body.error;
  } catch {
    // Keep the generic message.
  }

  return new ApiError(message, response.status, details);
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers();
  const isFormData = options.body instanceof FormData;

  if (options.body !== undefined && !isFormData) {
    headers.set('Content-Type', 'application/json');
  }
  if (options.token) headers.set('Authorization', `Bearer ${options.token}`);

  const response = await fetch(`${API_ORIGIN}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body:
      options.body === undefined
        ? undefined
        : isFormData
          ? (options.body as FormData)
          : JSON.stringify(options.body),
    signal: options.signal,
  });

  if (!response.ok) throw await parseError(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export async function serverRequest<T>(path: string): Promise<T> {
  const response = await fetch(`${API_ORIGIN}${path}`, {
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw await parseError(response);
  return (await response.json()) as T;
}

export function resolveImageUrl(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return `${API_ORIGIN}${url.startsWith('/') ? url : `/${url}`}`;
}

// Auth -----------------------------------------------------------------------

export function login(email: string, password: string) {
  return apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

export function getMe(token: string) {
  return apiRequest<AuthUser>('/auth/me', { token });
}

// Catalog --------------------------------------------------------------------

export function getProducts(query: ProductQuery = {}, signal?: AbortSignal) {
  return apiRequest<ProductListResponse>(`/products${buildQuery(query)}`, { signal });
}

export function getProduct(id: string, signal?: AbortSignal) {
  return apiRequest<Product>(`/products/${id}`, { signal });
}

export function createProduct(payload: unknown, token: string) {
  return apiRequest<Product>('/products', { method: 'POST', body: payload, token });
}

export function updateProduct(id: string, payload: unknown, token: string) {
  return apiRequest<Product>(`/products/${id}`, { method: 'PATCH', body: payload, token });
}

export function deleteProduct(id: string, token: string) {
  return apiRequest<{ success: boolean }>(`/products/${id}`, {
    method: 'DELETE',
    token,
  });
}

export function getCategories(signal?: AbortSignal) {
  return apiRequest<Category[]>('/categories', { signal });
}

export function createCategory(
  payload: { name: string; description?: string; slug?: string },
  token: string,
) {
  return apiRequest<Category>('/categories', { method: 'POST', body: payload, token });
}

export function updateCategory(
  id: string,
  payload: { name?: string; description?: string; slug?: string },
  token: string,
) {
  return apiRequest<Category>(`/categories/${id}`, {
    method: 'PATCH',
    body: payload,
    token,
  });
}

export function deleteCategory(id: string, token: string) {
  return apiRequest<{ success: boolean }>(`/categories/${id}`, {
    method: 'DELETE',
    token,
  });
}

// Settings -------------------------------------------------------------------

export function getSettings(signal?: AbortSignal) {
  return apiRequest<StoreSettings>('/settings', { signal });
}

export function updateSettings(payload: UpdateStoreSettingsPayload, token: string) {
  return apiRequest<StoreSettings>('/settings', { method: 'PATCH', body: payload, token });
}

// Uploads --------------------------------------------------------------------

export async function uploadImages(files: File[], token: string) {
  const formData = new FormData();
  files.forEach((file) => formData.append('files', file));
  return apiRequest<{ urls: string[] }>('/uploads', {
    method: 'POST',
    body: formData,
    token,
  });
}

// Orders ---------------------------------------------------------------------

export function createOrder(payload: {
  customerName?: string;
  customerPhone?: string;
  note?: string;
  items: { productId: string; quantity: number }[];
}) {
  return apiRequest<Order>('/orders', { method: 'POST', body: payload });
}

export function getOrders(
  query: {
    status?: OrderStatus;
    search?: string;
    from?: string;
    to?: string;
    page?: number;
    limit?: number;
  } = {},
  token?: string,
  signal?: AbortSignal,
) {
  return apiRequest<OrderListResponse>(`/orders${buildQuery(query)}`, { token, signal });
}

export function getOrder(id: string, token: string, signal?: AbortSignal) {
  return apiRequest<Order>(`/orders/${id}`, { token, signal });
}

export function updateOrderStatus(
  id: string,
  status: Exclude<OrderStatus, 'PENDING'>,
  token: string,
) {
  return apiRequest<Order>(`/orders/${id}/status`, {
    method: 'PATCH',
    body: { status },
    token,
  });
}

// Analytics ------------------------------------------------------------------

export function trackEvent(payload: {
  type: AnalyticsEventType;
  productId?: string;
  categoryId?: string;
}) {
  return fetch(`${API_ORIGIN}/analytics/event`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => undefined);
}

export function getAnalyticsSummary(
  params: { from?: string; to?: string } = {},
  token?: string,
  signal?: AbortSignal,
) {
  return apiRequest<AnalyticsSummary>(`/analytics/summary${buildQuery(params)}`, {
    token,
    signal,
  });
}
