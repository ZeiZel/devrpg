import { z } from 'zod';
import { UuidSchema, LocaleSchema, TimestampsSchema, PaginationSchema } from './common';

// ============================================
// Post Schemas
// ============================================

export const PostStatusSchema = z.enum(['draft', 'published', 'archived']);

export const PostSchema = z
  .object({
    id: UuidSchema,
    authorId: UuidSchema,
    locale: LocaleSchema,
    title: z.string(),
    slug: z.string(),
    content: z.string(),
    excerpt: z.string().optional(),
    coverImageUrl: z.string().url().optional(),
    status: PostStatusSchema,
    tags: z.array(z.string()),
    viewCount: z.number().int().min(0),
    likeCount: z.number().int().min(0),
    commentCount: z.number().int().min(0),
    roadmapId: UuidSchema.optional(),
    nodeId: z.string().optional(),
    publishedAt: z.coerce.date().nullable(),
  })
  .merge(TimestampsSchema);

export const PostSummarySchema = PostSchema.omit({
  content: true,
});

export const PostWithAuthorSchema = PostSchema.extend({
  author: z.object({
    id: UuidSchema,
    username: z.string(),
    avatarUrl: z.string().url().nullable(),
  }),
});

export const CreatePostRequestSchema = z.object({
  locale: LocaleSchema,
  title: z.string().min(5).max(200),
  content: z.string().min(50),
  excerpt: z.string().max(500).optional(),
  coverImageUrl: z.string().url().optional(),
  tags: z.array(z.string().max(50)).max(10).optional(),
  roadmapId: UuidSchema.optional(),
  nodeId: z.string().optional(),
  status: PostStatusSchema.optional(),
});

export const UpdatePostRequestSchema = CreatePostRequestSchema.partial();

// ============================================
// Comment Schemas
// ============================================

export const CommentSchema = z
  .object({
    id: UuidSchema,
    postId: UuidSchema,
    userId: UuidSchema,
    parentId: UuidSchema.optional(),
    content: z.string(),
    likeCount: z.number().int().min(0),
    isEdited: z.boolean(),
  })
  .merge(TimestampsSchema);

export const CommentWithUserSchema = CommentSchema.extend({
  user: z.object({
    id: UuidSchema,
    username: z.string(),
    avatarUrl: z.string().url().nullable(),
    level: z.number().int(),
  }),
  replies: z.array(z.lazy(() => CommentWithUserSchema)).optional(),
});

export const CreateCommentRequestSchema = z.object({
  postId: UuidSchema,
  parentId: UuidSchema.optional(),
  content: z.string().min(1).max(2000),
});

export const UpdateCommentRequestSchema = z.object({
  content: z.string().min(1).max(2000),
});

// ============================================
// List Queries
// ============================================

export const ListPostsQuerySchema = PaginationSchema.extend({
  locale: LocaleSchema.optional(),
  status: PostStatusSchema.optional(),
  authorId: UuidSchema.optional(),
  roadmapId: UuidSchema.optional(),
  nodeId: z.string().optional(),
  tag: z.string().optional(),
  search: z.string().optional(),
  sortBy: z.enum(['createdAt', 'viewCount', 'likeCount', 'commentCount']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

// ============================================
// Like Schemas
// ============================================

export const LikeTargetSchema = z.enum(['post', 'comment']);

export const ToggleLikeRequestSchema = z.object({
  targetType: LikeTargetSchema,
  targetId: UuidSchema,
});

export const LikeResponseSchema = z.object({
  isLiked: z.boolean(),
  likeCount: z.number().int(),
});

// ============================================
// Types
// ============================================

export type PostStatus = z.infer<typeof PostStatusSchema>;
export type Post = z.infer<typeof PostSchema>;
export type PostSummary = z.infer<typeof PostSummarySchema>;
export type PostWithAuthor = z.infer<typeof PostWithAuthorSchema>;
export type CreatePostRequest = z.infer<typeof CreatePostRequestSchema>;
export type UpdatePostRequest = z.infer<typeof UpdatePostRequestSchema>;
export type Comment = z.infer<typeof CommentSchema>;
export type CommentWithUser = z.infer<typeof CommentWithUserSchema>;
export type CreateCommentRequest = z.infer<typeof CreateCommentRequestSchema>;
export type UpdateCommentRequest = z.infer<typeof UpdateCommentRequestSchema>;
export type ListPostsQuery = z.infer<typeof ListPostsQuerySchema>;
export type LikeTarget = z.infer<typeof LikeTargetSchema>;
export type ToggleLikeRequest = z.infer<typeof ToggleLikeRequestSchema>;
export type LikeResponse = z.infer<typeof LikeResponseSchema>;
