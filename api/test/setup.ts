import 'dotenv/config';

process.env.DATABASE_URL =
  process.env.DATABASE_URL ??
  'postgresql://coachak:coachak@localhost:5433/coachak_ai';
process.env.REDIS_URL = process.env.REDIS_URL ?? 'redis://localhost:6380';
process.env.AI_MODEL_PROVIDER = process.env.AI_MODEL_PROVIDER ?? 'stub';
process.env.NODE_ENV = process.env.NODE_ENV ?? 'test';
