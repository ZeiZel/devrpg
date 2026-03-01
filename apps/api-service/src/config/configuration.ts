export default () => ({
  app: {
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3002', 10),
    name: 'api-service',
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
  search: {
    url: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
  },
  auth: {
    serviceUrl: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
  },
  cors: {
    origins: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
  },
});
