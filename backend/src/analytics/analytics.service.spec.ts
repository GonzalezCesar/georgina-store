import { describe, expect, it, vi } from 'vitest';
import { AnalyticsService } from './analytics.service.js';
import { AnalyticsEventType, OrderStatus } from '../generated/prisma/enums.js';

describe('AnalyticsService.summary', () => {
  it('computes revenue, interest rate and product rankings', async () => {
    const prisma = {
      category: {
        findMany: vi.fn().mockResolvedValue([
          { id: 'cat-1', name: 'Vestidos', slug: 'vestidos' },
          { id: 'cat-2', name: 'Accesorios', slug: 'accesorios' },
        ]),
      },
      analyticsEvent: {
        findMany: vi.fn().mockResolvedValue([
          ...Array.from({ length: 10 }, () => ({
            type: AnalyticsEventType.VIEW_PRODUCT,
            productId: 'product-1',
            categoryId: 'cat-1',
          })),
          ...Array.from({ length: 2 }, () => ({
            type: AnalyticsEventType.FAVORITE,
            productId: 'product-1',
            categoryId: 'cat-1',
          })),
          ...Array.from({ length: 3 }, () => ({
            type: AnalyticsEventType.ADD_TO_CART,
            productId: 'product-1',
            categoryId: 'cat-1',
          })),
          {
            type: AnalyticsEventType.WHATSAPP_CLICK,
            productId: 'product-1',
            categoryId: 'cat-1',
          },
        ]),
      },
      order: {
        findMany: vi.fn().mockResolvedValue([
          {
            id: 'order-1',
            status: OrderStatus.COMPLETED,
            total: '180.00',
            createdAt: new Date('2026-01-02T10:00:00Z'),
            items: [
              {
                id: 'item-1',
                productId: 'product-1',
                title: 'Vestido Aurora',
                imageUrl: '/uploads/vestido.jpg',
                categoryId: 'cat-1',
                categoryName: 'Vestidos',
                price: '90.00',
                quantity: 2,
                subtotal: '180.00',
              },
            ],
          },
          {
            id: 'order-2',
            status: OrderStatus.PENDING,
            total: '45.00',
            createdAt: new Date('2026-01-03T10:00:00Z'),
            items: [],
          },
        ]),
      },
      product: {
        findMany: vi.fn().mockResolvedValue([
          {
            id: 'product-1',
            title: 'Vestido Aurora',
            images: [{ url: '/uploads/vestido.jpg' }],
            category: { name: 'Vestidos' },
          },
        ]),
      },
    };

    const service = new AnalyticsService(prisma as never);
    const result = await service.summary({
      from: '2026-01-01T00:00:00.000Z',
      to: '2026-01-31T23:59:59.999Z',
    });

    expect(result.kpis.revenue).toBe(180);
    expect(result.kpis.completedOrders).toBe(1);
    expect(result.kpis.pendingOrders).toBe(1);
    expect(result.kpis.views).toBe(10);
    expect(result.kpis.whatsappClicks).toBe(1);

    const vestidos = result.categories.find((category) => category.slug === 'vestidos');
    expect(vestidos?.interestRate).toBe(60);
    expect(vestidos?.completedSales).toBe(2);
    expect(vestidos?.revenue).toBe(180);

    expect(result.topViewed[0]).toMatchObject({ productId: 'product-1', count: 10 });
    expect(result.topSold[0]).toMatchObject({ productId: 'product-1', quantity: 2 });
    expect(result.dailySales).toEqual([
      { date: '2026-01-02', revenue: 180, orders: 1 },
    ]);
  });
});
