import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  ClassSerializerInterceptor,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductResource } from './resources/product.resource';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';

@ApiTags('Products')
@Controller('products')
/** * ClassSerializerInterceptor memastikan decorator @Expose()
 * pada ProductResource diproses sebelum data dikirim.
 */
@UseInterceptors(ClassSerializerInterceptor)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiOperation({ summary: 'Tambah produk baru' })
  async create(@Body() createProductDto: CreateProductDto) {
    const product = await this.productsService.create(createProductDto);

    // Kita hanya perlu return object ini.
    // Interceptor akan membungkusnya jadi { statusCode: 201, message: '...', data: ... }
    return {
      message: 'Product created successfully',
      data: new ProductResource(product),
    };
  }

  @Get()
  @ApiOperation({ summary: 'Daftar semua produk' })
  async findAll(@Query() query: PaginationQueryDto) {
    const products = await this.productsService.findAll(query);
    return products.data.map((product) => new ProductResource(product));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail produk berdasarkan ID' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const product = await this.productsService.findOne(id);
    return new ProductResource(product);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update data produk' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    const product = await this.productsService.update(id, updateProductDto);
    return {
      message: 'Product updated successfully',
      data: new ProductResource(product),
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Hapus produk' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    const product = await this.productsService.remove(id);
    return {
      message: 'Product deleted successfully',
      data: new ProductResource(product),
    };
  }
}
