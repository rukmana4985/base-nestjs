import { Module } from '@nestjs/common';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { MulterModule } from '@nestjs/platform-express';

// Import Modules
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProductsModule } from './products/products.module';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { CommonModule } from './common/common.module';
import { CategoriesModule } from './categories/categories.module';

@Module({
  imports: [
    // 1. Config paling atas
    ConfigModule.forRoot({ isGlobal: true }),

    // 2. Infrastruktur
    MulterModule.register({
      limits: { fileSize: 50 * 1024 * 1024 },
    }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 20 }]),

    // 3. Global & Feature Modules
    CommonModule, // Ini yang sekarang pegang kendali Redis 'REDIS_CLIENT' secara Global
    PrismaModule,
    ProductsModule,
    UsersModule,
    AuthModule,
    CategoriesModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    // LOGIKA REDIS DI SINI SUDAH DIHAPUS (Pindah ke CommonModule)
  ],
})
export class AppModule {}
