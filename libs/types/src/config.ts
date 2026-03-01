/**
 * Application configuration types
 */

export interface DatabaseConfig {
  url: string;
  poolMin: number;
  poolMax: number;
}

export interface CacheConfig {
  url: string;
  ttl: number;
}

export interface MessagingConfig {
  url: string;
  prefetchCount: number;
}

export interface SearchConfig {
  url: string;
  indexPrefix: string;
}

export interface JwtConfig {
  secret: string;
  expiresIn: string;
  refreshExpiresIn: string;
}

export interface LoggingConfig {
  level: 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal';
  logstashUrl?: string;
  pretty: boolean;
}

export interface AppConfig {
  env: 'development' | 'test' | 'production';
  port: number;
  name: string;
  version: string;
  corsOrigins: string[];
}

export interface Config {
  app: AppConfig;
  database: DatabaseConfig;
  cache: CacheConfig;
  messaging: MessagingConfig;
  search: SearchConfig;
  jwt: JwtConfig;
  logging: LoggingConfig;
}
