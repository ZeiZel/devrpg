import { z } from 'zod';
import { UuidSchema, LocalizedContentSchema, TimestampsSchema } from './common';

// ============================================
// Test Question Schemas
// ============================================

export const QuestionTypeSchema = z.enum([
  'single_choice',
  'multiple_choice',
  'true_false',
  'code_completion',
]);

export const QuestionOptionSchema = z.object({
  id: z.string(),
  locale: LocalizedContentSchema,
  isCorrect: z.boolean(),
});

export const QuestionSchema = z.object({
  id: z.string(),
  type: QuestionTypeSchema,
  locale: z.object({
    en: z.object({
      text: z.string(),
      explanation: z.string().optional(),
      codeSnippet: z.string().optional(),
    }),
    ru: z.object({
      text: z.string(),
      explanation: z.string().optional(),
      codeSnippet: z.string().optional(),
    }),
  }),
  options: z.array(QuestionOptionSchema),
  points: z.number().int().min(1).default(1),
  timeLimit: z.number().int().min(10).optional(),
});

// ============================================
// Test Schemas
// ============================================

export const TestSchema = z
  .object({
    id: UuidSchema,
    nodeId: z.string(),
    roadmapId: UuidSchema,
    locale: z.object({
      en: z.object({
        title: z.string(),
        description: z.string().optional(),
      }),
      ru: z.object({
        title: z.string(),
        description: z.string().optional(),
      }),
    }),
    questions: z.array(QuestionSchema),
    passingScore: z.number().int().min(0).max(100),
    timeLimit: z.number().int().min(60).optional(),
    maxAttempts: z.number().int().min(1).optional(),
    xpReward: z.number().int().min(0),
  })
  .merge(TimestampsSchema);

export const TestSummarySchema = z.object({
  id: UuidSchema,
  nodeId: z.string(),
  title: z.string(),
  description: z.string().optional(),
  questionCount: z.number().int(),
  passingScore: z.number().int(),
  timeLimit: z.number().int().optional(),
  xpReward: z.number().int(),
  userAttempts: z.number().int().optional(),
  bestScore: z.number().int().optional(),
  isPassed: z.boolean().optional(),
});

// ============================================
// Test Attempt Schemas
// ============================================

export const TestAnswerSchema = z.object({
  questionId: z.string(),
  selectedOptionIds: z.array(z.string()),
  timeSpent: z.number().int().optional(),
});

export const SubmitTestRequestSchema = z.object({
  testId: UuidSchema,
  answers: z.array(TestAnswerSchema),
  totalTime: z.number().int(),
});

export const TestResultSchema = z.object({
  attemptId: UuidSchema,
  testId: UuidSchema,
  userId: UuidSchema,
  score: z.number().int().min(0).max(100),
  correctAnswers: z.number().int(),
  totalQuestions: z.number().int(),
  isPassed: z.boolean(),
  xpEarned: z.number().int(),
  timeSpent: z.number().int(),
  completedAt: z.coerce.date(),
  answers: z.array(
    TestAnswerSchema.extend({
      isCorrect: z.boolean(),
      correctOptionIds: z.array(z.string()),
    }),
  ),
});

export const TestAttemptSchema = z
  .object({
    id: UuidSchema,
    testId: UuidSchema,
    userId: UuidSchema,
    score: z.number().int(),
    isPassed: z.boolean(),
    xpEarned: z.number().int(),
    timeSpent: z.number().int(),
  })
  .merge(TimestampsSchema);

// ============================================
// Admin Schemas
// ============================================

export const CreateTestRequestSchema = z.object({
  nodeId: z.string(),
  roadmapId: UuidSchema,
  locale: z.object({
    en: z.object({
      title: z.string(),
      description: z.string().optional(),
    }),
    ru: z.object({
      title: z.string(),
      description: z.string().optional(),
    }),
  }),
  questions: z.array(QuestionSchema),
  passingScore: z.number().int().min(0).max(100),
  timeLimit: z.number().int().min(60).optional(),
  maxAttempts: z.number().int().min(1).optional(),
  xpReward: z.number().int().min(0),
});

export const UpdateTestRequestSchema = CreateTestRequestSchema.partial();

// ============================================
// Types
// ============================================

export type QuestionType = z.infer<typeof QuestionTypeSchema>;
export type QuestionOption = z.infer<typeof QuestionOptionSchema>;
export type Question = z.infer<typeof QuestionSchema>;
export type Test = z.infer<typeof TestSchema>;
export type TestSummary = z.infer<typeof TestSummarySchema>;
export type TestAnswer = z.infer<typeof TestAnswerSchema>;
export type SubmitTestRequest = z.infer<typeof SubmitTestRequestSchema>;
export type TestResult = z.infer<typeof TestResultSchema>;
export type TestAttempt = z.infer<typeof TestAttemptSchema>;
export type CreateTestRequest = z.infer<typeof CreateTestRequestSchema>;
export type UpdateTestRequest = z.infer<typeof UpdateTestRequestSchema>;
