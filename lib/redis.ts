import type { Redis } from '@upstash/redis';
const client = require('./redis.js') as { getRedis: () => Redis };
export const getRedis = client.getRedis;
