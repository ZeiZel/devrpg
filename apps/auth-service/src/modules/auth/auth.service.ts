import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '@devrpg/database';
import { CacheService } from '@devrpg/cache';
import { MessagingService } from '@devrpg/messaging';
import { CACHE_KEYS, CACHE_TTL, EVENTS } from '@devrpg/constants';
import type { RegisterRequest, LoginRequest, AuthUser } from '@devrpg/contracts';
import type { JwtPayload } from '@devrpg/types';
import { UsersService } from '../users/users.service';

interface AuthResult {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly cacheService: CacheService,
    private readonly messagingService: MessagingService,
    private readonly usersService: UsersService,
  ) {}

  async register(dto: RegisterRequest): Promise<AuthResult> {
    // Check if user exists
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: dto.email }, { username: dto.username }],
      },
    });

    if (existingUser) {
      if (existingUser.email === dto.email) {
        throw new ConflictException('Email already registered');
      }
      throw new ConflictException('Username already taken');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(dto.password, 10);

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        username: dto.username,
        passwordHash,
        locale: dto.locale || 'en',
      },
    });

    this.logger.log(`User registered: ${user.email}`);

    // Publish event
    await this.messagingService.publish(EVENTS.USER_REGISTERED, {
      userId: user.id,
      email: user.email,
      username: user.username,
    });

    // Generate tokens
    return this.generateAuthResult(user);
  }

  async login(dto: LoginRequest): Promise<AuthResult> {
    const user = await this.validateUser(dto.email, dto.password);

    // Update last login
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    this.logger.log(`User logged in: ${user.email}`);

    // Publish event
    await this.messagingService.publish(EVENTS.USER_LOGIN, {
      userId: user.id,
      email: user.email,
    });

    return this.generateAuthResult(user);
  }

  async validateUser(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is disabled');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return user;
  }

  async refreshTokens(refreshToken: string): Promise<AuthResult> {
    // Check if token exists in cache
    const tokenData = await this.cacheService.get<{ userId: string; tokenId: string }>(
      `${CACHE_KEYS.REFRESH_TOKEN}${refreshToken}`,
    );

    if (!tokenData) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Get user
    const user = await this.prisma.user.findUnique({
      where: { id: tokenData.userId },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or disabled');
    }

    // Revoke old refresh token
    await this.cacheService.del(`${CACHE_KEYS.REFRESH_TOKEN}${refreshToken}`);

    // Generate new tokens
    return this.generateAuthResult(user);
  }

  async logout(refreshToken: string): Promise<void> {
    // Remove refresh token from cache
    await this.cacheService.del(`${CACHE_KEYS.REFRESH_TOKEN}${refreshToken}`);

    this.logger.log('User logged out');
  }

  private async generateAuthResult(user: {
    id: string;
    email: string;
    username: string;
    role: string;
    locale: string;
    xp: number;
    level: number;
    avatarUrl: string | null;
    isEmailVerified: boolean;
    createdAt: Date;
  }): Promise<AuthResult> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      username: user.username,
      role: user.role as 'admin' | 'manager' | 'user',
      locale: user.locale as 'en' | 'ru',
    };

    const accessToken = this.jwtService.sign(payload);

    // Generate refresh token
    const refreshToken = uuidv4();
    const tokenId = uuidv4();

    // Store refresh token in cache
    await this.cacheService.set(
      `${CACHE_KEYS.REFRESH_TOKEN}${refreshToken}`,
      { userId: user.id, tokenId },
      CACHE_TTL.REFRESH_TOKEN,
    );

    // Also store in database for tracking
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + CACHE_TTL.REFRESH_TOKEN * 1000),
      },
    });

    const expiresIn = this.getExpiresInSeconds();

    const authUser: AuthUser = {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role as 'admin' | 'manager' | 'user',
      locale: user.locale as 'en' | 'ru',
      xp: user.xp,
      level: user.level,
      avatarUrl: user.avatarUrl,
      isEmailVerified: user.isEmailVerified,
      createdAt: user.createdAt,
    };

    return {
      user: authUser,
      accessToken,
      refreshToken,
      expiresIn,
    };
  }

  private getExpiresInSeconds(): number {
    const expiresIn = this.configService.get<string>('jwt.expiresIn') || '1h';
    const match = expiresIn.match(/^(\d+)([smhd])$/);

    if (!match) return 3600;

    const value = parseInt(match[1], 10);
    const unit = match[2];

    switch (unit) {
      case 's':
        return value;
      case 'm':
        return value * 60;
      case 'h':
        return value * 3600;
      case 'd':
        return value * 86400;
      default:
        return 3600;
    }
  }
}
