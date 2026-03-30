import { Expose, Transform } from 'class-transformer';

export class UserResource {
  @Expose() id: number;
  @Expose() email: string;
  @Expose() name: string;

  @Expose({ name: 'created_at' })
  @Transform(({ value }) => value?.toISOString())
  createdAt: Date;

  @Expose({ name: 'updated_at' })
  @Transform(({ value }) => value?.toISOString())
  updatedAt: Date;

  // Password tidak kita beri @Expose(),
  // jadi otomatis akan hilang saat melewati ClassSerializerInterceptor

  constructor(partial: Partial<UserResource>) {
    Object.assign(this, partial);
  }
}
