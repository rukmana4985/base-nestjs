import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, MinLength, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductDto {
  @ApiProperty({ example: 'Macbook Pro M3', description: 'Product name' })
  @IsString()
  @MinLength(3)
  name: string;

  @ApiProperty({ example: 25000000, description: 'Product price' })
  @IsNumber()
  @Type(() => Number)
  price: number;

  @ApiProperty({ example: 1, description: 'ID of the category(optional)' })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  categoryId?: number;

  @ApiProperty({
    example: 'image.webp',
    description: 'Product image(optional)',
  })
  @IsString()
  @IsOptional()
  image: string;
}
