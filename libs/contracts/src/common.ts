import { z } from 'zod';

// ============================================
// Common Schemas
// ============================================

export const UuidSchema = z.string().uuid();

export const PaginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
});

export const PaginatedResponseSchema = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.object({
    data: z.array(itemSchema),
    meta: z.object({
      total: z.number().int(),
      page: z.number().int(),
      limit: z.number().int(),
      totalPages: z.number().int(),
    }),
  });

export const LocaleSchema = z.enum(['en', 'ru']);

export const LocalizedContentSchema = z.object({
  en: z.string(),
  ru: z.string(),
});

export const TimestampsSchema = z.object({
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const SortOrderSchema = z.enum(['asc', 'desc']);

export const ApiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.boolean(),
    data: dataSchema.optional(),
    error: z
      .object({
        code: z.string(),
        message: z.string(),
        details: z.record(z.unknown()).optional(),
      })
      .optional(),
  });

// ============================================
// Types
// ============================================

export type Uuid = z.infer<typeof UuidSchema>;
export type Pagination = z.infer<typeof PaginationSchema>;
export type Locale = z.infer<typeof LocaleSchema>;
export type LocalizedContent = z.infer<typeof LocalizedContentSchema>;
export type SortOrder = z.infer<typeof SortOrderSchema>;
