import { z } from 'zod';
import { UuidSchema, LocalizedContentSchema, TimestampsSchema, PaginationSchema } from './common';

// ============================================
// Roadmap Enums
// ============================================

export const RoadmapTypeSchema = z.enum([
  'frontend',
  'backend',
  'fullstack',
  'devops',
  'mobile',
  'data',
  'security',
  'custom',
]);

export const RoadmapNodeTypeSchema = z.enum([
  'topic',
  'subtopic',
  'resource',
  'checkpoint',
  'branch_point',
]);

export const NodeProgressStatusSchema = z.enum([
  'not_started',
  'in_progress',
  'completed',
  'skipped',
]);

// ============================================
// Roadmap Node Schema
// ============================================

export const NodeContentSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  resources: z
    .array(
      z.object({
        type: z.enum(['article', 'video', 'course', 'book', 'tool', 'other']),
        title: z.string(),
        url: z.string().url(),
        isFree: z.boolean().default(true),
      }),
    )
    .optional(),
});

export const RoadmapNodeSchemaDefinition = z.object({
  id: z.string(),
  groupId: z.string(),
  moduleId: z.string().optional(),
  parentId: z.string().optional(),
  type: RoadmapNodeTypeSchema,
  dependencies: z.array(z.string()),
  testId: UuidSchema.optional(),
  branchKey: z.string().optional(),
  isDeprecated: z.boolean().optional(),
  locale: z.object({
    en: NodeContentSchema,
    ru: NodeContentSchema,
  }),
  order: z.number().int().optional(),
});

// ============================================
// Branch Configuration
// ============================================

export const BranchConfigSchema = z.object({
  key: z.string(),
  options: z.array(z.string()),
  affectsNodes: z.array(z.string()),
  locale: z.object({
    en: z.object({
      label: z.string(),
      description: z.string().optional(),
    }),
    ru: z.object({
      label: z.string(),
      description: z.string().optional(),
    }),
  }),
});

// ============================================
// Roadmap Group & Module
// ============================================

export const RoadmapGroupSchema = z.object({
  id: z.string(),
  order: z.number().int(),
  locale: LocalizedContentSchema,
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

export const RoadmapModuleSchema = z.object({
  id: z.string(),
  groupId: z.string(),
  order: z.number().int(),
  locale: LocalizedContentSchema,
});

// ============================================
// Full Roadmap Schema (JSON structure)
// ============================================

export const RoadmapSchemaDefinition = z.object({
  id: UuidSchema,
  type: RoadmapTypeSchema,
  version: z.number().int().min(1),
  locale: z.object({
    en: z.object({
      title: z.string(),
      description: z.string(),
    }),
    ru: z.object({
      title: z.string(),
      description: z.string(),
    }),
  }),
  groups: z.array(RoadmapGroupSchema),
  modules: z.array(RoadmapModuleSchema),
  nodes: z.array(RoadmapNodeSchemaDefinition),
  branches: z.array(BranchConfigSchema),
});

// ============================================
// API Schemas
// ============================================

export const RoadmapSummarySchema = z
  .object({
    id: UuidSchema,
    type: RoadmapTypeSchema,
    version: z.number().int(),
    title: z.string(),
    description: z.string(),
    totalNodes: z.number().int(),
    isPublished: z.boolean(),
    isDeprecated: z.boolean(),
  })
  .merge(TimestampsSchema);

export const RoadmapDetailSchema = RoadmapSummarySchema.extend({
  schema: RoadmapSchemaDefinition,
});

export const CreateRoadmapRequestSchema = z.object({
  schema: RoadmapSchemaDefinition,
  isPublished: z.boolean().default(false),
});

export const UpdateRoadmapRequestSchema = z.object({
  schema: RoadmapSchemaDefinition.partial(),
  isPublished: z.boolean().optional(),
});

export const RoadmapVersionSchema = z
  .object({
    id: UuidSchema,
    roadmapId: UuidSchema,
    version: z.number().int(),
    schema: RoadmapSchemaDefinition,
    changelog: z.string().optional(),
  })
  .merge(TimestampsSchema);

// ============================================
// User Progress
// ============================================

export const UserProgressSchema = z.object({
  userId: UuidSchema,
  roadmapId: UuidSchema,
  roadmapVersionId: UuidSchema,
  nodeId: z.string(),
  status: NodeProgressStatusSchema,
  completedAt: z.coerce.date().nullable(),
  notes: z.string().optional(),
});

export const UpdateProgressRequestSchema = z.object({
  nodeId: z.string(),
  status: NodeProgressStatusSchema,
  notes: z.string().optional(),
});

export const UserRoadmapProgressSchema = z.object({
  roadmapId: UuidSchema,
  totalNodes: z.number().int(),
  completedNodes: z.number().int(),
  inProgressNodes: z.number().int(),
  skippedNodes: z.number().int(),
  progressPercent: z.number().min(0).max(100),
  selectedBranches: z.record(z.string()),
  nodeProgress: z.array(UserProgressSchema),
});

// ============================================
// User Custom Roadmaps
// ============================================

export const UserRoadmapSchema = z
  .object({
    id: UuidSchema,
    userId: UuidSchema,
    baseRoadmapId: UuidSchema.optional(),
    title: z.string(),
    description: z.string().optional(),
    schema: RoadmapSchemaDefinition,
    isPublic: z.boolean().default(false),
  })
  .merge(TimestampsSchema);

export const CreateUserRoadmapRequestSchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().max(500).optional(),
  baseRoadmapId: UuidSchema.optional(),
  schema: RoadmapSchemaDefinition,
  isPublic: z.boolean().default(false),
});

// ============================================
// List Queries
// ============================================

export const ListRoadmapsQuerySchema = PaginationSchema.extend({
  type: RoadmapTypeSchema.optional(),
  search: z.string().optional(),
  isPublished: z.boolean().optional(),
});

// ============================================
// Types
// ============================================

export type RoadmapType = z.infer<typeof RoadmapTypeSchema>;
export type RoadmapNodeType = z.infer<typeof RoadmapNodeTypeSchema>;
export type NodeProgressStatus = z.infer<typeof NodeProgressStatusSchema>;
export type NodeContent = z.infer<typeof NodeContentSchema>;
export type RoadmapNodeSchema = z.infer<typeof RoadmapNodeSchemaDefinition>;
export type BranchConfig = z.infer<typeof BranchConfigSchema>;
export type RoadmapGroup = z.infer<typeof RoadmapGroupSchema>;
export type RoadmapModule = z.infer<typeof RoadmapModuleSchema>;
export type RoadmapSchema = z.infer<typeof RoadmapSchemaDefinition>;
export type RoadmapSummary = z.infer<typeof RoadmapSummarySchema>;
export type RoadmapDetail = z.infer<typeof RoadmapDetailSchema>;
export type CreateRoadmapRequest = z.infer<typeof CreateRoadmapRequestSchema>;
export type UpdateRoadmapRequest = z.infer<typeof UpdateRoadmapRequestSchema>;
export type RoadmapVersion = z.infer<typeof RoadmapVersionSchema>;
export type UserProgress = z.infer<typeof UserProgressSchema>;
export type UpdateProgressRequest = z.infer<typeof UpdateProgressRequestSchema>;
export type UserRoadmapProgress = z.infer<typeof UserRoadmapProgressSchema>;
export type UserRoadmap = z.infer<typeof UserRoadmapSchema>;
export type CreateUserRoadmapRequest = z.infer<typeof CreateUserRoadmapRequestSchema>;
export type ListRoadmapsQuery = z.infer<typeof ListRoadmapsQuerySchema>;
