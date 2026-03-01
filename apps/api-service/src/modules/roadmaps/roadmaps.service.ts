import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '@devrpg/database';
import { CacheService } from '@devrpg/cache';
import { MessagingService } from '@devrpg/messaging';
import type {
  RoadmapEventPayload,
  RoadmapVersionCreatedPayload,
} from '@devrpg/messaging';
import {
  CACHE_KEYS,
  CACHE_TTL,
  EVENTS,
  buildCacheKey,
} from '@devrpg/constants';
import type { Prisma, Roadmap } from '@prisma/client';
import {
  CreateRoadmapRequestSchema,
  RoadmapSchemaDefinition,
  validateRoadmapSchema,
  type RoadmapSchema,
  type BranchConfig,
  type RoadmapNodeSchema,
} from '@devrpg/contracts';

/**
 * DTO for creating a roadmap with validation
 */
export interface CreateRoadmapDto {
  schema: unknown;
  isPublished?: boolean;
}

/**
 * DTO for updating a roadmap with versioning support
 */
export interface UpdateRoadmapDto {
  schema?: unknown;
  isPublished?: boolean;
  isDeprecated?: boolean;
  changelog?: string;
}

/**
 * Response type for version history
 */
export interface RoadmapVersionInfo {
  id: string;
  version: number;
  changelog: string | null;
  createdAt: Date;
}

@Injectable()
export class RoadmapsService {
  private readonly logger = new Logger(RoadmapsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
    private readonly messaging: MessagingService,
  ) {}

  /**
   * Publish a roadmap event asynchronously (fire-and-forget)
   * Does not block the main operation
   */
  private publishEvent<T extends RoadmapEventPayload>(
    eventType: string,
    payload: T,
    userId?: string,
  ): void {
    // Fire-and-forget: don't await the promise to avoid blocking
    this.messaging.publish(eventType, payload, { userId }).catch((error) => {
      this.logger.error(
        `Failed to publish ${eventType} event for roadmap ${payload.roadmapId}`,
        error,
      );
    });
  }

  /**
   * Build cache key for roadmap list
   */
  private buildListCacheKey(locale?: string): string {
    return buildCacheKey(CACHE_KEYS.ROADMAP_LIST, 'list', locale || 'default');
  }

  /**
   * Build cache key for individual roadmap
   */
  private buildItemCacheKey(id: string): string {
    return buildCacheKey(CACHE_KEYS.ROADMAP, id);
  }

  /**
   * Build cache key for user progress
   */
  private buildProgressCacheKey(userId: string, roadmapId: string): string {
    return buildCacheKey(CACHE_KEYS.USER_PROGRESS, userId, roadmapId);
  }

  /**
   * Invalidate all roadmap list caches
   */
  private async invalidateListCache(): Promise<void> {
    this.logger.debug('Invalidating roadmap list cache');
    await this.cache.delPattern(`${CACHE_KEYS.ROADMAP_LIST}*`);
  }

  /**
   * Invalidate a specific roadmap cache
   */
  private async invalidateItemCache(id: string): Promise<void> {
    this.logger.debug(`Invalidating roadmap cache for id: ${id}`);
    await this.cache.del(this.buildItemCacheKey(id));
  }

  /**
   * Invalidate user progress cache for a specific roadmap
   */
  async invalidateProgressCache(
    userId: string,
    roadmapId: string,
  ): Promise<void> {
    this.logger.debug(
      `Invalidating progress cache for user: ${userId}, roadmap: ${roadmapId}`,
    );
    await this.cache.del(this.buildProgressCacheKey(userId, roadmapId));
  }

  /**
   * Find all published, non-deprecated roadmaps
   * Results are cached for CACHE_TTL.ROADMAP_LIST seconds
   */
  async findAll(locale?: string): Promise<Roadmap[]> {
    const cacheKey = this.buildListCacheKey(locale);

    // Try to get from cache first
    const cached = await this.cache.get<Roadmap[]>(cacheKey);
    if (cached) {
      this.logger.debug(`Cache hit for roadmaps list (locale: ${locale})`);
      return cached;
    }

    this.logger.debug(`Cache miss for roadmaps list (locale: ${locale})`);

    // Fetch from database
    const roadmaps = await this.prisma.roadmap.findMany({
      where: {
        isPublished: true,
        isDeprecated: false,
      },
    });

    // Cache the results
    await this.cache.set(cacheKey, roadmaps, CACHE_TTL.ROADMAP_LIST);

    return roadmaps;
  }

