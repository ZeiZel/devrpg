import type { Request } from 'express';
import type { UserRole, Locale } from '@prisma/client';

/**
 * JWT Payload structure
 */
export interface JwtPayload {
  sub: string; // User ID
  email: string;
  username: string;
  role: UserRole;
  locale: Locale;
  iat?: number;
  exp?: number;
}

/**
 * Authenticated user attached to request
 */
export interface AuthUser {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  locale: Locale;
}

/**
 * Extended Express Request with authenticated user
 */
export interface AuthenticatedRequest extends Request {
  user: AuthUser;
}

/**
 * Optional auth request (user may or may not be authenticated)
 */
export interface OptionalAuthRequest extends Request {
  user?: AuthUser;
}
