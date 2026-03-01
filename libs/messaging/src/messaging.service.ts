import { Injectable, Inject, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import * as amqp from 'amqplib';
import { v4 as uuidv4 } from 'uuid';
import type { MessagingModuleOptions } from './messaging.module';
import type { BaseEvent, EventMetadata, EventHandler } from './event.interface';
import { EXCHANGES, QUEUES } from '@devrpg/constants';

@Injectable()
export class MessagingService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MessagingService.name);
  private connection: amqp.Connection | null = null;
  private channel: amqp.Channel | null = null;
  private readonly handlers = new Map<string, EventHandler[]>();

  constructor(
    @Inject('MESSAGING_OPTIONS') private readonly options: MessagingModuleOptions,
  ) {}

  async onModuleInit() {
    await this.connect();
  }

  async onModuleDestroy() {
    await this.disconnect();
  }

  private async connect(): Promise<void> {
    try {
      this.logger.log('Connecting to RabbitMQ...');
      this.connection = await amqp.connect(this.options.url);
      this.channel = await this.connection.createChannel();

      // Setup exchanges
      await this.channel.assertExchange(EXCHANGES.EVENTS, 'topic', { durable: true });
      await this.channel.assertExchange(EXCHANGES.COMMANDS, 'direct', { durable: true });
      await this.channel.assertExchange(EXCHANGES.DEAD_LETTER, 'fanout', { durable: true });

      this.connection.on('error', (err) => {
        this.logger.error('RabbitMQ connection error:', err);
      });

      this.connection.on('close', () => {
        this.logger.warn('RabbitMQ connection closed');
      });

      this.logger.log('RabbitMQ connected');
    } catch (error) {
      this.logger.error('Failed to connect to RabbitMQ:', error);
      throw error;
    }
  }

  private async disconnect(): Promise<void> {
    try {
      this.logger.log('Disconnecting from RabbitMQ...');
      if (this.channel) {
        await this.channel.close();
      }
      if (this.connection) {
        await this.connection.close();
      }
      this.logger.log('RabbitMQ disconnected');
    } catch (error) {
      this.logger.error('Error disconnecting from RabbitMQ:', error);
    }
  }

  /**
   * Publish an event to the event exchange
   */
  async publish<T>(
    eventType: string,
    payload: T,
    options?: {
      correlationId?: string;
      causationId?: string;
      userId?: string;
    },
  ): Promise<void> {
    if (!this.channel) {
      throw new Error('RabbitMQ channel not available');
    }

    const metadata: EventMetadata = {
      eventId: uuidv4(),
      timestamp: new Date(),
      correlationId: options?.correlationId,
      causationId: options?.causationId,
      userId: options?.userId,
      service: this.options.serviceName,
      version: this.options.serviceVersion || '1.0.0',
    };

    const event: BaseEvent<T> = {
      type: eventType,
      payload,
      metadata,
    };

    const routingKey = eventType.replace(/\./g, '.');
    const content = Buffer.from(JSON.stringify(event));

    this.channel.publish(EXCHANGES.EVENTS, routingKey, content, {
      persistent: true,
      contentType: 'application/json',
      messageId: metadata.eventId,
      timestamp: Date.now(),
      headers: {
        'x-service': this.options.serviceName,
      },
    });

    this.logger.debug(`Published event: ${eventType}`, { eventId: metadata.eventId });
  }

  /**
   * Subscribe to events matching a pattern
   */
  async subscribe<T>(
    queueName: string,
    pattern: string,
    handler: EventHandler<T>,
    options?: {
      prefetch?: number;
      deadLetterQueue?: boolean;
    },
  ): Promise<void> {
    if (!this.channel) {
      throw new Error('RabbitMQ channel not available');
    }

    const queueOptions: amqp.Options.AssertQueue = {
      durable: true,
    };

    if (options?.deadLetterQueue) {
      queueOptions.deadLetterExchange = EXCHANGES.DEAD_LETTER;
    }

    await this.channel.assertQueue(queueName, queueOptions);
    await this.channel.bindQueue(queueName, EXCHANGES.EVENTS, pattern);

    if (options?.prefetch) {
      await this.channel.prefetch(options.prefetch);
    }

    await this.channel.consume(queueName, async (msg) => {
      if (!msg) return;

      try {
        const event = JSON.parse(msg.content.toString()) as BaseEvent<T>;
        this.logger.debug(`Received event: ${event.type}`, { eventId: event.metadata.eventId });

        await handler(event);

        this.channel?.ack(msg);
      } catch (error) {
        this.logger.error('Error processing message:', error);
        // Reject and requeue (or send to DLQ if configured)
        this.channel?.nack(msg, false, false);
      }
    });

    this.logger.log(`Subscribed to ${pattern} on queue ${queueName}`);
  }

  /**
   * Send a command to a specific queue
   */
  async sendCommand<T>(queueName: string, command: T): Promise<void> {
    if (!this.channel) {
      throw new Error('RabbitMQ channel not available');
    }

    const content = Buffer.from(JSON.stringify(command));

    this.channel.publish(EXCHANGES.COMMANDS, queueName, content, {
      persistent: true,
      contentType: 'application/json',
    });
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<boolean> {
    return this.connection !== null && this.channel !== null;
  }
}
