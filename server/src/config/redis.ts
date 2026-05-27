import '../env';
import Redis, { RedisOptions } from 'ioredis';

const stripProtocol = (host: string): string =>
  host.replace(/^rediss?:\/\//, '').replace(/^https?:\/\//, '').split('/')[0];

const createRedisConnection = (): Redis => {
  if (process.env.REDIS_URL) {
    return new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: null });
  }

  const host = process.env.REDIS_HOST;
  if (!host) {
    throw new Error('REDIS_URL or REDIS_HOST must be set in .env');
  }

  const port = Number(process.env.REDIS_PORT) || 6379;
  const password = process.env.REDIS_PASSWORD?.replace(/^"|"$/g, '');
  const useTls =
    process.env.REDIS_TLS === 'true' ||
    host.includes('upstash.io') ||
    host.startsWith('https');

  const options: RedisOptions = {
    host: stripProtocol(host),
    port,
    password: password || undefined,
    maxRetriesPerRequest: null,
    ...(useTls ? { tls: {} } : {}),
  };

  return new Redis(options);
};

const redisConnection = createRedisConnection();

redisConnection.on('connect', () => {
  console.log('Redis Connected');
});

redisConnection.on('error', (err) => {
  console.error('Redis Error', err.message);
});

export default redisConnection;
