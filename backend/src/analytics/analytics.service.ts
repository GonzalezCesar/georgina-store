import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AnalyticsEventType, OrderStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { toCents } from '../common/utils/value.js';
import { TrackEventDto } from './dto/track-event.dto.js';
import { SummaryQueryDto } from './dto/summary-query.dto.js';

type EventTypeCounts = Record<AnalyticsEventType, number>;

function emptyEventCounts(): EventTypeCounts {
  return {
    VIEW_PRODUCT: 0,
    FAVORITE: 0,
    ADD_TO_CART: 0,
    WHATSAPP_CLICK: 0,
  };
}

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async track(dto: TrackEventDto) {
    let categoryId = dto.categoryId ?? null;

    if (dto.productId) {
      const product = await this.prisma.product.findUnique({
        where: { id: dto.productId },
        select: { categoryId: true },
      });

      if (!product) throw new NotFoundException('Producto no encontrado');
      categoryId = categoryId ?? product.categoryId;
    }

    await this.prisma.analyticsEvent.create({
      data: {
        type: dto.type,
        productId: dto.productId ?? null,
        categoryId,
      },
    });

    return { success: true };
  }

  async summary(query: SummaryQueryDto) {
    const now = new Date();
    const defaultFrom = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    let from = query.from ? new Date(query.from) : defaultFrom;
    let to = query.to ? new Date(query.to) : now;

    if (!query.from && query.to) {
      from = new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(query.to ?? '')) {
      to = new Date(to);
      to.setUTCHours(23, 59, 59, 999);
    }

    if (from > to) {
      throw new BadRequestException('El rango de fechas no es válido');
    }

    const [categories, events, orders] = await Promise.all([
      this.prisma.category.findMany({ orderBy: { name: 'asc' } }),
      this.prisma.analyticsEvent.findMany({
        where: { createdAt: { gte: from, lte: to } },
        select: { type: true, productId: true, categoryId: true },
      }),
      this.prisma.order.findMany({
        where: { createdAt: { gte: from, lte: to } },
        include: { items: true },
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    const totalEvents = emptyEventCounts();
    const eventsByProduct = new Map<string, { views: number; addToCart: number }>();
    const categoryStats = new Map(
      categories.map((category) => [
        category.id,
        {
          id: category.id,
          name: category.name,
          slug: category.slug,
          views: 0,
          favorites: 0,
          addToCart: 0,
          whatsappClicks: 0,
          completedSales: 0,
          revenueCents: 0,
        },
      ]),
    );

    for (const event of events) {
      totalEvents[event.type] += 1;

      if (event.categoryId) {
        const stats = categoryStats.get(event.categoryId);
        if (stats) {
          if (event.type === AnalyticsEventType.VIEW_PRODUCT) stats.views += 1;
          if (event.type === AnalyticsEventType.FAVORITE) stats.favorites += 1;
          if (event.type === AnalyticsEventType.ADD_TO_CART) stats.addToCart += 1;
          if (event.type === AnalyticsEventType.WHATSAPP_CLICK) stats.whatsappClicks += 1;
        }
      }

      if (event.productId) {
        const productStats = eventsByProduct.get(event.productId) ?? {
          views: 0,
          addToCart: 0,
        };
        if (event.type === AnalyticsEventType.VIEW_PRODUCT) productStats.views += 1;
        if (event.type === AnalyticsEventType.ADD_TO_CART) productStats.addToCart += 1;
        eventsByProduct.set(event.productId, productStats);
      }
    }

    const statusCounts: Record<OrderStatus, number> = {
      PENDING: 0,
      COMPLETED: 0,
      CANCELLED: 0,
    };
    const dailySales = new Map<string, { date: string; revenueCents: number; orders: number }>();
    const soldByProduct = new Map<
      string,
      {
        productId: string;
        title: string;
        imageUrl: string | null;
        quantity: number;
        revenueCents: number;
      }
    >();

    let revenueCents = 0;

    for (const order of orders) {
      statusCounts[order.status] += 1;

      if (order.status !== OrderStatus.COMPLETED) continue;

      const orderCents = toCents(order.total.toString());
      revenueCents += orderCents;

      const day = order.createdAt.toISOString().slice(0, 10);
      const daily = dailySales.get(day) ?? { date: day, revenueCents: 0, orders: 0 };
      daily.revenueCents += orderCents;
      daily.orders += 1;
      dailySales.set(day, daily);

      for (const item of order.items) {
        if (item.categoryId) {
          const stats = categoryStats.get(item.categoryId);
          if (stats) {
            stats.completedSales += item.quantity;
            stats.revenueCents += toCents(item.subtotal.toString());
          }
        }

        if (!item.productId) continue;
        const sold = soldByProduct.get(item.productId) ?? {
          productId: item.productId,
          title: item.title,
          imageUrl: item.imageUrl,
          quantity: 0,
          revenueCents: 0,
        };
        sold.quantity += item.quantity;
        sold.revenueCents += toCents(item.subtotal.toString());
        soldByProduct.set(item.productId, sold);
      }
    }

    const productIds = [...eventsByProduct.keys()];
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
      select: {
        id: true,
        title: true,
        images: { orderBy: { order: 'asc' }, take: 1 },
        category: { select: { name: true } },
      },
    });
    const productsById = new Map(products.map((product) => [product.id, product]));

    const topViewed = [...eventsByProduct.entries()]
      .filter(([productId]) => productsById.has(productId))
      .map(([productId, stats]) => {
        const product = productsById.get(productId);
        return {
          productId,
          title: product?.title ?? 'Producto',
          imageUrl: product?.images[0]?.url ?? null,
          categoryName: product?.category.name ?? null,
          count: stats.views,
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const topAddedToCart = [...eventsByProduct.entries()]
      .filter(([productId]) => productsById.has(productId))
      .map(([productId, stats]) => {
        const product = productsById.get(productId);
        return {
          productId,
          title: product?.title ?? 'Producto',
          imageUrl: product?.images[0]?.url ?? null,
          categoryName: product?.category.name ?? null,
          count: stats.addToCart,
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const topSold = [...soldByProduct.values()]
      .map((product) => ({
        productId: product.productId,
        title: product.title,
        imageUrl: product.imageUrl,
        quantity: product.quantity,
        revenue: product.revenueCents / 100,
      }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    const categoryMetrics = [...categoryStats.values()].map((category) => {
      const interactions = category.favorites + category.addToCart + category.whatsappClicks;
      return {
        id: category.id,
        name: category.name,
        slug: category.slug,
        views: category.views,
        favorites: category.favorites,
        addToCart: category.addToCart,
        whatsappClicks: category.whatsappClicks,
        completedSales: category.completedSales,
        revenue: category.revenueCents / 100,
        interestRate: category.views > 0 ? (interactions / category.views) * 100 : 0,
        conversionRate:
          category.views > 0 ? (category.completedSales / category.views) * 100 : 0,
      };
    });

    return {
      range: { from, to },
      kpis: {
        revenue: revenueCents / 100,
        completedOrders: statusCounts.COMPLETED,
        pendingOrders: statusCounts.PENDING,
        cancelledOrders: statusCounts.CANCELLED,
        totalOrders: orders.length,
        views: totalEvents.VIEW_PRODUCT,
        favorites: totalEvents.FAVORITE,
        addToCart: totalEvents.ADD_TO_CART,
        whatsappClicks: totalEvents.WHATSAPP_CLICK,
        totalEvents: events.length,
      },
      categories: categoryMetrics,
      topViewed,
      topAddedToCart,
      topSold,
      dailySales: [...dailySales.values()]
        .map((day) => ({
          date: day.date,
          revenue: day.revenueCents / 100,
          orders: day.orders,
        }))
        .sort((a, b) => a.date.localeCompare(b.date)),
    };
  }
}
