import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR, APP_GUARD } from '@nestjs/core';
import { PrismaModule } from '@devrpg/database';
import { CacheModule } from '@devrpg/cache';
import { MessagingModule } from '@devrpg/messaging';
import { SearchModule } from '@devrpg/search';
import {
  AllExceptionsFilter,
  LoggingInterceptor,
  TransformInterceptor,
} from '@devrpg/common';
import { RoadmapsModule } from './modules/roadmaps/roadmaps.module';
import { UserRoadmapsModule } from './modules/user-roadmaps/user-roadmaps.module';
import { ProgressModule } from './modules/progress/progress.module';
import { TestsModule } from './modules/tests/tests.module';
import { PostsModule } from './modules/posts/posts.module';
import { HealthModule } from './health/health.module';
import configuration from './config/configuration';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),

    // Database
    PrismaModule,

    // Cache (ValKey)
    CacheModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        url: configService.get<string>('cache.url') || 'redis://localhost:6379',
        keyPrefix: 'devrpg:api:',
      }),
      inject: [ConfigService],
    }),

    // Messaging (RabbitMQ)
    MessagingModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        url:
          configService.get<string>('messaging.url') ||
          'amqp://localhost:5672',
        serviceName: 'api-service',
        serviceVersion: '1.0.0',
      }),
      inject: [ConfigService],
    }),

    // Search (Elasticsearch)
    SearchModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        url:
          configService.get<string>('search.url') ||
          'http://localhost:9200',
        indexPrefix: 'devrpg',
      }),
      inject: [ConfigService],
    }),

    // Feature modules
    RoadmapsModule,
    UserRoadmapsModule,
    ProgressModule,
    TestsModule,
    PostsModule,
    HealthModule,
  ],
  providers: [
    // Global exception filter
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
    // Global logging interceptor
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    // Global response transform interceptor
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
})
export class AppModule {}
