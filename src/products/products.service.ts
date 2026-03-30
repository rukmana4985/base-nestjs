import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, Product } from '@prisma/client';
import { PaginationHelper } from '../common/helpers/pagination.helper';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { FileUploadHelper } from '../common/helpers/file-upload.helper';
import { CacheHelper } from '../common/helpers/cache.helper';

@Injectable()
export class ProductsService {
  constructor(
    private prisma: PrismaService,
    private paginationHelper: PaginationHelper,
    private fileUploadHelper: FileUploadHelper,
    private cacheHelper: CacheHelper,
  ) {}

  async create(createProductDto: CreateProductDto, file?: Express.Multer.File) {
    if (file) {
      createProductDto.image = await this.fileUploadHelper.fileUpload(
        file,
        'products',
        'promo',
      );
    }

    try {
      const product = await this.prisma.product.create({
        data: createProductDto,
      });

      // Invalidate cache list karena ada data baru
      await this.cacheHelper.deleteByPrefix('products:all');

      return product;
    } catch (error) {
      if (createProductDto.image)
        await this.fileUploadHelper.fileDelete(createProductDto.image);
      throw new InternalServerErrorException('Failed to create product');
    }
  }

  async findAll(query: PaginationQueryDto) {
    const { search, page = 1, limit = 10 } = query;
    const cacheKey = `products:all:p${page}:l${limit}:s${search || ''}`;

    // TTL 600 detik = 10 menit
    return await this.cacheHelper.getOrSet(
      cacheKey,
      async () => {
        const args: Prisma.ProductFindManyArgs = {
          where: search ? { name: { contains: search } } : {},
          include: { category: true },
          orderBy: { createdAt: 'desc' },
        };
        return await this.paginationHelper.paginate<Product>(
          this.prisma.product,
          args,
          { page, limit },
        );
      },
      600,
    );
  }

  async findOne(id: number) {
    const cacheKey = `products:detail:${id}`;

    return await this.cacheHelper.getOrSet(
      cacheKey,
      async () => {
        const product = await this.prisma.product.findUnique({
          where: { id },
          include: { category: true },
        });
        if (!product)
          throw new NotFoundException(`Product with ID ${id} not found`);
        return product;
      },
      1800, // Detail produk simpan 30 menit (1800 detik)
    );
  }

  async update(
    id: number,
    updateProductDto: UpdateProductDto,
    file?: Express.Multer.File,
  ) {
    const product = await this.findOne(id);
    let imagePath = product.image;

    try {
      if (file) {
        const newImagePath = await this.fileUploadHelper.fileUpload(
          file,
          'products',
          'promo',
        );
        if (product.image)
          await this.fileUploadHelper.fileDelete(product.image);
        imagePath = newImagePath;
      }

      const updatedProduct = await this.prisma.product.update({
        where: { id },
        data: { ...updateProductDto, image: imagePath },
      });

      // Invalidate cache list dan cache detail produk ini
      await this.cacheHelper.deleteByPrefix('products:all');
      await this.cacheHelper.delete(`products:detail:${id}`);

      return updatedProduct;
    } catch (error) {
      if (file && imagePath && imagePath !== product.image)
        await this.fileUploadHelper.fileDelete(imagePath);
      throw new InternalServerErrorException(
        `Failed to update product with ID ${id}`,
      );
    }
  }

  async remove(id: number) {
    await this.findOne(id);
    try {
      const deletedProduct = await this.prisma.product.delete({
        where: { id },
      });

      if (deletedProduct.image)
        await this.fileUploadHelper.fileDelete(deletedProduct.image);

      // Invalidate semua cache terkait
      await this.cacheHelper.deleteByPrefix('products:all');
      await this.cacheHelper.delete(`products:detail:${id}`);

      return deletedProduct;
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to delete product with ID ${id}`,
      );
    }
  }
}