  /**
   * Find a single roadmap by ID
   * Results are cached for CACHE_TTL.ROADMAP seconds
   */
  async findOne(id: string) {
    const cacheKey = this.buildItemCacheKey(id);

    // Try to get from cache first
    const cached = await this.cache.get<Roadmap & { versions: unknown[] }>(
      cacheKey,
    );
    if (cached) {
      this.logger.debug(`Cache hit for roadmap: ${id}`);
      return cached;
    }

    this.logger.debug(`Cache miss for roadmap: ${id}`);

    // Fetch from database
    const roadmap = await this.prisma.roadmap.findUnique({
      where: { id },
      include: {
        versions: {
          orderBy: { version: 'desc' },
          take: 1,
        },
      },
    });

    if (!roadmap) {
      throw new NotFoundException(`Roadmap with ID ${id} not found`);
    }

    // Cache the result
    await this.cache.set(cacheKey, roadmap, CACHE_TTL.ROADMAP);

    return roadmap;
  }

  /**
   * Get version history for a roadmap with metadata
   */
  async getVersions(id: string): Promise<RoadmapVersionInfo[]> {
    // First verify the roadmap exists
    const roadmap = await this.prisma.roadmap.findUnique({
      where: { id },
    });

    if (!roadmap) {
      throw new NotFoundException(`Roadmap with ID ${id} not found`);
    }

    const versions = await this.prisma.roadmapVersion.findMany({
      where: { roadmapId: id },
      orderBy: { version: 'desc' },
      select: {
        id: true,
        version: true,
        changelog: true,
        createdAt: true,
      },
    });

    return versions;
  }

  /**
   * Get a specific version of a roadmap's schema
   */
  async getVersion(id: string, version: number) {
    // First verify the roadmap exists
    const roadmap = await this.prisma.roadmap.findUnique({
      where: { id },
    });

    if (!roadmap) {
      throw new NotFoundException(`Roadmap with ID ${id} not found`);
    }

    const roadmapVersion = await this.prisma.roadmapVersion.findUnique({
      where: {
        roadmapId_version: {
          roadmapId: id,
          version,
        },
      },
    });

    if (!roadmapVersion) {
      throw new NotFoundException(
        `Version ${version} not found for roadmap ${id}`,
      );
    }

    return roadmapVersion;
  }

  /**
   * Create a new roadmap with full JSON schema validation
   * Validates both Zod schema and referential integrity
   * Invalidates list cache after creation
   * Publishes ROADMAP_CREATED event
   */
  async create(
    createRoadmapDto: CreateRoadmapDto,
    userId?: string,
  ): Promise<Roadmap> {
    // Validate the request structure with Zod
    const requestResult =
      CreateRoadmapRequestSchema.safeParse(createRoadmapDto);
    if (!requestResult.success) {
      this.logger.warn(
        `Invalid roadmap request: ${JSON.stringify(requestResult.error.errors)}`,
      );
      throw new BadRequestException({
        message: 'Invalid roadmap request',
        errors: requestResult.error.errors.map((err) => ({
          path: err.path.join('.'),
          message: err.message,
        })),
      });
    }

    const { schema, isPublished } = requestResult.data;

    // Validate the roadmap schema with referential integrity checks
    const schemaValidation = validateRoadmapSchema(schema);
    if (!schemaValidation.success) {
      this.logger.warn(
        `Invalid roadmap schema: ${JSON.stringify(schemaValidation.errors)}`,
      );
      throw new BadRequestException({
        message: 'Invalid roadmap schema',
        errors: schemaValidation.errors,
      });
    }

    // Check for existing roadmap with same type and version
    const existingRoadmap = await this.prisma.roadmap.findFirst({
      where: {
        type: schema.type,
        version: schema.version,
      },
    });

    if (existingRoadmap) {
      throw new BadRequestException({
        message: `Roadmap of type "${schema.type}" with version ${schema.version} already exists`,
        code: 'ROADMAP_VERSION_EXISTS',
      });
    }

    // Create the roadmap
    const roadmap = await this.prisma.roadmap.create({
      data: {
        id: schema.id,
        type: schema.type,
        version: schema.version,
        schema: schema as unknown as Prisma.InputJsonValue,
        isPublished: isPublished ?? false,
      },
    });

    // Create initial version snapshot
    await this.prisma.roadmapVersion.create({
      data: {
        roadmapId: roadmap.id,
        version: schema.version,
        schema: schema as unknown as Prisma.InputJsonValue,
        changelog: 'Initial version',
      },
    });

    // Invalidate list cache since a new roadmap was added
    await this.invalidateListCache();

    this.logger.log(
      `Created roadmap: ${roadmap.id} (type: ${schema.type}, version: ${schema.version})`,
    );

    // Publish event asynchronously (fire-and-forget)
    this.publishEvent<RoadmapEventPayload>(
      EVENTS.ROADMAP_CREATED,
      {
        roadmapId: roadmap.id,
        version: roadmap.version,
        timestamp: new Date(),
        userId,
      },
      userId,
    );

    return roadmap;
  }

