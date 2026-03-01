import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Prisma } from '@prisma/client';

/**
 * Context key for transaction client
 */
export const TRANSACTION_CLIENT_KEY = 'prismaTransactionClient';

/**
 * Decorator to inject transaction client from request context
 * Used with TransactionInterceptor
 */
export const TransactionClient = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): Prisma.TransactionClient | undefined => {
    const request = ctx.switchToHttp().getRequest();
    return request[TRANSACTION_CLIENT_KEY];
  },
);
