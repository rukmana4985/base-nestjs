import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { AuthModule } from 'src/auth/auth.module';
import { PrismaModule } from 'src/prisma/prisma.module'; // Gunakan Module daripada Service langsung jika tersedia
import { CommonModule } from 'src/common/common.module';
import { UsersModule } from 'src/users/users.module';

@Module({
  imports: [
    AuthModule,
    PrismaModule, // Memastikan PrismaService tersedia
    UsersModule, // Agar PermissionsGuard bisa pakai UsersService
    CommonModule, // Memastikan CacheHelper, PaginationHelper, dll tersedia
  ],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}