  /**
   * Update a roadmap with versioning support
   * Creates a new RoadmapVersion before updating to preserve history
   * Invalidates both item and list caches after update
   * Publishes ROADMAP_UPDATED event (and ROADMAP_VERSION_CREATED if version changed)
   */
  async update(
    id: string,
    updateRoadmapDto: UpdateRoadmapDto,
    userId?: string,
  ): Promise<Roadmap> {
    // Fetch the current roadmap
    const currentRoadmap = await this.prisma.roadmap.findUnique({
      where: { id },
    });

    if (!currentRoadmap) {
      throw new NotFoundException(`Roadmap with ID ${id} not found`);
    }

    let updatedRoadmap: Roadmap;
    const previousVersion = currentRoadmap.version;
    let versionChanged = false;

    // If the schema is being updated, validate it first
    if (updateRoadmapDto.schema) {
      // Validate the new schema with Zod
      const schemaResult = RoadmapSchemaDefinition.safeParse(
        updateRoadmapDto.schema,
      );
      if (!schemaResult.success) {
        this.logger.warn(
          `Invalid schema update: ${JSON.stringify(schemaResult.error.errors)}`,
        );
        throw new BadRequestException({
          message: 'Invalid roadmap schema',
          errors: schemaResult.error.errors.map((err) => ({
            path: err.path.join('.'),
            message: err.message,
          })),
        });
      }

      // Validate referential integrity
      const integrityValidation = validateRoadmapSchema(schemaResult.data);
      if (!integrityValidation.success) {
        this.logger.warn(
          `Schema integrity validation failed: ${JSON.stringify(integrityValidation.errors)}`,
        );
        throw new BadRequestException({
          message: 'Invalid roadmap schema - referential integrity check failed',
          errors: integrityValidation.errors,
        });
      }

      const validatedSchema = schemaResult.data;

      // Check for type/version conflicts if they're changing
      if (
        validatedSchema.type !== currentRoadmap.type ||
        validatedSchema.version !== currentRoadmap.version
      ) {
        const conflictingRoadmap = await this.prisma.roadmap.findFirst({
          where: {
            type: validatedSchema.type,
            version: validatedSchema.version,
            id: { not: id },
          },
        });

        if (conflictingRoadmap) {
          throw new BadRequestException({
            message: `Another roadmap of type "${validatedSchema.type}" with version ${validatedSchema.version} already exists`,
            code: 'ROADMAP_VERSION_EXISTS',
          });
        }
      }

      // Store the old schema in a new version before updating
      await this.prisma.roadmapVersion.create({
        data: {
          roadmapId: id,
          version: currentRoadmap.version,
          schema: currentRoadmap.schema,
          changelog:
            updateRoadmapDto.changelog ||
            `Snapshot before update to version ${currentRoadmap.version + 1}`,
        },
      });

      // Increment the version number and update the roadmap
      updatedRoadmap = await this.prisma.roadmap.update({
        where: { id },
        data: {
          schema: validatedSchema as unknown as Prisma.InputJsonValue,
          type: validatedSchema.type,
          version: currentRoadmap.version + 1,
          isPublished: updateRoadmapDto.isPublished,
          isDeprecated: updateRoadmapDto.isDeprecated,
        },
      });
      versionChanged = true;

      this.logger.log(
        `Updated roadmap: ${id} (new version: ${updatedRoadmap.version})`,
      );
    } else {
      // If no schema update, just update the other fields
      updatedRoadmap = await this.prisma.roadmap.update({
        where: { id },
        data: {
          isPublished: updateRoadmapDto.isPublished,
          isDeprecated: updateRoadmapDto.isDeprecated,
        },
      });
    }

    // Invalidate caches after update
    await Promise.all([
      this.invalidateItemCache(id),
      this.invalidateListCache(),
    ]);

    // Publish ROADMAP_UPDATED event asynchronously
    this.publishEvent<RoadmapEventPayload>(
      EVENTS.ROADMAP_UPDATED,
      {
        roadmapId: id,
        version: updatedRoadmap.version,
        timestamp: new Date(),
        userId,
      },
      userId,
    );

    // If version changed, also publish ROADMAP_VERSION_CREATED event
    if (versionChanged) {
      this.publishEvent<RoadmapVersionCreatedPayload>(
        EVENTS.ROADMAP_VERSION_CREATED,
        {
          roadmapId: id,
          version: updatedRoadmap.version,
          previousVersion,
          changelog: updateRoadmapDto.changelog,
          timestamp: new Date(),
          userId,
        },
        userId,
      );
    }

    return updatedRoadmap;
  }

