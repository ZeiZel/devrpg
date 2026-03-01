import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AuthUser } from '@devrpg/types';

/**
 * Extract authenticated user from request
 */
export const CurrentUser = createParamDecorator(
  (data: keyof AuthUser | undefined, ctx: ExecutionContext): AuthUser | AuthUser[keyof AuthUser] | undefined => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as AuthUser | undefined;

    if (!user) return undefined;
    return data ? user[data] : user;
  },
);

/**
 * Extract user ID from request
 */
export const UserId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string | undefined => {
    const request = ctx.switchToHttp().getRequest();
    return request.user?.id;
  },
);
