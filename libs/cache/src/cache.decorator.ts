import { SetMetadata } from '@nestjs/common';

/**
 * Metadata key for caching configuration
 */
export const CACHE_KEY = 'cache:config';

export interface CacheOptions {
  key: string | ((...args: unknown[]) => string);
  ttl?: number;
  invalidateOn?: string[];
}

/**
 * Decorator to cache method results
 * Requires CacheInterceptor to be applied
 */
export const Cached = (options: CacheOptions) => SetMetadata(CACHE_KEY, options);

/**
 * Decorator to invalidate cache entries
 * Requires CacheInterceptor to be applied
 */
export const InvalidateCache = (keys: string[]) =>
  SetMetadata('cache:invalidate', keys);
