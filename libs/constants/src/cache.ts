// Cache Keys and TTL Configuration

// Cache key prefixes
export const CACHE_KEYS = {
  // Auth
  SESSION: 'session:',
  REFRESH_TOKEN: 'refresh:',
  PASSWORD_RESET: 'pwd_reset:',
  EMAIL_VERIFICATION: 'email_verify:',

  // User
  USER: 'user:',
  USER_STATS: 'user_stats:',
  USER_PROGRESS: 'user_progress:',

  // Roadmap
  ROADMAP: 'roadmap:',
  ROADMAP_LIST: 'roadmaps:',
  ROADMAP_VERSION: 'roadmap_version:',

  // User Roadmaps
  USER_ROADMAP: 'user_roadmap:',
  USER_ROADMAPS: 'user_roadmaps:',

  // Test
  TEST: 'test:',
  TEST_ATTEMPT: 'test_attempt:',

  // Post
  POST: 'post:',
  POSTS_LIST: 'posts:',
  COMMENTS: 'comments:',

  // Chat
  CHAT_ROOM: 'chat_room:',
  CHAT_MESSAGES: 'chat_messages:',
  USER_ROOMS: 'user_rooms:',
  ONLINE_USERS: 'online_users',
  TYPING_USERS: 'typing:',

  // Leaderboard
  LEADERBOARD: 'leaderboard:',
  LEADERBOARD_USER_RANK: 'leaderboard_rank:',

  // Rate limiting
  RATE_LIMIT: 'rate_limit:',
} as const;

// TTL in seconds
export const CACHE_TTL = {
  // Auth
  SESSION: 3600, // 1 hour
  REFRESH_TOKEN: 604800, // 7 days
  PASSWORD_RESET: 3600, // 1 hour
  EMAIL_VERIFICATION: 86400, // 24 hours

  // User
  USER: 300, // 5 minutes
  USER_STATS: 60, // 1 minute
  USER_PROGRESS: 120, // 2 minutes

  // Roadmap
  ROADMAP: 600, // 10 minutes
  ROADMAP_LIST: 300, // 5 minutes
  ROADMAP_VERSION: 3600, // 1 hour (versions don't change)

  // User Roadmaps
  USER_ROADMAP: 300, // 5 minutes
  USER_ROADMAPS: 300, // 5 minutes

  // Test
  TEST: 600, // 10 minutes
  TEST_ATTEMPT: 7200, // 2 hours (during test)

  // Post
  POST: 300, // 5 minutes
  POSTS_LIST: 60, // 1 minute
  COMMENTS: 120, // 2 minutes

  // Chat
  CHAT_ROOM: 300, // 5 minutes
  CHAT_MESSAGES: 60, // 1 minute
  USER_ROOMS: 300, // 5 minutes
  ONLINE_USERS: 30, // 30 seconds
  TYPING_USERS: 5, // 5 seconds

  // Leaderboard
  LEADERBOARD: 300, // 5 minutes
  LEADERBOARD_USER_RANK: 60, // 1 minute

  // Rate limiting
  RATE_LIMIT_MINUTE: 60,
  RATE_LIMIT_HOUR: 3600,
  RATE_LIMIT_DAY: 86400,
} as const;

// Build cache key with prefix
export function buildCacheKey(prefix: string, ...parts: (string | number)[]): string {
  return prefix + parts.join(':');
}

export type CacheKeyPrefix = (typeof CACHE_KEYS)[keyof typeof CACHE_KEYS];
