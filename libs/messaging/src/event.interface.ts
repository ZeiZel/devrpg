/**
 * Base event interface
 */
export interface BaseEvent<T = unknown> {
  type: string;
  payload: T;
  metadata: EventMetadata;
}

export interface EventMetadata {
  eventId: string;
  timestamp: Date;
  correlationId?: string;
  causationId?: string;
  userId?: string;
  service: string;
  version: string;
}

/**
 * Event handler function type
 */
export type EventHandler<T = unknown> = (event: BaseEvent<T>) => Promise<void>;

/**
 * User events
 */
export interface UserRegisteredPayload {
  userId: string;
  email: string;
  username: string;
}

export interface UserXpGainedPayload {
  userId: string;
  amount: number;
  reason: string;
  previousXp: number;
  newXp: number;
}

export interface UserLevelUpPayload {
  userId: string;
  previousLevel: number;
  newLevel: number;
  xp: number;
}

/**
 * Progress events
 */
export interface NodeCompletedPayload {
  userId: string;
  roadmapId: string;
  nodeId: string;
  xpEarned: number;
}

export interface TestPassedPayload {
  userId: string;
  testId: string;
  score: number;
  xpEarned: number;
}

/**
 * Achievement events
 */
export interface AchievementUnlockedPayload {
  userId: string;
  achievementId: string;
  achievementCode: string;
  xpReward: number;
}

/**
 * Roadmap events
 */
export interface RoadmapEventPayload {
  roadmapId: string;
  version: number;
  timestamp: Date;
  userId?: string;
}

export interface RoadmapVersionCreatedPayload extends RoadmapEventPayload {
  previousVersion: number;
  changelog?: string;
}
