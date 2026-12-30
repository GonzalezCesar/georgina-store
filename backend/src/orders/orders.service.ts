import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { OrderStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { decimalToNumber, fromCents, toCents } from '../common/utils/value.js';
import { buildDateRange } from '../common/utils/date.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { QueryOrdersDto } from './dto/query-orders.dto.js';
import { OrderActionStatus } from './dto/update-order-status.dto.js';

const orderInclude = {
  items: { orderBy: { id: 'asc' } },
} satisfies Prisma.OrderInclude;

type OrderWithItems = Prisma.OrderGetPayload<{ include: typeof orderInclude }>;

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateOrderDto) {
    const quantities = new Map<string, number>();
    for (const item of dto.items) {
      quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
    }

    const products = await this.prisma.product.findMany({
      where: { id: { in: [...quantities.keys()] } },
      include: {
        category: { select: { name: true } },
        images: { orderBy: { order: 'asc' }, take: 1 },
      },
    });

    if (products.length !== quantities.size) {
      throw new BadRequestException('Uno o más productos del pedido no existen');
    }

    const items = [...quantities.entries()].map(([productId, quantity]) => {
      const product = products.find((candidate) => candidate.id === productId);
      if (!product) throw new BadRequestException('Producto no encontrado');

      if (product.stock < quantity) {
        throw new BadRequestException(
          `No hay stock suficiente de "${product.title}". Disponible: ${product.stock}`,
        );
      }

      const unitCents = toCents(product.price.toString());
      return {
        productId: product.id,
        title: product.title,
        imageUrl: product.images[0]?.url ?? null,
        categoryId: product.categoryId,
        categoryName: product.category.name,
        price: fromCents(unitCents),
        quantity,
        subtotal: fromCents(unitCents * quantity),
      };
    });

    const totalCents = items.reduce(
      (total, item) => total + toCents(item.subtotal),
      0,
    );

    const order = await this.prisma.order.create({
      data: {
        total: fromCents(totalCents),
        customerName: dto.customerName?.trim() || null,
        customerPhone: dto.customerPhone?.trim() || null,
        note: dto.note?.trim() || null,
        items: { create: items },
      },
      include: orderInclude,
    });

    return this.mapOrder(order);
  }

  async findAll(query: QueryOrdersDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 50;
    const where: Prisma.OrderWhereInput = {};

    if (query.status) where.status = query.status;

    if (query.search?.trim()) {
      const search = query.search.trim();
      where.OR = [
        { id: { contains: search, mode: 'insensitive' } },
        { customerName: { contains: search, mode: 'insensitive' } },
        { customerPhone: { contains: search, mode: 'insensitive' } },
      ];
    }

    const createdAt = buildDateRange(query.from, query.to);
    if (createdAt) where.createdAt = createdAt;

    const [items, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        where,
        include: orderInclude,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      items: items.map((order) => this.mapOrder(order)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: orderInclude,
    });

    if (!order) throw new NotFoundException('Pedido no encontrado');
    return this.mapOrder(order);
  }

  async updateStatus(id: string, status: OrderActionStatus) {
    const updated = await this.prisma.$transaction(async (transaction) => {
      const order = await transaction.order.findUnique({
        where: { id },
        include: { items: true },
      });

      if (!order) throw new NotFoundException('Pedido no encontrado');

      if (order.status !== OrderStatus.PENDING) {
        throw new BadRequestException('Este pedido ya fue completado o cancelado');
      }

      if (status === OrderActionStatus.COMPLETED) {
        await this.discountStock(transaction, order.items);
      }

      return transaction.order.update({
        where: { id },
        data: { status },
        include: orderInclude,
      });
    });

    return this.mapOrder(updated);
  }

  private async discountStock(
    transaction: Prisma.TransactionClient,
    items: { productId: string | null; title: string; quantity: number }[],
  ) {
    for (const item of items) {
      if (!item.productId) continue;

      const product = await transaction.product.findUnique({
        where: { id: item.productId },
        select: { id: true, title: true, stock: true },
      });

      if (!product) continue;

      if (product.stock < item.quantity) {
        throw new BadRequestException(
          `No hay stock suficiente de "${product.title}". Disponible: ${product.stock}, solicitado: ${item.quantity}`,
        );
      }

      const decremented = await transaction.product.updateMany({
        where: { id: product.id, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } },
      });

      if (decremented.count === 0) {
        throw new BadRequestException(
          `El stock de "${product.title}" cambió mientras se procesaba el pedido. Intenta de nuevo.`,
        );
      }

      const updated = await transaction.product.findUnique({
        where: { id: product.id },
        select: { stock: true },
      });

      await transaction.product.update({
        where: { id: product.id },
        data: { inStock: (updated?.stock ?? 0) > 0 },
      });
    }
  }

  private mapOrder(order: OrderWithItems) {
    return {
      id: order.id,
      status: order.status,
      total: decimalToNumber(order.total),
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      note: order.note,
      items: order.items.map((item) => ({
        id: item.id,
        productId: item.productId,
        title: item.title,
        imageUrl: item.imageUrl,
        categoryId: item.categoryId,
        categoryName: item.categoryName,
        price: decimalToNumber(item.price),
        quantity: item.quantity,
        subtotal: decimalToNumber(item.subtotal),
      })),
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }
}
