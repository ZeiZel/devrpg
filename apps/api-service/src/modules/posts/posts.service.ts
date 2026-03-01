import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@devrpg/database';
import { SearchService } from '@devrpg/search';
import { CacheService } from '@devrpg/cache';

interface FindAllOptions {
  locale?: string;
  nodeId?: string;
  page?: number;
  limit?: number;
}

@Injectable()
export class PostsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly search: SearchService,
    private readonly cache: CacheService,
  ) {}

  async findAll(options: FindAllOptions = {}) {
    const { locale, nodeId, page = 1, limit = 20 } = options;
    const skip = (page - 1) * limit;

    const where: any = {
      isPublished: true,
    };

    if (locale) {
      where.locale = locale;
    }

    if (nodeId) {
      where.nodeId = nodeId;
    }

    const [posts, total] = await Promise.all([
      this.prisma.post.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              displayName: true,
              avatarUrl: true,
            },
          },
          node: true,
          _count: {
            select: {
              comments: true,
              likes: true,
            },
          },
        },
        orderBy: {
          publishedAt: 'desc',
        },
        skip,
        take: limit,
      }),
      this.prisma.post.count({ where }),
    ]);

    return {
      posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async search(query: string, locale?: string) {
    // TODO: Use Elasticsearch for full-text search
    const where: any = {
      isPublished: true,
      OR: [
        { title: { contains: query, mode: 'insensitive' } },
        { content: { contains: query, mode: 'insensitive' } },
      ],
    };

    if (locale) {
      where.locale = locale;
    }

    return this.prisma.post.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            displayName: true,
          },
        },
      },
      take: 50,
    });
  }

  async findOne(id: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        node: true,
        _count: {
          select: {
            comments: true,
            likes: true,
          },
        },
      },
    });

    if (!post) {
      throw new NotFoundException(`Post ${id} not found`);
    }

    // Increment view count
    await this.prisma.post.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    return post;
  }

  async getComments(postId: string) {
    return this.prisma.comment.findMany({
      where: { postId },
      include: {
        user: {
          select: {
            id: true,
            displayName: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  async addComment(postId: string, userId: string, content: string) {
    return this.prisma.comment.create({
      data: {
        postId,
        userId,
        content,
      },
      include: {
        user: {
          select: {
            id: true,
            displayName: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  async create(createPostDto: any) {
    const post = await this.prisma.post.create({
      data: {
        ...createPostDto,
        publishedAt: createPostDto.isPublished ? new Date() : null,
      },
    });

    // TODO: Index in Elasticsearch
    // await this.search.index('posts', post.id, { title: post.title, content: post.content, locale: post.locale });

    return post;
  }

  async update(id: string, updatePostDto: any) {
    const post = await this.prisma.post.update({
      where: { id },
      data: updatePostDto,
    });

    // TODO: Update in Elasticsearch
    // await this.search.update('posts', post.id, { title: post.title, content: post.content, locale: post.locale });

    return post;
  }

  async remove(id: string) {
    const post = await this.prisma.post.delete({
      where: { id },
    });

    // TODO: Remove from Elasticsearch
    // await this.search.delete('posts', id);

    return post;
  }

  async like(postId: string, userId: string) {
    // Check if already liked
    const existingLike = await this.prisma.postLike.findUnique({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });

    if (existingLike) {
      // Unlike
      await this.prisma.postLike.delete({
        where: {
          userId_postId: {
            userId,
            postId,
          },
        },
      });
      return { liked: false };
    }

    // Like
    await this.prisma.postLike.create({
      data: {
        userId,
        postId,
      },
    });

    return { liked: true };
  }
}
