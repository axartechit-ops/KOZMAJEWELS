import { Redis } from '@upstash/redis';

const url = process.env.UPSTASH_REDIS_REST_URL || 'https://valid-mouse-8559.upstash.io';
const token = process.env.UPSTASH_REDIS_REST_TOKEN || 'ASFvAAImcDI3YzFjZGRkYWE4MjM0NDU0ODcxNDkzODE5ZGU4YzZjMXAyODU1OQ';

export const redis = new Redis({
  url,
  token,
});

export default redis;
