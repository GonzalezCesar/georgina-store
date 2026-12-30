import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UploadsService } from '../uploads/uploads.service.js';
import { decimalToNumber, slugify } from '../common/utils/value.js';
import { CreateProductDto, ProductImageDto } from './dto/create-product.dto.js';
import { QueryProductsDto, ProductSort } from './dto/query-products.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';

const productInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: { order: 'asc' } },
} satisfies Prisma.ProductInclude;

type ProductWithRelations = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploadsService: UploadsService,
  ) {}

  async findAll(query: QueryProductsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 60;
    const where = this.buildWhere(query);

    const [items, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        include: productInclude,
        orderBy: this.buildOrderBy(query.sort),
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      items: items.map((product) => this.mapProduct(product)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(idOrSlug: string) {
    const product = await this.prisma.product.findFirst({
      where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
      include: productInclude,
    });

    if (!product) throw new NotFoundException('Producto no encontrado');
    return this.mapProduct(product);
  }

  async create(dto: CreateProductDto) {
    await this.ensureCategory(dto.categoryId);

    const slug = await this.uniqueSlug(dto.slug ? slugify(dto.slug) : slugify(dto.title));
    const images = this.normalizeImages(dto.images ?? []);

    const product = await this.prisma.product.create({
      data: {
        title: dto.title.trim(),
        slug,
        description: dto.description.trim(),
        price: dto.price,
        stock: dto.stock,
        inStock: dto.stock > 0,
        isRecommended: dto.isRecommended ?? false,
        categoryId: dto.categoryId,
        images: {
          create: images.map((image) => ({ url: image.url, order: image.order })),
        },
      },
      include: productInclude,
    });

    return this.mapProduct(product);
  }

  async update(id: string, dto: UpdateProductDto) {
    const existing = await this.prisma.product.findUnique({
      where: { id },
      include: { images: true },
    });
    if (!existing) throw new NotFoundException('Producto no encontrado');

    if (dto.categoryId !== undefined) {
      await this.ensureCategory(dto.categoryId);
    }

    const data: Prisma.ProductUpdateInput = {};

    if (dto.title !== undefined) data.title = dto.title.trim();
    if (dto.description !== undefined) data.description = dto.description.trim();
    if (dto.price !== undefined) data.price = dto.price;
    if (dto.stock !== undefined) {
      data.stock = dto.stock;
      data.inStock = dto.stock > 0;
    }
    if (dto.isRecommended !== undefined) data.isRecommended = dto.isRecommended;
    if (dto.categoryId !== undefined) data.category = { connect: { id: dto.categoryId } };
    if (dto.slug !== undefined) {
      data.slug = await this.uniqueSlug(slugify(dto.slug), id);
    }

    const images = dto.images !== undefined ? this.normalizeImages(dto.images) : undefined;

    const product = await this.prisma.$transaction(async (transaction) => {
      await transaction.product.update({ where: { id }, data });

      if (images !== undefined) {
        await transaction.productImage.deleteMany({ where: { productId: id } });
        if (images.length > 0) {
          await transaction.productImage.createMany({
            data: images.map((image) => ({
              productId: id,
              url: image.url,
              order: image.order,
            })),
          });
        }
      }

      return transaction.product.findUniqueOrThrow({
        where: { id },
        include: productInclude,
      });
    });

    if (images !== undefined) {
      const kept = new Set(images.map((image) => image.url));
      const removed = existing.images
        .map((image) => image.url)
        .filter((url) => !kept.has(url));

      await Promise.allSettled(removed.map((url) => this.uploadsService.remove(url)));
    }

    return this.mapProduct(product);
  }

  async remove(id: string) {
    const existing = await this.prisma.product.findUnique({
      where: { id },
      include: { images: true },
    });
    if (!existing) throw new NotFoundException('Producto no encontrado');

    await this.prisma.product.delete({ where: { id } });
    await Promise.allSettled(
      existing.images.map((image) => this.uploadsService.remove(image.url)),
    );
    return { success: true };
  }

  private buildWhere(query: QueryProductsDto): Prisma.ProductWhereInput {
    const where: Prisma.ProductWhereInput = {};

    if (query.search?.trim()) {
      const search = query.search.trim();
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (query.categoryId) where.categoryId = query.categoryId;
    else if (query.category) where.category = { slug: query.category };

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      where.price = {
        gte: query.minPrice,
        lte: query.maxPrice,
      };
    }

    if (query.inStock !== undefined) where.inStock = query.inStock;

    return where;
  }

  private buildOrderBy(
    sort: ProductSort | undefined,
  ): Prisma.ProductOrderByWithRelationInput[] {
    switch (sort) {
      case ProductSort.PRICE_ASC:
        return [{ price: 'asc' }, { createdAt: 'desc' }];
      case ProductSort.PRICE_DESC:
        return [{ price: 'desc' }, { createdAt: 'desc' }];
      case ProductSort.NEWEST:
        return [{ createdAt: 'desc' }];
      case ProductSort.RECOMMENDED:
      default:
        return [{ isRecommended: 'desc' }, { createdAt: 'desc' }];
    }
  }

  private normalizeImages(images: ProductImageDto[]) {
    return [...images]
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((image, index) => ({ url: image.url.trim(), order: index }));
  }

  private async ensureCategory(categoryId: string) {
    const category = await this.prisma.category.findUnique({ where: { id: categoryId } });
    if (!category) throw new BadRequestException('La categoría seleccionada no existe');
    return category;
  }

  private async uniqueSlug(base: string, excludeId?: string): Promise<string> {
    const root = base || 'producto';
    let candidate = root;
    let suffix = 2;

    while (true) {
      const existing = await this.prisma.product.findUnique({ where: { slug: candidate } });
      if (!existing || existing.id === excludeId) return candidate;
      candidate = `${root}-${suffix}`;
      suffix += 1;
    }
  }

  private mapProduct(product: ProductWithRelations) {
    return {
      id: product.id,
      title: product.title,
      slug: product.slug,
      description: product.description,
      price: decimalToNumber(product.price),
      stock: product.stock,
      inStock: product.inStock && product.stock > 0,
      isRecommended: product.isRecommended,
      categoryId: product.categoryId,
      category: product.category,
      images: product.images.map((image) => ({
        id: image.id,
        url: image.url,
        order: image.order,
      })),
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }
}
