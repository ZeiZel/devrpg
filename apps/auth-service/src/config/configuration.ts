export default () => ({
  app: {
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3001', 10),
    name: 'auth-service',
    version: '1.0.0',
  },
  database: {
    url: process.env.DATABASE_URL,
  },
  cache: {
    url: process.env.VALKEY_URL || 'redis://localhost:6379',
  },
  messaging: {
    url: process.env.RABBITMQ_URL || 'amqp://localhost:5672',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'super_secret_change_me',
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    refreshSecret:
      process.env.JWT_REFRESH_SECRET ||
      process.env.JWT_SECRET ||
      'refresh_secret_change_me',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
  cors: {
    origins: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
  },
});
