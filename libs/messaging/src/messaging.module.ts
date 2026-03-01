import { Global, Module, DynamicModule } from '@nestjs/common';
import { MessagingService } from './messaging.service';

export interface MessagingModuleOptions {
  url: string;
  serviceName: string;
  serviceVersion?: string;
}

@Global()
@Module({})
export class MessagingModule {
  static forRoot(options: MessagingModuleOptions): DynamicModule {
    return {
      module: MessagingModule,
      providers: [
        {
          provide: 'MESSAGING_OPTIONS',
          useValue: options,
        },
        MessagingService,
      ],
      exports: [MessagingService],
    };
  }

  static forRootAsync(options: {
    useFactory: (...args: unknown[]) => Promise<MessagingModuleOptions> | MessagingModuleOptions;
    inject?: unknown[];
  }): DynamicModule {
    return {
      module: MessagingModule,
      providers: [
        {
          provide: 'MESSAGING_OPTIONS',
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
        MessagingService,
      ],
      exports: [MessagingService],
    };
  }
}
