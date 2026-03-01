import { z } from 'zod';
import { UuidSchema, LocaleSchema, TimestampsSchema } from './common';
import { UserRoleSchema } from './auth';

// ============================================
// User Schemas
// ============================================

export const UserSchema = z
  .object({
    id: UuidSchema,
    email: z.string().email(),
    username: z.string(),
    role: UserRoleSchema,
    locale: LocaleSchema,
    xp: z.number().int().min(0),
    level: z.number().int().min(1),
    avatarUrl: z.string().url().nullable(),
    bio: z.string().max(500).nullable(),
    isEmailVerified: z.boolean(),
    isActive: z.boolean(),
  })
  .merge(TimestampsSchema);

export const UserProfileSchema = UserSchema.omit({
  isActive: true,
  isEmailVerified: true,
});

export const UpdateUserProfileRequestSchema = z.object({
  username: z.string().min(3).max(50).regex(/^[a-zA-Z0-9_-]+$/).optional(),
  locale: LocaleSchema.optional(),
  bio: z.string().max(500).optional(),
  avatarUrl: z.string().url().optional(),
});

export const UserStatsSchema = z.object({
  userId: UuidSchema,
  totalXp: z.number().int(),
  level: z.number().int(),
  completedNodes: z.number().int(),
  passedTests: z.number().int(),
  totalPosts: z.number().int(),
  totalComments: z.number().int(),
  achievements: z.number().int(),
  rank: z.number().int().nullable(),
});

export const LeaderboardEntrySchema = z.object({
  rank: z.number().int(),
  userId: UuidSchema,
  username: z.string(),
  avatarUrl: z.string().url().nullable(),
  xp: z.number().int(),
  level: z.number().int(),
});

// ============================================
// Types
// ============================================

export type User = z.infer<typeof UserSchema>;
export type UserProfile = z.infer<typeof UserProfileSchema>;
export type UpdateUserProfileRequest = z.infer<typeof UpdateUserProfileRequestSchema>;
export type UserStats = z.infer<typeof UserStatsSchema>;
export type LeaderboardEntry = z.infer<typeof LeaderboardEntrySchema>;
