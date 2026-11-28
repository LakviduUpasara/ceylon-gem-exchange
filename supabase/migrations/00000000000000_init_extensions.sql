-- CGX Initial Migration: Extensions and core schema conventions
-- All timestamps use UTC (timestamptz). Financial columns use numeric(14,2) with explicit ISO currency codes.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
