import { SetMetadata } from '@nestjs/common';

/**
 * Metadata key for event subscriptions
 */
export const EVENT_HANDLER_KEY = 'messaging:event_handler';

export interface EventHandlerConfig {
  eventType: string;
  queue?: string;
}

/**
 * Decorator to mark a method as an event handler
 * Should be used with EventSubscriberModule
 */
export const OnEvent = (eventType: string, queue?: string) =>
  SetMetadata(EVENT_HANDLER_KEY, { eventType, queue } as EventHandlerConfig);
