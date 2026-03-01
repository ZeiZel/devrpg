import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@devrpg/database';

@Injectable()
export class RoadmapsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(locale?: string) {
    // TODO: Implement with proper filtering and caching
    return this.prisma.roadmap.findMany({
      where: {
        isPublished: true,
        isDeprecated: false,
      },
      include: {
        nodes: true,
      },
    });
  }

  async findOne(id: string) {
    const roadmap = await this.prisma.roadmap.findUnique({
      where: { id },
      include: {
        nodes: true,
        versions: {
          orderBy: { version: 'desc' },
          take: 1,
        },
      },
    });

    if (!roadmap) {
      throw new NotFoundException(`Roadmap with ID ${id} not found`);
    }

    return roadmap;
  }

  async getVersions(id: string) {
    return this.prisma.roadmapVersion.findMany({
      where: { roadmapId: id },
      orderBy: { version: 'desc' },
    });
  }

  async create(createRoadmapDto: any) {
    // TODO: Implement with JSON schema validation
    return this.prisma.roadmap.create({
      data: createRoadmapDto,
    });
  }

  async update(id: string, updateRoadmapDto: any) {
    // TODO: Implement with versioning
    return this.prisma.roadmap.update({
      where: { id },
      data: updateRoadmapDto,
    });
  }

  async remove(id: string) {
    // Soft delete by marking as deprecated
    return this.prisma.roadmap.update({
      where: { id },
      data: { isDeprecated: true },
    });
  }
}
