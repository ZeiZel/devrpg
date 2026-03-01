export const env = {
  API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002',
  AUTH_URL: process.env.NEXT_PUBLIC_AUTH_URL || 'http://localhost:3001',
  CHAT_URL: process.env.NEXT_PUBLIC_CHAT_URL || 'http://localhost:3003',
  NODE_ENV: process.env.NODE_ENV || 'development',
  IS_DEV: process.env.NODE_ENV === 'development',
  IS_PROD: process.env.NODE_ENV === 'production',
} as const;
