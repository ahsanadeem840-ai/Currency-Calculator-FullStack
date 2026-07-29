import axios from 'axios';
import { getCache, setCache } from '../config/redis';
import dotenv from 'dotenv';

dotenv.config();

const API_URL = process.env.EXCHANGE_RATE_API_URL || 'https://open.er-api.com/v6/latest';
const CACHE_TTL_SECONDS = 4 * 60 * 60; // 4 Hours

// In-Memory cache fallback structure
interface InMemoryCache {
  rates: Record<string, number>;
  timestamp: number;
}
const memoryCache = new Map<string, InMemoryCache>();

export const fetchExchangeRates = async (base: string): Promise<Record<string, number>> => {
  const baseUpper = base.toUpperCase();
  const cacheKey = `rates:${baseUpper}`;

  // 1. Try to read from Redis Cache
  try {
    const cachedData = await getCache(cacheKey);
    if (cachedData) {
      return JSON.parse(cachedData);
    }
  } catch (err) {
    // Fail silently, fallback to memory
  }

  // 2. Try to read from local memory cache
  const memCached = memoryCache.get(baseUpper);
  const now = Date.now();
  if (memCached && now - memCached.timestamp < CACHE_TTL_SECONDS * 1000) {
    return memCached.rates;
  }

  // 3. Fetch from External Open API
  try {
    const response = await axios.get(`${API_URL}/${baseUpper}`, { timeout: 8000 });
    if (response.data && response.data.result === 'success') {
      const rates = response.data.rates;

      // Save to Redis (if available)
      await setCache(cacheKey, JSON.stringify(rates), CACHE_TTL_SECONDS);

      // Save to local memory
      memoryCache.set(baseUpper, {
        rates,
        timestamp: now,
      });

      return rates;
    } else {
      throw new Error(response.data['error-type'] || 'Invalid status response');
    }
  } catch (error: any) {
    // If the API call fails but we have stale in-memory rates, return them
    if (memCached) {
      return memCached.rates;
    }
    throw new Error(`Unable to fetch rates for ${baseUpper}: ${error.message}`);
  }
};
