import { Redis } from 'ioredis';

const REDIS_DISABLED = !process.env.REDIS_URL && !process.env.REDIS_HOST;

// Create client only if configured
const redis = REDIS_DISABLED
  ? null
  : new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD,
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3,
      lazyConnect: true,
    });

// Cache key prefixes
export const CACHE_KEYS = {
  LEGAL_CONTENT: 'legal_content',
  SUBSCRIPTION_BENEFITS: 'subscription_benefits', 
  ABOUT_US: 'about_us',
} as const;

// Cache TTL (Time To Live) in seconds
export const CACHE_TTL = {
  LEGAL_CONTENT: 24 * 60 * 60, // 24 hours
  SUBSCRIPTION_BENEFITS: 24 * 60 * 60, // 24 hours
  ABOUT_US: 24 * 60 * 60, // 24 hours
} as const;

// Generic cache functions
export async function getCachedContent(key: string): Promise<string | null> {
  if (REDIS_DISABLED || !redis) return null;
  try {
    return await redis.get(key);
  } catch {
    return null;
  }
}

export async function setCachedContent(key: string, content: string, ttl: number): Promise<void> {
  if (REDIS_DISABLED || !redis) return;
  try {
    await redis.setex(key, ttl, content);
  } catch {
    // ignore in dev when Redis absent
  }
}

export async function invalidateCache(pattern: string): Promise<void> {
  if (REDIS_DISABLED || !redis) return;
  try {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } catch {
    // ignore in dev when Redis absent
  }
}

// Content-specific cache functions
export function getLegalContentCacheKey(page: string, lang: string): string {
  return `${CACHE_KEYS.LEGAL_CONTENT}:${page}:${lang}`;
}

export function getSubscriptionBenefitsCacheKey(lang: string): string {
  return `${CACHE_KEYS.SUBSCRIPTION_BENEFITS}:${lang}`;
}

export function getAboutUsCacheKey(lang: string): string {
  return `${CACHE_KEYS.ABOUT_US}:${lang}`;
}

export async function getCachedLegalContent(page: string, lang: string): Promise<string | null> {
  const key = getLegalContentCacheKey(page, lang);
  return await getCachedContent(key);
}

export async function setCachedLegalContent(page: string, lang: string, content: string): Promise<void> {
  const key = getLegalContentCacheKey(page, lang);
  await setCachedContent(key, content, CACHE_TTL.LEGAL_CONTENT);
}

export async function invalidateLegalContentCache(page?: string, lang?: string): Promise<void> {
  if (page && lang) {
    // Invalidate specific page/lang combination
    const key = getLegalContentCacheKey(page, lang);
    await redis.del(key);
  } else if (page) {
    // Invalidate all languages for a specific page
    const pattern = `${CACHE_KEYS.LEGAL_CONTENT}:${page}:*`;
    await invalidateCache(pattern);
  } else {
    // Invalidate all legal content
    const pattern = `${CACHE_KEYS.LEGAL_CONTENT}:*`;
    await invalidateCache(pattern);
  }
}

export default redis;
