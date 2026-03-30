import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpStatus,
  UseInterceptors,
  ClassSerializerInterceptor,
  UploadedFile,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductResource } from './resources/product.resource';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/auth/guards/permissions.guard';
import { CheckPermission } from 'src/auth/decorators/permissions.decorator';

@ApiTags('Products')
@Controller('products')
@UseInterceptors(ClassSerializerInterceptor)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiBearerAuth()
  @CheckPermission('product.create')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @UseInterceptors(
    FileInterceptor('image', {
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|webp)$/)) {
          return cb(
            new BadRequestException(
              'Only image files (jpg, png, webp) are allowed!',
            ),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  @ApiOperation({ summary: 'Create a new product' })
  async create(
    @Body() createProductDto: CreateProductDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const product = await this.productsService.create(createProductDto, file);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Product created successfully',
      data: new ProductResource(product),
    };
  }

  @Get()
  @ApiOperation({ summary: 'Get all products' })
  async findAll(@Query() query: PaginationQueryDto) {
    const result = await this.productsService.findAll(query);
    return {
      statusCode: HttpStatus.OK,
      message: 'Products retrieved successfully',
      data: result.data.map((product) => new ProductResource(product)),
      meta: result.meta,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get product by ID' })
  async findOne(@Param('id') id: string) {
    const product = await this.productsService.findOne(+id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Product retrieved successfully',
      data: new ProductResource(product),
    };
  }

  @Patch(':id')
  @ApiBearerAuth()
  @CheckPermission('product.update')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @UseInterceptors(
    FileInterceptor('image', {
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|webp)$/)) {
          return cb(
            new BadRequestException(
              'Only image files (jpg, png, webp) are allowed!',
            ),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  @ApiOperation({ summary: 'Update product by ID' })
  async update(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const product = await this.productsService.update(
      +id,
      updateProductDto,
      file,
    );
    return {
      statusCode: HttpStatus.OK,
      message: 'Product updated successfully',
      data: new ProductResource(product),
    };
  }

  @Delete(':id')
  @ApiBearerAuth()
  @CheckPermission()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiOperation({ summary: 'Delete product by ID' })
  async remove(@Param('id') id: string) {
    await this.productsService.remove(+id);
    return {
      statusCode: HttpStatus.OK,
      message: 'Product deleted successfully',
    };
  }
}
