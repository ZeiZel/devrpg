-- PostgreSQL initialization script for DevRPG
-- This runs when the container is first created

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create additional schemas if needed
-- CREATE SCHEMA IF NOT EXISTS audit;

-- Grant permissions
GRANT ALL PRIVILEGES ON DATABASE devrpg TO devrpg;

-- Log successful initialization
DO $$
BEGIN
  RAISE NOTICE 'DevRPG database initialized successfully';
END $$;
