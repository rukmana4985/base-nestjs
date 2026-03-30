import { Injectable, Inject, Logger } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class CacheHelper {
  private readonly logger = new Logger(CacheHelper.name);
  private memoryFallback = new Map<string, { data: string; expiry: number }>();

  constructor(@Inject('REDIS_CLIENT') private readonly redis: Redis) {}

  // Fungsi pembantu untuk cek kesehatan Redis
  private isRedisReady(): boolean {
    return this.redis.status === 'ready';
  }

  async getOrSet<T>(
    key: string,
    callback: () => Promise<T>,
    ttlInSeconds: number = 600,
  ): Promise<T> {
    const isReady = this.isRedisReady();

    try {
      if (isReady) {
        const cachedData = await this.redis.get(key);
        if (cachedData) {
          this.logger.log(`HIT (Redis): ${key}`);
          return JSON.parse(cachedData);
        }
      } else {
        // Jika Redis tidak ready, langsung cek memory
        const fallback = this.memoryFallback.get(key);
        if (fallback && fallback.expiry > Date.now()) {
          this.logger.log(`HIT (Memory Fallback): ${key}`);
          return JSON.parse(fallback.data);
        }
      }
    } catch (error) {
      this.logger.warn(`⚠️ Cache bypass to callback: ${error.message}`);
    }

    // Ambil data dari Database
    const data = await callback();

    if (data !== undefined && data !== null) {
      const stringData = JSON.stringify(data);

      if (isReady) {
        try {
          this.logger.log(`MISS: ${key}`);
          await this.redis.set(key, stringData, 'EX', ttlInSeconds);
        } catch (error) {
          this.saveToMemory(key, stringData, ttlInSeconds);
        }
      } else {
        this.saveToMemory(key, stringData, ttlInSeconds);
      }
    }

    return data;
  }

  private saveToMemory(key: string, data: string, ttl: number) {
    this.logger.log(`💾 Saving to Memory Fallback: ${key}`);
    this.memoryFallback.set(key, {
      data: data,
      expiry: Date.now() + ttl * 1000,
    });
  }

  async delete(key: string) {
    if (this.isRedisReady()) {
      await this.redis.del(key).catch(() => {});
    }
    this.memoryFallback.delete(key);
  }

  async deleteByPrefix(prefix: string) {
    if (this.isRedisReady()) {
      try {
        const keys = await this.redis.keys(`${prefix}*`);
        if (keys.length > 0) await this.redis.del(...keys);
      } catch {}
    }

    // Selalu hapus di memory juga
    for (const key of this.memoryFallback.keys()) {
      if (key.startsWith(prefix)) this.memoryFallback.delete(key);
    }
  }

  async flushAll() {
    if (this.isRedisReady()) {
      await this.redis.flushall().catch(() => {});
    }
    this.memoryFallback.clear();
    this.logger.log('🧹 All cache cleared');
  }
}
