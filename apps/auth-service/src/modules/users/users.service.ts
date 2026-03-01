import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '@devrpg/database';
import { CacheService } from '@devrpg/cache';
import { MessagingService } from '@devrpg/messaging';
import { CACHE_KEYS, CACHE_TTL, EVENTS } from '@devrpg/constants';
import type { UpdateUserProfileRequest, ChangePasswordRequest, UserProfile } from '@devrpg/contracts';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cacheService: CacheService,
    private readonly messagingService: MessagingService,
  ) {}

  async findById(id: string): Promise<UserProfile> {
    // Try cache first
    const cached = await this.cacheService.get<UserProfile>(
      `${CACHE_KEYS.USER}${id}`,
    );

    if (cached) {
      return cached;
    }

    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        locale: true,
        xp: true,
        level: true,
        avatarUrl: true,
        bio: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const profile: UserProfile = {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role as 'admin' | 'manager' | 'user',
      locale: user.locale as 'en' | 'ru',
      xp: user.xp,
      level: user.level,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    // Cache for 5 minutes
    await this.cacheService.set(
      `${CACHE_KEYS.USER}${id}`,
      profile,
      CACHE_TTL.USER,
    );

    return profile;
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async updateProfile(
    id: string,
    dto: UpdateUserProfileRequest,
  ): Promise<UserProfile> {
    // Check username uniqueness if updating
    if (dto.username) {
      const existing = await this.prisma.user.findFirst({
        where: {
          username: dto.username,
          id: { not: id },
        },
      });

      if (existing) {
        throw new ConflictException('Username already taken');
      }
    }

    const user = await this.prisma.user.update({
      where: { id },
      data: {
        ...(dto.username && { username: dto.username }),
        ...(dto.locale && { locale: dto.locale }),
        ...(dto.bio !== undefined && { bio: dto.bio }),
        ...(dto.avatarUrl !== undefined && { avatarUrl: dto.avatarUrl }),
      },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        locale: true,
        xp: true,
        level: true,
        avatarUrl: true,
        bio: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Invalidate cache
    await this.cacheService.del(`${CACHE_KEYS.USER}${id}`);

    // Publish event
    await this.messagingService.publish(EVENTS.USER_UPDATED, {
      userId: id,
      changes: Object.keys(dto),
    });

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role as 'admin' | 'manager' | 'user',
      locale: user.locale as 'en' | 'ru',
      xp: user.xp,
      level: user.level,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async changePassword(id: string, dto: ChangePasswordRequest): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { passwordHash: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Verify current password
    const isValid = await bcrypt.compare(dto.currentPassword, user.passwordHash);

    if (!isValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    // Hash new password
    const newPasswordHash = await bcrypt.hash(dto.newPassword, 10);

    // Update password
    await this.prisma.user.update({
      where: { id },
      data: { passwordHash: newPasswordHash },
    });

    // Revoke all refresh tokens for this user
    await this.prisma.refreshToken.updateMany({
      where: { userId: id, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    // Clear cached refresh tokens
    await this.cacheService.delPattern(`${CACHE_KEYS.REFRESH_TOKEN}*`);
  }
}
