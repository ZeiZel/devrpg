import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '@devrpg/database';
import { CacheService } from '@devrpg/cache';
import { CACHE_KEYS, CACHE_TTL, buildCacheKey } from '@devrpg/constants';
import type { UserRoadmap, Prisma } from '@prisma/client';
import type { RoadmapSchema } from '@devrpg/contracts';

/**
 * DTO for creating a user roadmap
 */
export interface CreateUserRoadmapDto {
  title: string;
  description?: string;
  schema: Prisma.InputJsonValue;
  isPublic?: boolean;
}

/**
 * DTO for updating a user roadmap
 */
export interface UpdateUserRoadmapDto {
  title?: string;
  description?: string;
  schema?: Prisma.InputJsonValue;
  isPublic?: boolean;
}

@Injectable()
export class UserRoadmapsService {
  private readonly logger = new Logger(UserRoadmapsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  /**
   * Build cache key for user roadmaps list
   */
  private buildUserRoadmapsCacheKey(userId: string): string {
    return buildCacheKey(CACHE_KEYS.USER_ROADMAPS, userId);
  }

  /**
   * Build cache key for individual user roadmap
   */
  private buildUserRoadmapCacheKey(id: string): string {
    return buildCacheKey(CACHE_KEYS.USER_ROADMAP, id);
  }

  /**
   * Invalidate user roadmaps list cache
   */
  private async invalidateUserRoadmapsCache(userId: string): Promise<void> {
    this.logger.debug(`Invalidating user roadmaps cache for user: ${userId}`);
    await this.cache.del(this.buildUserRoadmapsCacheKey(userId));
  }

  /**
   * Invalidate individual user roadmap cache
   */
  private async invalidateUserRoadmapCache(id: string): Promise<void> {
    this.logger.debug(`Invalidating user roadmap cache for id: ${id}`);
    await this.cache.del(this.buildUserRoadmapCacheKey(id));
  }

  /**
   * Get all roadmaps for a user
   * Results are cached for CACHE_TTL.USER_ROADMAPS seconds
   */
  async getUserRoadmaps(userId: string): Promise<UserRoadmap[]> {
    const cacheKey = this.buildUserRoadmapsCacheKey(userId);

    // Try to get from cache first
    const cached = await this.cache.get<UserRoadmap[]>(cacheKey);
    if (cached) {
      this.logger.debug(`Cache hit for user roadmaps (userId: ${userId})`);
      return cached;
    }

    this.logger.debug(`Cache miss for user roadmaps (userId: ${userId})`);

    // Fetch from database
    const roadmaps = await this.prisma.userRoadmap.findMany({
      where: { userId },
      include: {
        baseRoadmap: {
          select: {
            id: true,
            type: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Cache the results
    await this.cache.set(cacheKey, roadmaps, CACHE_TTL.USER_ROADMAPS);

    return roadmaps;
  }

  /**
   * Get a single user roadmap by ID
   * Verifies ownership before returning
   */
  async getOne(id: string, userId: string): Promise<UserRoadmap> {
    const cacheKey = this.buildUserRoadmapCacheKey(id);

    // Try to get from cache first
    const cached = await this.cache.get<UserRoadmap>(cacheKey);
    if (cached) {
      // Verify ownership even for cached items
      if (cached.userId !== userId) {
        throw new ForbiddenException('You do not have access to this roadmap');
      }
      this.logger.debug(`Cache hit for user roadmap: ${id}`);
      return cached;
    }

    this.logger.debug(`Cache miss for user roadmap: ${id}`);

    // Fetch from database
    const roadmap = await this.prisma.userRoadmap.findUnique({
      where: { id },
      include: {
        baseRoadmap: {
          select: {
            id: true,
            type: true,
            version: true,
          },
        },
      },
    });

    if (!roadmap) {
      throw new NotFoundException(`User roadmap with ID ${id} not found`);
    }

    // Verify ownership
    if (roadmap.userId !== userId) {
      throw new ForbiddenException('You do not have access to this roadmap');
    }

    // Cache the result
    await this.cache.set(cacheKey, roadmap, CACHE_TTL.USER_ROADMAP);

    return roadmap;
  }

  /**
   * Create a new custom roadmap for a user
   */
  async create(
    userId: string,
    data: CreateUserRoadmapDto,
  ): Promise<UserRoadmap> {
    const roadmap = await this.prisma.userRoadmap.create({
      data: {
        userId,
        title: data.title,
        description: data.description,
        schema: data.schema,
        isPublic: data.isPublic ?? false,
      },
      include: {
        baseRoadmap: {
          select: {
            id: true,
            type: true,
          },
        },
      },
    });

    // Invalidate list cache since a new roadmap was added
    await this.invalidateUserRoadmapsCache(userId);

    this.logger.log(`Created user roadmap ${roadmap.id} for user ${userId}`);

    return roadmap;
  }

  /**
   * Fork an official roadmap as a custom user roadmap
   */
  async fork(userId: string, officialRoadmapId: string): Promise<UserRoadmap> {
    // Fetch the official roadmap
    const officialRoadmap = await this.prisma.roadmap.findUnique({
      where: { id: officialRoadmapId },
    });

    if (!officialRoadmap) {
      throw new NotFoundException(
        `Official roadmap with ID ${officialRoadmapId} not found`,
      );
    }

    // Extract schema for title
    const schema = officialRoadmap.schema as unknown as RoadmapSchema;
    const title = schema?.locale?.en?.title
      ? `${schema.locale.en.title} (Fork)`
      : `Forked Roadmap`;

    // Create a new user roadmap based on the official one
    const roadmap = await this.prisma.userRoadmap.create({
      data: {
        userId,
        baseRoadmapId: officialRoadmapId,
        title,
        description: `Forked from official ${officialRoadmap.type} roadmap v${officialRoadmap.version}`,
        schema: officialRoadmap.schema,
        isPublic: false,
      },
      include: {
        baseRoadmap: {
          select: {
            id: true,
            type: true,
            version: true,
          },
        },
      },
    });

    // Invalidate list cache
    await this.invalidateUserRoadmapsCache(userId);

    this.logger.log(
      `User ${userId} forked official roadmap ${officialRoadmapId} as ${roadmap.id}`,
    );

    return roadmap;
  }

  /**
   * Update a custom roadmap
   * Verifies ownership before updating
   */
  async update(
    id: string,
    userId: string,
    data: UpdateUserRoadmapDto,
  ): Promise<UserRoadmap> {
    // Verify ownership first
    const existing = await this.prisma.userRoadmap.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`User roadmap with ID ${id} not found`);
    }

    if (existing.userId !== userId) {
      throw new ForbiddenException('You do not have access to this roadmap');
    }

    // Update the roadmap
    const updatedRoadmap = await this.prisma.userRoadmap.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        schema: data.schema,
        isPublic: data.isPublic,
      },
      include: {
        baseRoadmap: {
          select: {
            id: true,
            type: true,
            version: true,
          },
        },
      },
    });

    // Invalidate caches
    await Promise.all([
      this.invalidateUserRoadmapCache(id),
      this.invalidateUserRoadmapsCache(userId),
    ]);

    this.logger.log(`Updated user roadmap ${id} for user ${userId}`);

    return updatedRoadmap;
  }

  /**
   * Delete a custom roadmap
   * Verifies ownership before deleting
   */
  async delete(id: string, userId: string): Promise<void> {
    // Verify ownership first
    const existing = await this.prisma.userRoadmap.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`User roadmap with ID ${id} not found`);
    }

    if (existing.userId !== userId) {
      throw new ForbiddenException('You do not have access to this roadmap');
    }

    // Delete the roadmap
    await this.prisma.userRoadmap.delete({
      where: { id },
    });

    // Invalidate caches
    await Promise.all([
      this.invalidateUserRoadmapCache(id),
      this.invalidateUserRoadmapsCache(userId),
    ]);

    this.logger.log(`Deleted user roadmap ${id} for user ${userId}`);
  }
}
