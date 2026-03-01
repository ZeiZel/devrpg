// RabbitMQ Event Names and Routing Keys

export const EXCHANGES = {
  EVENTS: 'devrpg.events',
  COMMANDS: 'devrpg.commands',
  DEAD_LETTER: 'devrpg.dlx',
} as const;

export const QUEUES = {
  // Auth service
  AUTH_EVENTS: 'auth.events',
  AUTH_COMMANDS: 'auth.commands',

  // API service
  API_EVENTS: 'api.events',
  API_COMMANDS: 'api.commands',

  // Chat service
  CHAT_EVENTS: 'chat.events',
  CHAT_COMMANDS: 'chat.commands',

  // Notifications
  NOTIFICATIONS: 'notifications',
  EMAILS: 'emails',

  // Analytics
  ANALYTICS: 'analytics',
} as const;

// Event Types
export const EVENTS = {
  // User events
  USER_REGISTERED: 'user.registered',
  USER_LOGIN: 'user.login',
  USER_LOGOUT: 'user.logout',
  USER_UPDATED: 'user.updated',
  USER_DELETED: 'user.deleted',
  USER_XP_GAINED: 'user.xp_gained',
  USER_LEVEL_UP: 'user.level_up',

  // Roadmap events
  ROADMAP_CREATED: 'roadmap.created',
  ROADMAP_UPDATED: 'roadmap.updated',
  ROADMAP_PUBLISHED: 'roadmap.published',
  ROADMAP_DEPRECATED: 'roadmap.deprecated',
  ROADMAP_VERSION_CREATED: 'roadmap.version_created',

  // Progress events
  NODE_STARTED: 'progress.node_started',
  NODE_COMPLETED: 'progress.node_completed',
  MODULE_COMPLETED: 'progress.module_completed',
  ROADMAP_COMPLETED: 'progress.roadmap_completed',

  // Test events
  TEST_STARTED: 'test.started',
  TEST_SUBMITTED: 'test.submitted',
  TEST_PASSED: 'test.passed',
  TEST_FAILED: 'test.failed',

  // Content events
  POST_CREATED: 'post.created',
  POST_UPDATED: 'post.updated',
  POST_PUBLISHED: 'post.published',
  POST_DELETED: 'post.deleted',
  COMMENT_CREATED: 'comment.created',
  COMMENT_DELETED: 'comment.deleted',

  // Chat events
  ROOM_CREATED: 'chat.room_created',
  MESSAGE_SENT: 'chat.message_sent',
  MESSAGE_READ: 'chat.message_read',

  // Achievement events
  ACHIEVEMENT_UNLOCKED: 'achievement.unlocked',
} as const;

export type EventType = (typeof EVENTS)[keyof typeof EVENTS];
export type QueueName = (typeof QUEUES)[keyof typeof QUEUES];
export type ExchangeName = (typeof EXCHANGES)[keyof typeof EXCHANGES];
