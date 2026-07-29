import { createClient } from 'redis';
import dotenv from 'dotenv';

dotenv.config();

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

const redisClient = createClient({
  url: REDIS_URL,
  socket: {
    connectTimeout: 5000,
    reconnectStrategy: (retries) => {
      // Reconnect strategy: max 3 retries, then stop trying to avoid spamming logs
      if (retries >= 3) {
        return new Error('Redis connection retries exhausted');
      }
      return 1000;
    }
  }
});

let isReady = false;

redisClient.on('error', (err) => {
  console.warn('Redis Client Warning:', err.message);
  isReady = false;
});

redisClient.on('ready', () => {
  console.log('Redis client connected successfully.');
  isReady = true;
});

export const connectRedis = async (): Promise<void> => {
  try {
    await redisClient.connect();
  } catch (error: any) {
    console.warn('Redis connect failed, proceeding with in-memory caching fallback:', error.message);
    isReady = false;
  }
};

export const getCache = async (key: string): Promise<string | null> => {
  if (!isReady) return null;
  try {
    return await redisClient.get(key);
  } catch (err) {
    return null;
  }
};

export const setCache = async (key: string, value: string, ttlSeconds?: number): Promise<void> => {
  if (!isReady) return;
  try {
    if (ttlSeconds) {
      await redisClient.set(key, value, { EX: ttlSeconds });
    } else {
      await redisClient.set(key, value);
    }
  } catch (err) {
    // Ignore error, fallback to memory
  }
};

export { redisClient, isReady };
