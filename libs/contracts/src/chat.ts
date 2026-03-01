import { z } from 'zod';
import { UuidSchema, TimestampsSchema, PaginationSchema } from './common';

// ============================================
// Chat Room Schemas
// ============================================

export const ChatRoomTypeSchema = z.enum(['direct', 'group', 'support']);

export const ChatRoomSchema = z
  .object({
    id: UuidSchema,
    type: ChatRoomTypeSchema,
    name: z.string().optional(),
    description: z.string().optional(),
    avatarUrl: z.string().url().optional(),
    creatorId: UuidSchema.optional(),
    participantIds: z.array(UuidSchema),
    lastMessageAt: z.coerce.date().nullable(),
  })
  .merge(TimestampsSchema);

export const ChatRoomWithLastMessageSchema = ChatRoomSchema.extend({
  lastMessage: z
    .object({
      id: UuidSchema,
      content: z.string(),
      senderId: UuidSchema,
      senderUsername: z.string(),
      createdAt: z.coerce.date(),
    })
    .nullable(),
  unreadCount: z.number().int().min(0),
});

export const CreateGroupRoomRequestSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  participantIds: z.array(UuidSchema).min(1),
  avatarUrl: z.string().url().optional(),
});

export const CreateDirectRoomRequestSchema = z.object({
  participantId: UuidSchema,
});

// ============================================
// Chat Message Schemas
// ============================================

export const MessageTypeSchema = z.enum(['text', 'image', 'file', 'system']);

export const ChatMessageSchema = z
  .object({
    id: UuidSchema,
    roomId: UuidSchema,
    senderId: UuidSchema,
    type: MessageTypeSchema,
    content: z.string(),
    attachmentUrl: z.string().url().optional(),
    attachmentName: z.string().optional(),
    attachmentSize: z.number().int().optional(),
    replyToId: UuidSchema.optional(),
    isEdited: z.boolean(),
    isDeleted: z.boolean(),
    readByIds: z.array(UuidSchema),
  })
  .merge(TimestampsSchema);

export const ChatMessageWithSenderSchema = ChatMessageSchema.extend({
  sender: z.object({
    id: UuidSchema,
    username: z.string(),
    avatarUrl: z.string().url().nullable(),
    level: z.number().int(),
  }),
  replyTo: z
    .object({
      id: UuidSchema,
      content: z.string(),
      senderUsername: z.string(),
    })
    .nullable(),
});

export const SendMessageRequestSchema = z.object({
  roomId: UuidSchema,
  type: MessageTypeSchema.default('text'),
  content: z.string().min(1).max(5000),
  replyToId: UuidSchema.optional(),
});

export const EditMessageRequestSchema = z.object({
  content: z.string().min(1).max(5000),
});

// ============================================
// WebSocket Event Schemas
// ============================================

export const WsEventTypeSchema = z.enum([
  'message:new',
  'message:edit',
  'message:delete',
  'message:read',
  'typing:start',
  'typing:stop',
  'user:online',
  'user:offline',
  'room:join',
  'room:leave',
  'room:update',
]);

export const WsMessageEventSchema = z.object({
  type: z.literal('message:new'),
  payload: ChatMessageWithSenderSchema,
});

export const WsTypingEventSchema = z.object({
  type: z.enum(['typing:start', 'typing:stop']),
  payload: z.object({
    roomId: UuidSchema,
    userId: UuidSchema,
    username: z.string(),
  }),
});

export const WsUserStatusEventSchema = z.object({
  type: z.enum(['user:online', 'user:offline']),
  payload: z.object({
    userId: UuidSchema,
    username: z.string(),
  }),
});

export const WsReadEventSchema = z.object({
  type: z.literal('message:read'),
  payload: z.object({
    roomId: UuidSchema,
    messageId: UuidSchema,
    userId: UuidSchema,
  }),
});

// ============================================
// List Queries
// ============================================

export const ListMessagesQuerySchema = PaginationSchema.extend({
  before: z.coerce.date().optional(),
  after: z.coerce.date().optional(),
});

// ============================================
// Types
// ============================================

export type ChatRoomType = z.infer<typeof ChatRoomTypeSchema>;
export type ChatRoom = z.infer<typeof ChatRoomSchema>;
export type ChatRoomWithLastMessage = z.infer<typeof ChatRoomWithLastMessageSchema>;
export type CreateGroupRoomRequest = z.infer<typeof CreateGroupRoomRequestSchema>;
export type CreateDirectRoomRequest = z.infer<typeof CreateDirectRoomRequestSchema>;
export type MessageType = z.infer<typeof MessageTypeSchema>;
export type ChatMessage = z.infer<typeof ChatMessageSchema>;
export type ChatMessageWithSender = z.infer<typeof ChatMessageWithSenderSchema>;
export type SendMessageRequest = z.infer<typeof SendMessageRequestSchema>;
export type EditMessageRequest = z.infer<typeof EditMessageRequestSchema>;
export type WsEventType = z.infer<typeof WsEventTypeSchema>;
export type WsMessageEvent = z.infer<typeof WsMessageEventSchema>;
export type WsTypingEvent = z.infer<typeof WsTypingEventSchema>;
export type WsUserStatusEvent = z.infer<typeof WsUserStatusEventSchema>;
export type WsReadEvent = z.infer<typeof WsReadEventSchema>;
export type ListMessagesQuery = z.infer<typeof ListMessagesQuerySchema>;
