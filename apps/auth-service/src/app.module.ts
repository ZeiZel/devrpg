import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR, APP_GUARD } from '@nestjs/core';
import { PrismaModule } from '@devrpg/database';
import { CacheModule } from '@devrpg/cache';
import { MessagingModule } from '@devrpg/messaging';
import {
  AllExceptionsFilter,
  LoggingInterceptor,
  TransformInterceptor,
} from '@devrpg/common';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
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
        keyPrefix: 'devrpg:auth:',
      }),
      inject: [ConfigService],
    }),

    // Messaging (RabbitMQ)
    MessagingModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        url:
          configService.get<string>('messaging.url') ||
          'amqp://localhost:5672',
        serviceName: 'auth-service',
        serviceVersion: '1.0.0',
      }),
      inject: [ConfigService],
    }),

    // Feature modules
    AuthModule,
    UsersModule,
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
