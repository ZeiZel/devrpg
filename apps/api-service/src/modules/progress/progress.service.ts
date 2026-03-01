import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '@devrpg/database';
import { CacheService } from '@devrpg/cache';
import { MessagingService } from '@devrpg/messaging';
import {
  CACHE_KEYS,
  CACHE_TTL,
  buildCacheKey,
} from '@devrpg/constants';
import type {
  RoadmapSchema,
  RoadmapNodeSchema,
  NodeProgressStatus,
} from '@devrpg/contracts';

/**
 * DTO for setting a branch selection
 */
export interface SetBranchSelectionDto {
  branchKey: string;
  selection: string;
}

/**
 * Response type for branch selection
 */
export interface BranchSelectionResponse {
  branchKey: string;
  selection: string;
  createdAt: Date;
}

@Injectable()
export class ProgressService {
  private readonly logger = new Logger(ProgressService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
    private readonly messaging: MessagingService,
  ) {}

  /**
   * Build cache key for user progress
   */
  private buildProgressCacheKey(userId: string, roadmapId: string): string {
    return buildCacheKey(CACHE_KEYS.USER_PROGRESS, userId, roadmapId);
  }

  /**
   * Build cache key for user branch selections
   */
  private buildBranchCacheKey(userId: string, roadmapId: string): string {
    return buildCacheKey(CACHE_KEYS.USER_PROGRESS, userId, roadmapId, 'branches');
  }

  /**
   * Invalidate user progress cache
   */
  private async invalidateProgressCache(
    userId: string,
    roadmapId: string,
  ): Promise<void> {
    await Promise.all([
      this.cache.del(this.buildProgressCacheKey(userId, roadmapId)),
      this.cache.del(this.buildBranchCacheKey(userId, roadmapId)),
    ]);
  }

  /**
   * Extract the schema from a roadmap, handling JSON parsing
   */
  private extractSchema(roadmap: { schema: unknown }): RoadmapSchema {
    const schema = roadmap.schema;
    if (typeof schema === 'string') {
      return JSON.parse(schema) as RoadmapSchema;
    }
    return schema as RoadmapSchema;
  }

  /**
   * Get all progress entries for a user across all roadmaps
   */
  async getUserProgress(userId: string) {
    return this.prisma.userProgress.findMany({
      where: { userId },
      include: {
        roadmap: true,
        roadmapVersion: true,
      },
    });
  }

  /**
   * Get user progress for a specific roadmap
   * Includes branch selections and filters nodes accordingly
   */
  async getRoadmapProgress(userId: string, roadmapId: string) {
    const roadmap = await this.prisma.roadmap.findUnique({
      where: { id: roadmapId },
      include: {
        versions: {
          orderBy: { version: 'desc' },
          take: 1,
        },
      },
    });

    if (!roadmap) {
      throw new NotFoundException(`Roadmap ${roadmapId} not found`);
    }

    const schema = this.extractSchema(roadmap);

    // Get user's branch selections
    const branchSelections = await this.getBranchSelections(userId, roadmapId);

    // Get progress entries for this roadmap
    const progress = await this.prisma.userProgress.findMany({
      where: {
        userId,
        roadmapId,
      },
    });

    // Filter nodes based on branch selections
    const selectedOptions = new Set(
      branchSelections.map((bs) => bs.selection),
    );

    const relevantNodes = schema.nodes.filter((node) => {
      if (node.isDeprecated) return false;
      if (!node.branchKey) return true;
      return selectedOptions.has(node.branchKey);
    });

    // Calculate completion stats
    const nodeIds = new Set(relevantNodes.map((n) => n.id));
    const relevantProgress = progress.filter((p) => nodeIds.has(p.nodeId));

    return {
      roadmap: {
        id: roadmap.id,
        type: roadmap.type,
        version: roadmap.version,
        isPublished: roadmap.isPublished,
      },
      branchSelections: branchSelections.reduce(
        (acc, bs) => {
          acc[bs.branchKey] = bs.selection;
          return acc;
        },
        {} as Record<string, string>,
      ),
      progress: relevantProgress,
      completedNodes: relevantProgress.filter((p) => p.status === 'completed')
        .length,
      inProgressNodes: relevantProgress.filter((p) => p.status === 'in_progress')
        .length,
      totalNodes: relevantNodes.length,
      progressPercent:
        relevantNodes.length > 0
          ? Math.round(
              (relevantProgress.filter((p) => p.status === 'completed').length /
                relevantNodes.length) *
                100,
            )
          : 0,
    };
  }

