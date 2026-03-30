import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PrismaService } from '../prisma/prisma.service';
import { Category, Prisma } from '@prisma/client';
import { PaginationHelper } from '../common/helpers/pagination.helper';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import slugify from 'slugify';

@Injectable()
export class CategoriesService {
  constructor(
    private prisma: PrismaService,
    private paginationHelper: PaginationHelper,
  ) {}

  async create(createCategoryDto: CreateCategoryDto) {
    try {
      const slug = slugify(createCategoryDto.name, { lower: true });
      return await this.prisma.category.create({
        data: { ...createCategoryDto, slug },
      });
    } catch (error) {
      throw new InternalServerErrorException('Failed to create category');
    }
  }

  async findAll(query: PaginationQueryDto) {
    const { search, page = 1, limit = 10 } = query;

    const args: Prisma.CategoryFindManyArgs = {
      where: search ? { name: { contains: search } } : {},
      orderBy: { createdAt: 'desc' },
    };

    return await this.paginationHelper.paginate<Category>(
      this.prisma.category,
      args,
      { page, limit },
    );
  }

  async findOne(id: number) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category)
      throw new NotFoundException(`Category with ID ${id} not found`);
    return category;
  }

  async update(id: number, updateCategoryDto: UpdateCategoryDto) {
    await this.findOne(id);

    try {
      const data: Prisma.CategoryUpdateInput = { ...updateCategoryDto };
      if (updateCategoryDto.name) {
        data.slug = slugify(updateCategoryDto.name, { lower: true });
      }

      return await this.prisma.category.update({
        where: { id },
        data,
      });
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to update category with ID ${id}`,
      );
    }
  }

  async remove(id: number) {
    await this.findOne(id);
    try {
      return await this.prisma.category.delete({ where: { id } });
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to delete category with ID ${id}`,
      );
    }
  }
}