  /**
   * Revert a roadmap to a specific previous version
   * Admin only operation
   * Invalidates both item and list caches after revert
   * Publishes ROADMAP_UPDATED event
   */
  async revertToVersion(id: string, targetVersion: number, userId?: string): Promise<Roadmap> {
    // Fetch the current roadmap
    const currentRoadmap = await this.prisma.roadmap.findUnique({
      where: { id },
    });

    if (!currentRoadmap) {
      throw new NotFoundException(`Roadmap with ID ${id} not found`);
    }

    // Fetch the target version
    const targetRoadmapVersion = await this.prisma.roadmapVersion.findUnique({
      where: {
        roadmapId_version: {
          roadmapId: id,
          version: targetVersion,
        },
      },
    });

    if (!targetRoadmapVersion) {
      throw new NotFoundException(
        `Version ${targetVersion} not found for roadmap ${id}`,
      );
    }

    // Cannot revert to current or future version
    if (targetVersion >= currentRoadmap.version) {
      throw new BadRequestException(
        `Cannot revert to version ${targetVersion}. Current version is ${currentRoadmap.version}. ` +
          `You can only revert to a previous version.`,
      );
    }

    // Validate the target schema before reverting
    const schemaValidation = validateRoadmapSchema(targetRoadmapVersion.schema);
    if (!schemaValidation.success) {
      this.logger.warn(
        `Target version schema validation failed: ${JSON.stringify(schemaValidation.errors)}`,
      );
      throw new BadRequestException({
        message:
          'Cannot revert to this version - schema validation failed. The historical schema may be incompatible with current validation rules.',
        errors: schemaValidation.errors,
      });
    }

    // Create a snapshot of the current state before reverting
    await this.prisma.roadmapVersion.create({
      data: {
        roadmapId: id,
        version: currentRoadmap.version,
        schema: currentRoadmap.schema,
        changelog: `Snapshot before revert to version ${targetVersion}`,
      },
    });

    // Update the roadmap with the old schema and increment version
    const revertedRoadmap = await this.prisma.roadmap.update({
      where: { id },
      data: {
        schema: targetRoadmapVersion.schema,
        version: currentRoadmap.version + 1,
      },
    });

    // Also create a version entry for the revert
    await this.prisma.roadmapVersion.create({
      data: {
        roadmapId: id,
        version: revertedRoadmap.version,
        schema: targetRoadmapVersion.schema,
        changelog: `Reverted to version ${targetVersion}`,
      },
    });

    // Invalidate caches after revert
    await Promise.all([
      this.invalidateItemCache(id),
      this.invalidateListCache(),
    ]);

    // Publish ROADMAP_UPDATED event asynchronously
    this.publishEvent<RoadmapEventPayload>(
      EVENTS.ROADMAP_UPDATED,
      {
        roadmapId: id,
        version: revertedRoadmap.version,
        timestamp: new Date(),
        userId,
      },
      userId,
    );

    return revertedRoadmap;
  }