  /**
   * Update the status of a specific node
   */
  async updateNodeStatus(
    userId: string,
    roadmapId: string,
    nodeId: string,
    status: NodeProgressStatus,
    notes?: string,
  ) {
    // Verify roadmap exists and get latest version
    const roadmap = await this.prisma.roadmap.findUnique({
      where: { id: roadmapId },
      include: {
        versions: {
          orderBy: { version: 'desc' },
          take: 1,
        },
      },
    });

    if (!roadmap) {
      throw new NotFoundException(`Roadmap ${roadmapId} not found`);
    }

    const schema = this.extractSchema(roadmap);

    // Verify node exists in schema
    const node = schema.nodes.find((n) => n.id === nodeId);
    if (!node) {
      throw new NotFoundException(
        `Node ${nodeId} not found in roadmap ${roadmapId}`,
      );
    }

    const latestVersion = roadmap.versions[0];
    if (!latestVersion) {
      throw new BadRequestException(
        `Roadmap ${roadmapId} has no versions`,
      );
    }

    const progress = await this.prisma.userProgress.upsert({
      where: {
        userId_roadmapId_nodeId: {
          userId,
          roadmapId,
          nodeId,
        },
      },
      update: {
        status,
        completedAt: status === 'completed' ? new Date() : null,
        notes,
      },
      create: {
        userId,
        roadmapId,
        roadmapVersionId: latestVersion.id,
        nodeId,
        status,
        completedAt: status === 'completed' ? new Date() : null,
        notes,
      },
    });

    // Invalidate cache
    await this.invalidateProgressCache(userId, roadmapId);

    return progress;
  }

  /**
   * Mark a node as completed
   */
  async completeNode(userId: string, roadmapId: string, nodeId: string) {
    return this.updateNodeStatus(userId, roadmapId, nodeId, 'completed');
  }

  /**
   * Get progress statistics for a user
   */
  async getStats(userId: string) {
    const progress = await this.prisma.userProgress.findMany({
      where: { userId },
      include: {
        roadmap: true,
      },
    });

    const completedNodes = progress.filter((p) => p.status === 'completed');
    const roadmapStats = new Map<string, { completed: number; total: number }>();

    // Group by roadmap
    for (const p of progress) {
      if (!roadmapStats.has(p.roadmapId)) {
        roadmapStats.set(p.roadmapId, { completed: 0, total: 0 });
      }
      const stats = roadmapStats.get(p.roadmapId)!;
      stats.total++;
      if (p.status === 'completed') {
        stats.completed++;
      }
    }

    return {
      totalCompleted: completedNodes.length,
      totalInProgress: progress.filter((p) => p.status === 'in_progress').length,
      roadmapStats: Object.fromEntries(roadmapStats),
    };
  }

  // ============================================
  // BRANCH SELECTION METHODS
  // ============================================

  /**
   * Set a branch selection for a user on a specific roadmap
   */
  async setBranchSelection(
    userId: string,
    roadmapId: string,
    dto: SetBranchSelectionDto,
  ): Promise<BranchSelectionResponse> {
    // Verify roadmap exists
    const roadmap = await this.prisma.roadmap.findUnique({
      where: { id: roadmapId },
    });

    if (!roadmap) {
      throw new NotFoundException(`Roadmap ${roadmapId} not found`);
    }

    const schema = this.extractSchema(roadmap);

    // Verify branch key exists
    const branchConfig = schema.branches?.find((b) => b.key === dto.branchKey);
    if (!branchConfig) {
      throw new BadRequestException(
        `Branch "${dto.branchKey}" not found in roadmap ${roadmapId}`,
      );
    }

    // Verify selection is valid
    if (!branchConfig.options.includes(dto.selection)) {
      throw new BadRequestException(
        `Invalid selection "${dto.selection}" for branch "${dto.branchKey}". Valid options: ${branchConfig.options.join(', ')}`,
      );
    }

    // Upsert the branch selection
    const selection = await this.prisma.userBranchSelection.upsert({
      where: {
        userId_roadmapId_branchKey: {
          userId,
          roadmapId,
          branchKey: dto.branchKey,
        },
      },
      update: {
        selection: dto.selection,
      },
      create: {
        userId,
        roadmapId,
        branchKey: dto.branchKey,
        selection: dto.selection,
      },
    });

    // Invalidate cache
    await this.invalidateProgressCache(userId, roadmapId);

    this.logger.log(
      `User ${userId} selected "${dto.selection}" for branch "${dto.branchKey}" in roadmap ${roadmapId}`,
    );

    return {
      branchKey: selection.branchKey,
      selection: selection.selection,
      createdAt: selection.createdAt,
    };
  }

