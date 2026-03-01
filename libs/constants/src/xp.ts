// XP and Level System Constants

/**
 * XP required to reach each level
 * Level 1: 0 XP (starting)
 * Level N: calculated with formula
 */
export const LEVEL_XP_REQUIREMENTS = {
  1: 0,
  2: 100,
  3: 250,
  4: 450,
  5: 700,
  6: 1000,
  7: 1400,
  8: 1900,
  9: 2500,
  10: 3200,
  // After level 10, use formula
} as const;

export const MAX_LEVEL = 100;

/**
 * Calculate XP required for a given level
 * Uses polynomial growth after level 10
 */
export function getXpForLevel(level: number): number {
  if (level <= 10) {
    return LEVEL_XP_REQUIREMENTS[level as keyof typeof LEVEL_XP_REQUIREMENTS] ?? 0;
  }
  // Formula: base + (level-10)^2 * multiplier
  const baseXp = LEVEL_XP_REQUIREMENTS[10];
  return Math.floor(baseXp + Math.pow(level - 10, 2.2) * 150);
}

/**
 * Calculate level from total XP
 */
export function getLevelFromXp(totalXp: number): number {
  let level = 1;
  while (level < MAX_LEVEL && totalXp >= getXpForLevel(level + 1)) {
    level++;
  }
  return level;
}

// XP Rewards
export const XP_REWARDS = {
  // Roadmap progress
  NODE_COMPLETED: 10,
  MODULE_COMPLETED: 50,
  GROUP_COMPLETED: 100,
  ROADMAP_COMPLETED: 500,

  // Tests
  TEST_PASSED_BASE: 25,
  TEST_PERFECT_SCORE_BONUS: 10,
  TEST_FIRST_TRY_BONUS: 15,

  // Content
  POST_CREATED: 20,
  POST_LIKED: 2,
  COMMENT_CREATED: 5,
  COMMENT_LIKED: 1,

  // Social
  DAILY_LOGIN: 5,
  STREAK_BONUS_PER_DAY: 2,
  MAX_STREAK_BONUS: 50,
} as const;

export type XpRewardType = keyof typeof XP_REWARDS;
