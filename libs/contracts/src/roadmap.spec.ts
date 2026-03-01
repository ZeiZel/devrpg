import { describe, expect, test } from 'bun:test';
import {
  RoadmapSchemaDefinition,
  validateRoadmapSchema,
  validateRoadmapIntegrity,
  type RoadmapSchema,
} from './roadmap';

describe('RoadmapSchemaDefinition', () => {
  const validRoadmap: RoadmapSchema = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    type: 'frontend',
    version: 1,
    locale: {
      en: { title: 'Frontend Roadmap', description: 'Learn frontend development' },
      ru: { title: 'Фронтенд Роадмап', description: 'Изучите фронтенд разработку' },
    },
    groups: [
      { id: 'group-1', order: 1, locale: { en: 'Basics', ru: 'Основы' } },
    ],
    modules: [
      { id: 'module-1', groupId: 'group-1', order: 1, locale: { en: 'HTML', ru: 'HTML' } },
    ],
    nodes: [
      {
        id: 'node-1',
        groupId: 'group-1',
        moduleId: 'module-1',
        type: 'topic',
        dependencies: [],
        locale: {
          en: { title: 'HTML Basics' },
          ru: { title: 'Основы HTML' },
        },
      },
      {
        id: 'node-2',
        groupId: 'group-1',
        moduleId: 'module-1',
        type: 'topic',
        dependencies: ['node-1'],
        locale: {
          en: { title: 'HTML Forms' },
          ru: { title: 'HTML Формы' },
        },
      },
    ],
    branches: [],
  };

  test('should validate a valid roadmap schema', () => {
    const result = RoadmapSchemaDefinition.safeParse(validRoadmap);
    expect(result.success).toBe(true);
  });

  test('should reject invalid roadmap type', () => {
    const invalidRoadmap = {
      ...validRoadmap,
      type: 'invalid-type',
    };
    const result = RoadmapSchemaDefinition.safeParse(invalidRoadmap);
    expect(result.success).toBe(false);
  });

  test('should reject invalid UUID', () => {
    const invalidRoadmap = {
      ...validRoadmap,
      id: 'not-a-uuid',
    };
    const result = RoadmapSchemaDefinition.safeParse(invalidRoadmap);
    expect(result.success).toBe(false);
  });

  test('should reject negative version', () => {
    const invalidRoadmap = {
      ...validRoadmap,
      version: 0,
    };
    const result = RoadmapSchemaDefinition.safeParse(invalidRoadmap);
    expect(result.success).toBe(false);
  });
});

