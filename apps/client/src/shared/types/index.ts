// Locale is exported from ./config/i18n, re-export it here for convenience
import type { Locale } from '../config/i18n';
export type { Locale };

export interface User {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  role: 'USER' | 'MANAGER' | 'ADMIN';
  xp: number;
  level: number;
  locale: Locale;
}

export interface Roadmap {
  id: string;
  type: string;
  titleEn: string;
  titleRu: string;
  descriptionEn?: string;
  descriptionRu?: string;
  version: number;
  isPublished: boolean;
  isDeprecated: boolean;
  schema: RoadmapSchema;
}

export interface RoadmapSchema {
  groups: RoadmapGroup[];
  modules: RoadmapModule[];
  nodes: RoadmapNode[];
  branches?: BranchConfig[];
}

export interface RoadmapGroup {
  id: string;
  titleEn: string;
  titleRu: string;
  order: number;
}

export interface RoadmapModule {
  id: string;
  groupId: string;
  titleEn: string;
  titleRu: string;
  order: number;
}

export interface RoadmapNode {
  id: string;
  groupId: string;
  moduleId?: string;
  parentId?: string;
  dependencies: string[];
  testId?: string;
  branchKey?: string;
  isDeprecated?: boolean;
  deprecatedInVersion?: number;
  titleEn: string;
  titleRu: string;
  descriptionEn?: string;
  descriptionRu?: string;
}

export interface BranchConfig {
  key: string;
  options: string[];
  affectsNodes: string[];
}

export type ProgressStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED';

export interface UserProgress {
  id: string;
  userId: string;
  nodeId: string;
  roadmapVersionId?: string;
  status: ProgressStatus;
  completedAt?: string;
}

export interface Test {
  id: string;
  nodeId: string;
  titleEn: string;
  titleRu: string;
  passingScore: number;
  timeLimit?: number;
  xpReward: number;
  questions: TestQuestion[];
}

export interface TestQuestion {
  id: string;
  question: string;
  options: string[];
  type: 'single' | 'multiple';
}

export interface Post {
  id: string;
  authorId: string;
  locale: Locale;
  title: string;
  content: string;
  nodeId?: string;
  isPublished: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}
