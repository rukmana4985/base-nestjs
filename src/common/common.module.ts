import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { PaginationHelper } from './helpers/pagination.helper';
import { FileUploadHelper } from './helpers/file-upload.helper';
import { CacheHelper } from './helpers/cache.helper';

@Global()
@Module({
  providers: [
    PaginationHelper,
    FileUploadHelper,
    CacheHelper,
    {
      provide: 'REDIS_CLIENT',
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const redisUrl = config.get<string>('REDIS_URL');

        // Jika tidak ada URL di .env, return object kosong/proxy agar CacheHelper lari ke Memory Fallback
        if (!redisUrl) {
          return { status: 'offline' };
        }

        const redis = new Redis(redisUrl, {
          maxRetriesPerRequest: 0,
          enableOfflineQueue: false,
          connectTimeout: 5000, // Jika 5 detik gak konek, anggap gagal
          retryStrategy: (times) => {
            // Coba reconnect setiap 10 detik
            return 10000;
          },
        });

        // Error listener agar terminal tidak berisik dengan stack trace merah
        redis.on('error', (err) => {
          // Kita biarkan CacheHelper yang handle logic offline-nya lewat status
        });

        return redis;
      },
    },
  ],
  exports: [PaginationHelper, FileUploadHelper, CacheHelper, 'REDIS_CLIENT'],
})
export class CommonModule {}
