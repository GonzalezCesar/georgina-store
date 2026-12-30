import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { slugify } from '../common/utils/value.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const categories = await this.prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });

    return categories.map((category) => this.mapCategory(category));
  }

  async findOne(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });

    if (!category) throw new NotFoundException('Categoría no encontrada');
    return this.mapCategory(category);
  }

  async create(dto: CreateCategoryDto) {
    const slug = await this.uniqueSlug(dto.slug ? slugify(dto.slug) : slugify(dto.name));

    const category = await this.prisma.category.create({
      data: {
        name: dto.name.trim(),
        slug,
        description: dto.description?.trim() || null,
      },
      include: { _count: { select: { products: true } } },
    });

    return this.mapCategory(category);
  }

  async update(id: string, dto: UpdateCategoryDto) {
    await this.findOne(id);

    const data: { name?: string; slug?: string; description?: string | null } = {};

    if (dto.name !== undefined) data.name = dto.name.trim();
    if (dto.description !== undefined) data.description = dto.description?.trim() || null;
    if (dto.slug !== undefined) data.slug = await this.uniqueSlug(slugify(dto.slug), id);

    const category = await this.prisma.category.update({
      where: { id },
      data,
      include: { _count: { select: { products: true } } },
    });

    return this.mapCategory(category);
  }

  async remove(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } },
    });

    if (!category) throw new NotFoundException('Categoría no encontrada');

    if (category._count.products > 0) {
      throw new ConflictException(
        'No puedes eliminar una categoría que todavía tiene productos',
      );
    }

    await this.prisma.category.delete({ where: { id } });
    return { success: true };
  }

  private async uniqueSlug(base: string, excludeId?: string): Promise<string> {
    const root = base || 'categoria';
    let candidate = root;
    let suffix = 2;

    while (true) {
      const existing = await this.prisma.category.findUnique({ where: { slug: candidate } });
      if (!existing || existing.id === excludeId) return candidate;
      candidate = `${root}-${suffix}`;
      suffix += 1;
    }
  }

  private mapCategory(category: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
    _count: { products: number };
  }) {
    return {
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      productCount: category._count.products,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    };
  }
}
