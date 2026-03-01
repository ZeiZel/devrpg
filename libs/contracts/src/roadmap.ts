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
// Validation Utilities
// ============================================

export interface RoadmapValidationError {
  path: string;
  message: string;
  code: string;
}

export interface RoadmapValidationResult {
  success: boolean;
  errors: RoadmapValidationError[];
}

/**
 * Validates referential integrity within a roadmap schema.
 * Checks that all references (groupId, moduleId, parentId, dependencies, branchKey) point to valid entities.
 */
export function validateRoadmapIntegrity(schema: RoadmapSchema): RoadmapValidationResult {
  const errors: RoadmapValidationError[] = [];

  // Build lookup sets for validation
  const groupIds = new Set(schema.groups.map((g) => g.id));
  const moduleIds = new Set(schema.modules.map((m) => m.id));
  const nodeIds = new Set(schema.nodes.map((n) => n.id));
  const branchKeys = new Set(schema.branches.map((b) => b.key));

  // Validate modules reference valid groups
  for (const module of schema.modules) {
    if (!groupIds.has(module.groupId)) {
      errors.push({
        path: `modules[${module.id}].groupId`,
        message: `Module "${module.id}" references non-existent group "${module.groupId}"`,
        code: 'INVALID_GROUP_REFERENCE',
      });
    }
  }

  // Validate nodes
  for (const node of schema.nodes) {
    // Check groupId reference
    if (!groupIds.has(node.groupId)) {
      errors.push({
        path: `nodes[${node.id}].groupId`,
        message: `Node "${node.id}" references non-existent group "${node.groupId}"`,
        code: 'INVALID_GROUP_REFERENCE',
      });
    }

    // Check moduleId reference (if provided)
    if (node.moduleId && !moduleIds.has(node.moduleId)) {
      errors.push({
        path: `nodes[${node.id}].moduleId`,
        message: `Node "${node.id}" references non-existent module "${node.moduleId}"`,
        code: 'INVALID_MODULE_REFERENCE',
      });
    }

    // Check parentId reference (if provided)
    if (node.parentId && !nodeIds.has(node.parentId)) {
      errors.push({
        path: `nodes[${node.id}].parentId`,
        message: `Node "${node.id}" references non-existent parent node "${node.parentId}"`,
        code: 'INVALID_PARENT_REFERENCE',
      });
    }

    // Check for self-reference in parentId
    if (node.parentId === node.id) {
      errors.push({
        path: `nodes[${node.id}].parentId`,
        message: `Node "${node.id}" cannot reference itself as parent`,
        code: 'SELF_REFERENCE',
      });
    }

    // Check dependencies references
    for (const depId of node.dependencies) {
      if (!nodeIds.has(depId)) {
        errors.push({
          path: `nodes[${node.id}].dependencies`,
          message: `Node "${node.id}" depends on non-existent node "${depId}"`,
          code: 'INVALID_DEPENDENCY_REFERENCE',
        });
      }
      // Check for self-dependency
      if (depId === node.id) {
        errors.push({
          path: `nodes[${node.id}].dependencies`,
          message: `Node "${node.id}" cannot depend on itself`,
          code: 'SELF_DEPENDENCY',
        });
      }
    }

    // Check branchKey reference (if provided)
    if (node.branchKey && !branchKeys.has(node.branchKey)) {
      errors.push({
        path: `nodes[${node.id}].branchKey`,
        message: `Node "${node.id}" references non-existent branch "${node.branchKey}"`,
        code: 'INVALID_BRANCH_REFERENCE',
      });
    }
  }

  // Validate branches
  for (const branch of schema.branches) {
    // Check affectsNodes references
    for (const nodeId of branch.affectsNodes) {
      if (!nodeIds.has(nodeId)) {
        errors.push({
          path: `branches[${branch.key}].affectsNodes`,
          message: `Branch "${branch.key}" affects non-existent node "${nodeId}"`,
          code: 'INVALID_AFFECTED_NODE_REFERENCE',
        });
      }
    }
  }

  // Check for unique IDs
  const duplicateGroups = findDuplicates(schema.groups.map((g) => g.id));
  for (const id of duplicateGroups) {
    errors.push({
      path: 'groups',
      message: `Duplicate group ID: "${id}"`,
      code: 'DUPLICATE_GROUP_ID',
    });
  }

  const duplicateModules = findDuplicates(schema.modules.map((m) => m.id));
  for (const id of duplicateModules) {
    errors.push({
      path: 'modules',
      message: `Duplicate module ID: "${id}"`,
      code: 'DUPLICATE_MODULE_ID',
    });
  }

  const duplicateNodes = findDuplicates(schema.nodes.map((n) => n.id));
  for (const id of duplicateNodes) {
    errors.push({
      path: 'nodes',
      message: `Duplicate node ID: "${id}"`,
      code: 'DUPLICATE_NODE_ID',
    });
  }

  const duplicateBranches = findDuplicates(schema.branches.map((b) => b.key));
  for (const key of duplicateBranches) {
    errors.push({
      path: 'branches',
      message: `Duplicate branch key: "${key}"`,
      code: 'DUPLICATE_BRANCH_KEY',
    });
  }

  // Check for circular dependencies
  const circularDeps = detectCircularDependencies(schema.nodes);
  for (const cycle of circularDeps) {
    errors.push({
      path: 'nodes',
      message: `Circular dependency detected: ${cycle.join(' -> ')}`,
      code: 'CIRCULAR_DEPENDENCY',
    });
  }

  return {
    success: errors.length === 0,
    errors,
  };
}

