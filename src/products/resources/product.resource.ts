import { Expose, Transform } from 'class-transformer';
import { CategoryResource } from 'src/categories/resources/category.resource';
import { getFullImageUrl } from 'src/common/utils/url.util';

export class ProductResource {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  price: number;

  @Expose()
  @Transform(({ value }) => getFullImageUrl(value)) // Sangat bersih, satu baris saja
  image: string;

  @Expose()
  @Transform(({ obj }) =>
    obj.category ? new CategoryResource(obj.category) : null,
  )
  category: any;

  @Expose({ name: 'formatted_price' })
  // Gunakan Transform untuk formatted_price agar datanya ikut tersimpan di Redis dalam bentuk string matang
  @Transform(({ obj }) => {
    return `Rp ${Number(obj.price).toLocaleString('id-ID')}`;
  })
  formatted_price: string;

  @Expose({ name: 'created_at' })
  @Transform(({ value }) => {
    if (!value) return null;
    const date = new Date(value); // Lebih aman: ubah string/date menjadi objek Date dulu
    return isNaN(date.getTime()) ? value : date.toISOString().split('T')[0];
  })
  createdAt: Date;

  @Expose({ name: 'updated_at' })
  @Transform(({ value }) => {
    if (!value) return null;
    const date = new Date(value);
    return isNaN(date.getTime()) ? value : date.toISOString().split('T')[0];
  })
  updatedAt: Date;

  constructor(partial: Partial<any>) {
    Object.assign(this, partial);
  }
}
