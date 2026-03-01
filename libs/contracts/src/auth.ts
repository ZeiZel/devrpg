import { z } from 'zod';
import { UuidSchema, LocaleSchema } from './common';

// ============================================
// Auth Schemas
// ============================================

export const UserRoleSchema = z.enum(['admin', 'manager', 'user']);

export const RegisterRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  username: z.string().min(3).max(50).regex(/^[a-zA-Z0-9_-]+$/),
  locale: LocaleSchema.default('en'),
});

export const LoginRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const AuthTokensSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  expiresIn: z.number(),
});

export const RefreshTokenRequestSchema = z.object({
  refreshToken: z.string(),
});

export const ForgotPasswordRequestSchema = z.object({
  email: z.string().email(),
});

export const ResetPasswordRequestSchema = z.object({
  token: z.string(),
  password: z.string().min(8).max(128),
});

export const ChangePasswordRequestSchema = z.object({
  currentPassword: z.string(),
  newPassword: z.string().min(8).max(128),
});

export const AuthUserSchema = z.object({
  id: UuidSchema,
  email: z.string().email(),
  username: z.string(),
  role: UserRoleSchema,
  locale: LocaleSchema,
  xp: z.number().int().min(0),
  level: z.number().int().min(1),
  avatarUrl: z.string().url().nullable(),
  isEmailVerified: z.boolean(),
  createdAt: z.coerce.date(),
});

// ============================================
// Types
// ============================================

export type UserRole = z.infer<typeof UserRoleSchema>;
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;
export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type AuthTokens = z.infer<typeof AuthTokensSchema>;
export type RefreshTokenRequest = z.infer<typeof RefreshTokenRequestSchema>;
export type ForgotPasswordRequest = z.infer<typeof ForgotPasswordRequestSchema>;
export type ResetPasswordRequest = z.infer<typeof ResetPasswordRequestSchema>;
export type ChangePasswordRequest = z.infer<typeof ChangePasswordRequestSchema>;
export type AuthUser = z.infer<typeof AuthUserSchema>;