function findDuplicates(items: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const item of items) {
    if (seen.has(item)) {
      duplicates.add(item);
    }
    seen.add(item);
  }
  return Array.from(duplicates);
}

function detectCircularDependencies(nodes: RoadmapNodeSchema[]): string[][] {
  const cycles: string[][] = [];
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const visited = new Set<string>();
  const recursionStack = new Set<string>();

  function dfs(nodeId: string, path: string[]): boolean {
    if (recursionStack.has(nodeId)) {
      // Found a cycle
      const cycleStart = path.indexOf(nodeId);
      cycles.push([...path.slice(cycleStart), nodeId]);
      return true;
    }

    if (visited.has(nodeId)) {
      return false;
    }

    const node = nodeMap.get(nodeId);
    if (!node) return false;

    visited.add(nodeId);
    recursionStack.add(nodeId);
    path.push(nodeId);

    for (const depId of node.dependencies) {
      dfs(depId, path);
    }

    path.pop();
    recursionStack.delete(nodeId);
    return false;
  }

  for (const node of nodes) {
    if (!visited.has(node.id)) {
      dfs(node.id, []);
    }
  }

  return cycles;
}

/**
 * Validates a complete roadmap schema including Zod parsing and referential integrity.
 * Use this function to validate incoming roadmap data.
 */
export function validateRoadmapSchema(data: unknown): {
  success: boolean;
  data?: RoadmapSchema;
  errors: RoadmapValidationError[];
} {
  // First, validate the structure with Zod
  const parseResult = RoadmapSchemaDefinition.safeParse(data);

  if (!parseResult.success) {
    return {
      success: false,
      errors: parseResult.error.issues.map((err) => ({
        path: err.path.join('.'),
        message: err.message,
        code: 'SCHEMA_VALIDATION_ERROR',
      })),
    };
  }

  // Then, validate referential integrity
  const integrityResult = validateRoadmapIntegrity(parseResult.data);

  if (!integrityResult.success) {
    return {
      success: false,
      errors: integrityResult.errors,
    };
  }

  return {
    success: true,
    data: parseResult.data,
    errors: [],
  };
}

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

export const UpdateUserRoadmapRequestSchema = z.object({
  title: z.string().min(3).max(100).optional(),
  description: z.string().max(500).optional(),
  schema: RoadmapSchemaDefinition.optional(),
  isPublic: z.boolean().optional(),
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
export type UpdateUserRoadmapRequest = z.infer<typeof UpdateUserRoadmapRequestSchema>;
export type ListRoadmapsQuery = z.infer<typeof ListRoadmapsQuerySchema>;
