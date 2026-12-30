import { describe, expect, it, vi } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import { OrderActionStatus } from './dto/update-order-status.dto.js';
import { OrderStatus } from '../generated/prisma/enums.js';

type ProductFixture = {
  id: string;
  title: string;
  price: string;
  stock: number;
  categoryId: string;
  category: { name: string };
  images: { url: string }[];
};

function product(overrides: Partial<ProductFixture> = {}): ProductFixture {
  return {
    id: 'product-1',
    title: 'Vestido Aurora',
    price: '45.00',
    stock: 5,
    categoryId: 'category-1',
    category: { name: 'Vestidos' },
    images: [{ url: '/uploads/vestido.jpg' }],
    ...overrides,
  };
}

function order(status: OrderStatus = OrderStatus.PENDING) {
  return {
    id: 'order-1',
    status,
    total: '45.00',
    customerName: 'Ana',
    customerPhone: '584120637397',
    note: null,
    items: [
      {
        id: 'item-1',
        orderId: 'order-1',
        productId: 'product-1',
        title: 'Vestido Aurora',
        imageUrl: '/uploads/vestido.jpg',
        categoryId: 'category-1',
        categoryName: 'Vestidos',
        price: '45.00',
        quantity: 1,
        subtotal: '45.00',
      },
    ],
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
  };
}

function createService() {
  const prisma = {
    product: { findMany: vi.fn() },
    order: { create: vi.fn() },
    $transaction: vi.fn(),
  };
  return { service: new OrdersService(prisma as never), prisma };
}

describe('OrdersService.create', () => {
  it('merges duplicate items and computes the total from database prices', async () => {
    const { service, prisma } = createService();
    prisma.product.findMany.mockResolvedValue([product()]);
    prisma.order.create.mockResolvedValue(order());

    await service.create({
      items: [
        { productId: 'product-1', quantity: 1 },
        { productId: 'product-1', quantity: 2 },
      ],
    });

    const createCall = prisma.order.create.mock.calls[0][0];
    expect(createCall.data.total).toBe('135.00');
    expect(createCall.data.items.create[0].quantity).toBe(3);
    expect(createCall.data.items.create[0].subtotal).toBe('135.00');
  });

  it('rejects items with insufficient stock', async () => {
    const { service, prisma } = createService();
    prisma.product.findMany.mockResolvedValue([product({ stock: 1 })]);

    await expect(
      service.create({ items: [{ productId: 'product-1', quantity: 2 }] }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.order.create).not.toHaveBeenCalled();
  });
});

describe('OrdersService.updateStatus', () => {
  it('decrements stock and marks the product out of stock when completing', async () => {
    const { service, prisma } = createService();
    const transaction = {
      order: {
        findUnique: vi.fn().mockResolvedValue(order()),
        update: vi.fn().mockResolvedValue(order(OrderStatus.COMPLETED)),
      },
      product: {
        findUnique: vi
          .fn()
          .mockResolvedValueOnce({ id: 'product-1', title: 'Vestido Aurora', stock: 1 })
          .mockResolvedValueOnce({ stock: 0 }),
        update: vi.fn().mockResolvedValue({}),
        updateMany: vi.fn().mockResolvedValue({ count: 1 }),
      },
    };
    prisma.$transaction.mockImplementation(async (callback: (tx: unknown) => unknown) =>
      callback(transaction),
    );

    await service.updateStatus('order-1', OrderActionStatus.COMPLETED);

    expect(transaction.product.updateMany).toHaveBeenCalledWith({
      where: { id: 'product-1', stock: { gte: 1 } },
      data: { stock: { decrement: 1 } },
    });
    expect(transaction.product.update).toHaveBeenCalledWith({
      where: { id: 'product-1' },
      data: { inStock: false },
    });
    expect(transaction.order.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { status: OrderStatus.COMPLETED } }),
    );
  });

  it('does not complete an order when stock is insufficient', async () => {
    const { service, prisma } = createService();
    const transaction = {
      order: {
        findUnique: vi.fn().mockResolvedValue(order()),
        update: vi.fn(),
      },
      product: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'product-1',
          title: 'Vestido Aurora',
          stock: 0,
        }),
        update: vi.fn(),
      },
    };
    prisma.$transaction.mockImplementation(async (callback: (tx: unknown) => unknown) =>
      callback(transaction),
    );

    await expect(
      service.updateStatus('order-1', OrderActionStatus.COMPLETED),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(transaction.product.update).not.toHaveBeenCalled();
    expect(transaction.order.update).not.toHaveBeenCalled();
  });

  it('rejects a transition from an already closed order', async () => {
    const { service, prisma } = createService();
    const transaction = {
      order: {
        findUnique: vi.fn().mockResolvedValue(order(OrderStatus.COMPLETED)),
        update: vi.fn(),
      },
      product: { findUnique: vi.fn(), update: vi.fn() },
    };
    prisma.$transaction.mockImplementation(async (callback: (tx: unknown) => unknown) =>
      callback(transaction),
    );

    await expect(
      service.updateStatus('order-1', OrderActionStatus.CANCELLED),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(transaction.order.update).not.toHaveBeenCalled();
  });
});