describe('validateRoadmapIntegrity', () => {
  const validRoadmap: RoadmapSchema = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    type: 'frontend',
    version: 1,
    locale: {
      en: { title: 'Frontend Roadmap', description: 'Learn frontend' },
      ru: { title: 'Фронтенд Роадмап', description: 'Изучите фронтенд' },
    },
    groups: [{ id: 'group-1', order: 1, locale: { en: 'Basics', ru: 'Основы' } }],
    modules: [{ id: 'module-1', groupId: 'group-1', order: 1, locale: { en: 'HTML', ru: 'HTML' } }],
    nodes: [
      {
        id: 'node-1',
        groupId: 'group-1',
        moduleId: 'module-1',
        type: 'topic',
        dependencies: [],
        locale: { en: { title: 'Node 1' }, ru: { title: 'Узел 1' } },
      },
    ],
    branches: [],
  };

  test('should pass for valid roadmap', () => {
    const result = validateRoadmapIntegrity(validRoadmap);
    expect(result.success).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  test('should detect invalid group reference in module', () => {
    const invalidRoadmap: RoadmapSchema = {
      ...validRoadmap,
      modules: [{ id: 'module-1', groupId: 'non-existent-group', order: 1, locale: { en: 'HTML', ru: 'HTML' } }],
    };
    const result = validateRoadmapIntegrity(invalidRoadmap);
    expect(result.success).toBe(false);
    expect(result.errors.some((e) => e.code === 'INVALID_GROUP_REFERENCE')).toBe(true);
  });

  test('should detect invalid group reference in node', () => {
    const invalidRoadmap: RoadmapSchema = {
      ...validRoadmap,
      nodes: [
        {
          id: 'node-1',
          groupId: 'non-existent-group',
          type: 'topic',
          dependencies: [],
          locale: { en: { title: 'Node 1' }, ru: { title: 'Узел 1' } },
        },
      ],
    };
    const result = validateRoadmapIntegrity(invalidRoadmap);
    expect(result.success).toBe(false);
    expect(result.errors.some((e) => e.code === 'INVALID_GROUP_REFERENCE')).toBe(true);
  });

  test('should detect invalid module reference in node', () => {
    const invalidRoadmap: RoadmapSchema = {
      ...validRoadmap,
      nodes: [
        {
          id: 'node-1',
          groupId: 'group-1',
          moduleId: 'non-existent-module',
          type: 'topic',
          dependencies: [],
          locale: { en: { title: 'Node 1' }, ru: { title: 'Узел 1' } },
        },
      ],
    };
    const result = validateRoadmapIntegrity(invalidRoadmap);
    expect(result.success).toBe(false);
    expect(result.errors.some((e) => e.code === 'INVALID_MODULE_REFERENCE')).toBe(true);
  });

  test('should detect invalid parent reference in node', () => {
    const invalidRoadmap: RoadmapSchema = {
      ...validRoadmap,
      nodes: [
        {
          id: 'node-1',
          groupId: 'group-1',
          parentId: 'non-existent-parent',
          type: 'topic',
          dependencies: [],
          locale: { en: { title: 'Node 1' }, ru: { title: 'Узел 1' } },
        },
      ],
    };
    const result = validateRoadmapIntegrity(invalidRoadmap);
    expect(result.success).toBe(false);
    expect(result.errors.some((e) => e.code === 'INVALID_PARENT_REFERENCE')).toBe(true);
  });

  test('should detect self-reference in parentId', () => {
    const invalidRoadmap: RoadmapSchema = {
      ...validRoadmap,
      nodes: [
        {
          id: 'node-1',
          groupId: 'group-1',
          parentId: 'node-1',
          type: 'topic',
          dependencies: [],
          locale: { en: { title: 'Node 1' }, ru: { title: 'Узел 1' } },
        },
      ],
    };
    const result = validateRoadmapIntegrity(invalidRoadmap);
    expect(result.success).toBe(false);
    expect(result.errors.some((e) => e.code === 'SELF_REFERENCE')).toBe(true);
  });

  test('should detect invalid dependency reference', () => {
    const invalidRoadmap: RoadmapSchema = {
      ...validRoadmap,
      nodes: [
        {
          id: 'node-1',
          groupId: 'group-1',
          type: 'topic',
          dependencies: ['non-existent-node'],
          locale: { en: { title: 'Node 1' }, ru: { title: 'Узел 1' } },
        },
      ],
    };
    const result = validateRoadmapIntegrity(invalidRoadmap);
    expect(result.success).toBe(false);
    expect(result.errors.some((e) => e.code === 'INVALID_DEPENDENCY_REFERENCE')).toBe(true);
  });

  test('should detect self-dependency', () => {
    const invalidRoadmap: RoadmapSchema = {
      ...validRoadmap,
      nodes: [
        {
          id: 'node-1',
          groupId: 'group-1',
          type: 'topic',
          dependencies: ['node-1'],
          locale: { en: { title: 'Node 1' }, ru: { title: 'Узел 1' } },
        },
      ],
    };
    const result = validateRoadmapIntegrity(invalidRoadmap);
    expect(result.success).toBe(false);
    expect(result.errors.some((e) => e.code === 'SELF_DEPENDENCY')).toBe(true);
  });

  test('should detect duplicate group IDs', () => {
    const invalidRoadmap: RoadmapSchema = {
      ...validRoadmap,
      groups: [
        { id: 'group-1', order: 1, locale: { en: 'Basics', ru: 'Основы' } },
        { id: 'group-1', order: 2, locale: { en: 'Advanced', ru: 'Продвинутый' } },
      ],
    };
    const result = validateRoadmapIntegrity(invalidRoadmap);
    expect(result.success).toBe(false);
    expect(result.errors.some((e) => e.code === 'DUPLICATE_GROUP_ID')).toBe(true);
  });

  test('should detect duplicate node IDs', () => {
    const invalidRoadmap: RoadmapSchema = {
      ...validRoadmap,
      nodes: [
        {
          id: 'node-1',
          groupId: 'group-1',
          type: 'topic',
          dependencies: [],
          locale: { en: { title: 'Node 1' }, ru: { title: 'Узел 1' } },
        },
        {
          id: 'node-1',
          groupId: 'group-1',
          type: 'topic',
          dependencies: [],
          locale: { en: { title: 'Node 2' }, ru: { title: 'Узел 2' } },
        },
      ],
    };
    const result = validateRoadmapIntegrity(invalidRoadmap);
    expect(result.success).toBe(false);
    expect(result.errors.some((e) => e.code === 'DUPLICATE_NODE_ID')).toBe(true);
  });

  test('should detect circular dependencies', () => {
    const invalidRoadmap: RoadmapSchema = {
      ...validRoadmap,
      nodes: [
        {
          id: 'node-1',
          groupId: 'group-1',
          type: 'topic',
          dependencies: ['node-2'],
          locale: { en: { title: 'Node 1' }, ru: { title: 'Узел 1' } },
        },
        {
          id: 'node-2',
          groupId: 'group-1',
          type: 'topic',
          dependencies: ['node-3'],
          locale: { en: { title: 'Node 2' }, ru: { title: 'Узел 2' } },
        },
        {
          id: 'node-3',
          groupId: 'group-1',
          type: 'topic',
          dependencies: ['node-1'],
          locale: { en: { title: 'Node 3' }, ru: { title: 'Узел 3' } },
        },
      ],
    };
    const result = validateRoadmapIntegrity(invalidRoadmap);
    expect(result.success).toBe(false);
    expect(result.errors.some((e) => e.code === 'CIRCULAR_DEPENDENCY')).toBe(true);
  });
});

describe('validateRoadmapSchema', () => {
  test('should return success for valid schema', () => {
    const validRoadmap = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      type: 'frontend',
      version: 1,
      locale: {
        en: { title: 'Frontend Roadmap', description: 'Learn frontend' },
        ru: { title: 'Фронтенд Роадмап', description: 'Изучите фронтенд' },
      },
      groups: [{ id: 'group-1', order: 1, locale: { en: 'Basics', ru: 'Основы' } }],
      modules: [{ id: 'module-1', groupId: 'group-1', order: 1, locale: { en: 'HTML', ru: 'HTML' } }],
      nodes: [
        {
          id: 'node-1',
          groupId: 'group-1',
          moduleId: 'module-1',
          type: 'topic',
          dependencies: [],
          locale: { en: { title: 'Node 1' }, ru: { title: 'Узел 1' } },
        },
      ],
      branches: [],
    };

    const result = validateRoadmapSchema(validRoadmap);
    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.errors).toHaveLength(0);
  });

  test('should return errors for invalid Zod schema', () => {
    const invalidRoadmap = {
      id: 'not-a-uuid',
      type: 'frontend',
      version: 1,
      locale: {
        en: { title: 'Test', description: 'Test' },
        ru: { title: 'Test', description: 'Test' },
      },
      groups: [],
      modules: [],
      nodes: [],
      branches: [],
    };

    const result = validateRoadmapSchema(invalidRoadmap);
    expect(result.success).toBe(false);
    expect(result.errors.some((e) => e.code === 'SCHEMA_VALIDATION_ERROR')).toBe(true);
  });

  test('should return errors for valid Zod schema but invalid integrity', () => {
    const invalidRoadmap = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      type: 'frontend',
      version: 1,
      locale: {
        en: { title: 'Test', description: 'Test' },
        ru: { title: 'Test', description: 'Test' },
      },
      groups: [{ id: 'group-1', order: 1, locale: { en: 'Basics', ru: 'Основы' } }],
      modules: [{ id: 'module-1', groupId: 'non-existent-group', order: 1, locale: { en: 'HTML', ru: 'HTML' } }],
      nodes: [],
      branches: [],
    };

    const result = validateRoadmapSchema(invalidRoadmap);
    expect(result.success).toBe(false);
    expect(result.errors.some((e) => e.code === 'INVALID_GROUP_REFERENCE')).toBe(true);
  });
});