  /**
   * Get all branch selections for a user on a specific roadmap
   */
  async getBranchSelections(
    userId: string,
    roadmapId: string,
  ): Promise<BranchSelectionResponse[]> {
    const cacheKey = this.buildBranchCacheKey(userId, roadmapId);

    // Try cache first
    const cached = await this.cache.get<BranchSelectionResponse[]>(cacheKey);
    if (cached) {
      return cached;
    }

    const selections = await this.prisma.userBranchSelection.findMany({
      where: {
        userId,
        roadmapId,
      },
    });

    const result = selections.map((s) => ({
      branchKey: s.branchKey,
      selection: s.selection,
      createdAt: s.createdAt,
    }));

    // Cache the result
    await this.cache.set(cacheKey, result, CACHE_TTL.USER_PROGRESS);

    return result;
  }

  /**
   * Get a specific branch selection
   */
  async getBranchSelection(
    userId: string,
    roadmapId: string,
    branchKey: string,
  ): Promise<BranchSelectionResponse | null> {
    const selection = await this.prisma.userBranchSelection.findUnique({
      where: {
        userId_roadmapId_branchKey: {
          userId,
          roadmapId,
          branchKey,
        },
      },
    });

    if (!selection) {
      return null;
    }

    return {
      branchKey: selection.branchKey,
      selection: selection.selection,
      createdAt: selection.createdAt,
    };
  }

  /**
   * Delete a branch selection
   */
  async deleteBranchSelection(
    userId: string,
    roadmapId: string,
    branchKey: string,
  ): Promise<void> {
    await this.prisma.userBranchSelection.delete({
      where: {
        userId_roadmapId_branchKey: {
          userId,
          roadmapId,
          branchKey,
        },
      },
    });

    // Invalidate cache
    await this.invalidateProgressCache(userId, roadmapId);
  }

  /**
   * Get progress filtered by user's branch selections
   * This returns only nodes that match the user's selected branches
   */
  async getFilteredProgress(userId: string, roadmapId: string) {
    const roadmap = await this.prisma.roadmap.findUnique({
      where: { id: roadmapId },
      include: {
        versions: {
          orderBy: { version: 'desc' },
          take: 1,
        },
      },
    });

    if (!roadmap) {
      throw new NotFoundException(`Roadmap ${roadmapId} not found`);
    }

    const schema = this.extractSchema(roadmap);

    // Get user's branch selections
    const branchSelections = await this.getBranchSelections(userId, roadmapId);
    const selectedOptions = new Set(
      branchSelections.map((bs) => bs.selection),
    );

    // Filter nodes based on branch selections
    const relevantNodes = schema.nodes.filter((node) => {
      if (node.isDeprecated) return false;
      if (!node.branchKey) return true; // Universal node
      return selectedOptions.has(node.branchKey);
    });

    // Get progress for relevant nodes
    const progress = await this.prisma.userProgress.findMany({
      where: {
        userId,
        roadmapId,
        nodeId: {
          in: relevantNodes.map((n) => n.id),
        },
      },
    });

    // Create a progress map for quick lookup
    const progressMap = new Map(progress.map((p) => [p.nodeId, p]));

    // Build detailed node progress
    const nodeProgress = relevantNodes.map((node) => {
      const p = progressMap.get(node.id);
      return {
        nodeId: node.id,
        nodeType: node.type,
        branchKey: node.branchKey,
        status: p?.status || 'not_started',
        completedAt: p?.completedAt || null,
        notes: p?.notes || null,
        locale: node.locale,
      };
    });

    return {
      roadmapId,
      totalNodes: relevantNodes.length,
      completedNodes: progress.filter((p) => p.status === 'completed').length,
      inProgressNodes: progress.filter((p) => p.status === 'in_progress').length,
      branchSelections: Object.fromEntries(
        branchSelections.map((bs) => [bs.branchKey, bs.selection]),
      ),
      nodeProgress,
    };
  }
}
