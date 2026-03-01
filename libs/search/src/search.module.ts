import { Global, Module, DynamicModule } from '@nestjs/common';
import { SearchService } from './search.service';

export interface SearchModuleOptions {
  url: string;
  indexPrefix?: string;
}

@Global()
@Module({})
export class SearchModule {
  static forRoot(options: SearchModuleOptions): DynamicModule {
    return {
      module: SearchModule,
      providers: [
        {
          provide: 'SEARCH_OPTIONS',
          useValue: options,
        },
        SearchService,
      ],
      exports: [SearchService],
    };
  }

  static forRootAsync(options: {
    useFactory: (...args: unknown[]) => Promise<SearchModuleOptions> | SearchModuleOptions;
    inject?: unknown[];
  }): DynamicModule {
    return {
      module: SearchModule,
      providers: [
        {
          provide: 'SEARCH_OPTIONS',
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
        SearchService,
      ],
      exports: [SearchService],
    };
  }
}
