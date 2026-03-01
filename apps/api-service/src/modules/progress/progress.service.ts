import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@devrpg/database';
import { CacheService } from '@devrpg/cache';
import { MessagingService } from '@devrpg/messaging';

@Injectable()
export class ProgressService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
    private readonly messaging: MessagingService,
  ) {}

  async getUserProgress(userId: string) {
    // TODO: Add caching
    return this.prisma.userProgress.findMany({
      where: { userId },
      include: {
        node: true,
        roadmapVersion: true,
      },
    });
  }

  async getRoadmapProgress(userId: string, roadmapId: string) {
    const roadmap = await this.prisma.roadmap.findUnique({
      where: { id: roadmapId },
      include: {
        nodes: true,
        versions: {
          orderBy: { version: 'desc' },
          take: 1,
        },
      },
    });

    if (!roadmap) {
      throw new NotFoundException(`Roadmap ${roadmapId} not found`);
    }

    const progress = await this.prisma.userProgress.findMany({
      where: {
        userId,
        node: {
          roadmapId,
        },
      },
      include: {
        node: true,
      },
    });

    return {
      roadmap,
      progress,
      completedNodes: progress.filter((p) => p.status === 'COMPLETED').length,
      totalNodes: roadmap.nodes.length,
    };
  }

  async completeNode(userId: string, nodeId: string) {
    const node = await this.prisma.roadmapNode.findUnique({
      where: { id: nodeId },
      include: {
        roadmap: {
          include: {
            versions: {
              orderBy: { version: 'desc' },
              take: 1,
            },
          },
        },
      },
    });

    if (!node) {
      throw new NotFoundException(`Node ${nodeId} not found`);
    }

    const latestVersion = node.roadmap.versions[0];

    const progress = await this.prisma.userProgress.upsert({
      where: {
        userId_nodeId: {
          userId,
          nodeId,
        },
      },
      update: {
        status: 'COMPLETED',
        completedAt: new Date(),
      },
      create: {
        userId,
        nodeId,
        roadmapVersionId: latestVersion?.id,
        status: 'COMPLETED',
        completedAt: new Date(),
      },
    });

    // TODO: Publish event for XP calculation
    // await this.messaging.publish('progress.node.completed', { userId, nodeId });

    return progress;
  }

  async updateNodeStatus(userId: string, nodeId: string, status: string) {
    return this.prisma.userProgress.upsert({
      where: {
        userId_nodeId: {
          userId,
          nodeId,
        },
      },
      update: {
        status,
        completedAt: status === 'COMPLETED' ? new Date() : null,
      },
      create: {
        userId,
        nodeId,
        status,
        completedAt: status === 'COMPLETED' ? new Date() : null,
      },
    });
  }

  async getStats(userId: string) {
    const progress = await this.prisma.userProgress.findMany({
      where: { userId },
      include: {
        node: {
          include: {
            roadmap: true,
          },
        },
      },
    });

    const completedNodes = progress.filter((p) => p.status === 'COMPLETED');
    const roadmapStats = new Map<string, { completed: number; total: number }>();

    // Group by roadmap
    for (const p of progress) {
      const roadmapId = p.node.roadmapId;
      if (!roadmapStats.has(roadmapId)) {
        roadmapStats.set(roadmapId, { completed: 0, total: 0 });
      }
      const stats = roadmapStats.get(roadmapId)!;
      stats.total++;
      if (p.status === 'COMPLETED') {
        stats.completed++;
      }
    }

    return {
      totalCompleted: completedNodes.length,
      totalInProgress: progress.filter((p) => p.status === 'IN_PROGRESS').length,
      roadmapStats: Object.fromEntries(roadmapStats),
    };
  }
}
