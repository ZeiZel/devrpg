import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaService } from '@devrpg/database';
import { CacheService } from '@devrpg/cache';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Health check' })
  async check() {
    const checks = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'auth-service',
      checks: {
        database: false,
        cache: false,
      },
    };

    try {
      checks.checks.database = await this.prisma.healthCheck();
    } catch {
      checks.checks.database = false;
    }

    try {
      checks.checks.cache = await this.cache.healthCheck();
    } catch {
      checks.checks.cache = false;
    }

    const allHealthy = Object.values(checks.checks).every(Boolean);
    checks.status = allHealthy ? 'ok' : 'degraded';

    return checks;
  }

  @Get('live')
  @ApiOperation({ summary: 'Liveness probe' })
  live() {
    return { status: 'ok' };
  }

  @Get('ready')
  @ApiOperation({ summary: 'Readiness probe' })
  async ready() {
    const dbHealthy = await this.prisma.healthCheck();
    if (!dbHealthy) {
      throw new Error('Database not ready');
    }
    return { status: 'ready' };
  }
}
