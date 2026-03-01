import { Injectable, Inject, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import Redis from 'ioredis';
import type { CacheModuleOptions } from './cache.module';

@Injectable()
export class CacheService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(CacheService.name);
  private client: Redis;
  private readonly keyPrefix: string;

  constructor(
    @Inject('CACHE_OPTIONS') private readonly options: CacheModuleOptions,
  ) {
    this.keyPrefix = options.keyPrefix || 'devrpg:';
  }

  async onModuleInit() {
    this.logger.log('Connecting to ValKey...');
    this.client = new Redis(this.options.url, {
      retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
      maxRetriesPerRequest: 3,
    });

    this.client.on('connect', () => {
      this.logger.log('ValKey connected');
    });

    this.client.on('error', (err) => {
      this.logger.error('ValKey error:', err);
    });
  }

  async onModuleDestroy() {
    this.logger.log('Disconnecting from ValKey...');
    await this.client.quit();
    this.logger.log('ValKey disconnected');
  }

  private prefixKey(key: string): string {
    return `${this.keyPrefix}${key}`;
  }

  /**
   * Get value from cache
   */
  async get<T>(key: string): Promise<T | null> {
    const value = await this.client.get(this.prefixKey(key));
    if (!value) return null;
    try {
      return JSON.parse(value) as T;
    } catch {
      return value as unknown as T;
    }
  }

  /**
   * Set value in cache
   */
  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    const serialized = typeof value === 'string' ? value : JSON.stringify(value);
    if (ttlSeconds) {
      await this.client.setex(this.prefixKey(key), ttlSeconds, serialized);
    } else {
      await this.client.set(this.prefixKey(key), serialized);
    }
  }

  /**
   * Delete key from cache
   */
  async del(key: string): Promise<void> {
    await this.client.del(this.prefixKey(key));
  }

  /**
   * Delete keys matching pattern
   */
  async delPattern(pattern: string): Promise<void> {
    const keys = await this.client.keys(this.prefixKey(pattern));
    if (keys.length > 0) {
      await this.client.del(...keys);
    }
  }

  /**
   * Check if key exists
   */
  async exists(key: string): Promise<boolean> {
    const result = await this.client.exists(this.prefixKey(key));
    return result === 1;
  }

  /**
   * Set TTL on existing key
   */
  async expire(key: string, ttlSeconds: number): Promise<void> {
    await this.client.expire(this.prefixKey(key), ttlSeconds);
  }

  /**
   * Get remaining TTL
   */
  async ttl(key: string): Promise<number> {
    return this.client.ttl(this.prefixKey(key));
  }

  /**
   * Increment numeric value
   */
  async incr(key: string): Promise<number> {
    return this.client.incr(this.prefixKey(key));
  }

  /**
   * Increment by amount
   */
  async incrBy(key: string, amount: number): Promise<number> {
    return this.client.incrby(this.prefixKey(key), amount);
  }

  /**
   * Add to set
   */
  async sAdd(key: string, ...members: string[]): Promise<number> {
    return this.client.sadd(this.prefixKey(key), ...members);
  }

  /**
   * Remove from set
   */
  async sRem(key: string, ...members: string[]): Promise<number> {
    return this.client.srem(this.prefixKey(key), ...members);
  }

  /**
   * Get all set members
   */
  async sMembers(key: string): Promise<string[]> {
    return this.client.smembers(this.prefixKey(key));
  }

  /**
   * Check if member exists in set
   */
  async sIsMember(key: string, member: string): Promise<boolean> {
    const result = await this.client.sismember(this.prefixKey(key), member);
    return result === 1;
  }

  /**
   * Add to sorted set
   */
  async zAdd(key: string, score: number, member: string): Promise<number> {
    return this.client.zadd(this.prefixKey(key), score, member);
  }

  /**
   * Get sorted set range with scores
   */
  async zRangeWithScores(
    key: string,
    start: number,
    stop: number,
    reverse = false,
  ): Promise<Array<{ value: string; score: number }>> {
    const result = reverse
      ? await this.client.zrevrange(this.prefixKey(key), start, stop, 'WITHSCORES')
      : await this.client.zrange(this.prefixKey(key), start, stop, 'WITHSCORES');

    const items: Array<{ value: string; score: number }> = [];
    for (let i = 0; i < result.length; i += 2) {
      items.push({
        value: result[i],
        score: parseFloat(result[i + 1]),
      });
    }
    return items;
  }

  /**
   * Get rank in sorted set
   */
  async zRank(key: string, member: string, reverse = false): Promise<number | null> {
    const rank = reverse
      ? await this.client.zrevrank(this.prefixKey(key), member)
      : await this.client.zrank(this.prefixKey(key), member);
    return rank;
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<boolean> {
    try {
      await this.client.ping();
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get raw Redis client for advanced operations
   */
  getClient(): Redis {
    return this.client;
  }
}
