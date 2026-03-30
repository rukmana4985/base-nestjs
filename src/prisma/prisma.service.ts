import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  // Prisma 6 otomatis membaca DATABASE_URL dari .env
  async onModuleInit() {
    await this.$connect();
    console.log('🚀 Database connected successfully using Prisma 6');
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