  /**
   * Soft delete by marking as deprecated
   * Invalidates both item and list caches after removal
   * Publishes ROADMAP_DEPRECATED event
   */
  async remove(id: string, userId?: string): Promise<Roadmap> {
    const roadmap = await this.prisma.roadmap.findUnique({
      where: { id },
    });

    if (!roadmap) {
      throw new NotFoundException(`Roadmap with ID ${id} not found`);
    }

    const removedRoadmap = await this.prisma.roadmap.update({
      where: { id },
      data: { isDeprecated: true },
    });

    // Invalidate caches after removal
    await Promise.all([
      this.invalidateItemCache(id),
      this.invalidateListCache(),
    ]);

    // Publish ROADMAP_DEPRECATED event asynchronously
    this.publishEvent<RoadmapEventPayload>(
      EVENTS.ROADMAP_DEPRECATED,
      {
        roadmapId: id,
        version: removedRoadmap.version,
        timestamp: new Date(),
        userId,
      },
      userId,
    );

    return removedRoadmap;
  }

  // ============================================
  // BRANCH-RELATED METHODS
  // ============================================

  /**
   * Extract the schema from a roadmap, handling JSON parsing
   */
  private extractSchema(roadmap: Roadmap): RoadmapSchema {
    const schema = roadmap.schema as unknown;
    if (typeof schema === 'string') {
      return JSON.parse(schema) as RoadmapSchema;
    }
    return schema as RoadmapSchema;
  }

  /**
   * Get available branches for a roadmap
   * Returns the branch configurations from the roadmap schema
   */
  async getBranches(roadmapId: string): Promise<BranchConfig[]> {
    const roadmap = await this.prisma.roadmap.findUnique({
      where: { id: roadmapId },
    });

    if (!roadmap) {
      throw new NotFoundException(`Roadmap with ID ${roadmapId} not found`);
    }

    const schema = this.extractSchema(roadmap);
    return schema.branches || [];
  }

  /**
   * Get filtered nodes for a specific branch selection
   * Returns all nodes that either:
   * - Have no branchKey (universal nodes)
   * - Have a branchKey matching the selected option
   */
  async getNodesForBranch(
    roadmapId: string,
    branchKey: string,
    branchOption: string,
  ): Promise<RoadmapNodeSchema[]> {
    const roadmap = await this.prisma.roadmap.findUnique({
      where: { id: roadmapId },
    });

    if (!roadmap) {
      throw new NotFoundException(`Roadmap with ID ${roadmapId} not found`);
    }

    const schema = this.extractSchema(roadmap);

    // Find the branch configuration
    const branchConfig = schema.branches?.find((b) => b.key === branchKey);
    if (!branchConfig) {
      throw new BadRequestException(
        `Branch "${branchKey}" not found in roadmap ${roadmapId}`,
      );
    }

    // Validate the option exists
    if (!branchConfig.options.includes(branchOption)) {
      throw new BadRequestException(
        `Option "${branchOption}" is not valid for branch "${branchKey}". Valid options: ${branchConfig.options.join(', ')}`,
      );
    }

    // Filter nodes:
    // Include nodes that:
    // 1. Have no branchKey (universal nodes available to all paths)
    // 2. Have branchKey matching the selected option
    const filteredNodes = schema.nodes.filter((node) => {
      // No branchKey means the node is universal
      if (!node.branchKey) {
        return true;
      }
      // Check if the node's branchKey matches the selected option
      // The branchKey on a node typically contains the option value (e.g., "react", "vue")
      return node.branchKey === branchOption;
    });

    return filteredNodes;
  }

  /**
   * Get all nodes with filtering support for multiple branch selections
   * If branchSelections is provided, filters nodes based on all selections
   * Otherwise, returns all nodes
   */
  async getNodes(
    roadmapId: string,
    branchSelections?: Record<string, string>,
  ): Promise<RoadmapNodeSchema[]> {
    const roadmap = await this.prisma.roadmap.findUnique({
      where: { id: roadmapId },
    });

    if (!roadmap) {
      throw new NotFoundException(`Roadmap with ID ${roadmapId} not found`);
    }

    const schema = this.extractSchema(roadmap);

    // If no branch selections provided, return all non-deprecated nodes
    if (!branchSelections || Object.keys(branchSelections).length === 0) {
      return schema.nodes.filter((node) => !node.isDeprecated);
    }

    // Build a set of selected branch options for quick lookup
    const selectedOptions = new Set(Object.values(branchSelections));

    // Filter nodes based on branch selections
    const filteredNodes = schema.nodes.filter((node) => {
      // Skip deprecated nodes
      if (node.isDeprecated) {
        return false;
      }

      // No branchKey means the node is universal
      if (!node.branchKey) {
        return true;
      }

      // Check if node's branchKey matches any selected option
      return selectedOptions.has(node.branchKey);
    });

    return filteredNodes;
  }
}
