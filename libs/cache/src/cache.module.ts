import { Global, Module, DynamicModule } from '@nestjs/common';
import { CacheService } from './cache.service';

export interface CacheModuleOptions {
  url: string;
  keyPrefix?: string;
}

@Global()
@Module({})
export class CacheModule {
  static forRoot(options: CacheModuleOptions): DynamicModule {
    return {
      module: CacheModule,
      providers: [
        {
          provide: 'CACHE_OPTIONS',
          useValue: options,
        },
        CacheService,
      ],
      exports: [CacheService],
    };
  }

  static forRootAsync(options: {
    useFactory: (...args: unknown[]) => Promise<CacheModuleOptions> | CacheModuleOptions;
    inject?: unknown[];
  }): DynamicModule {
    return {
      module: CacheModule,
      providers: [
        {
          provide: 'CACHE_OPTIONS',
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
        CacheService,
      ],
      exports: [CacheService],
    };
  }
}
