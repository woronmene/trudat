// Geocoding Cache Service
// Reduces API calls by caching geocoding results

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface CachedGeocode {
  latitude: number;
  longitude: number;
  country: string;
  countryCode?: string;
  city?: string;
  state?: string;
  region?: string;
  timestamp: Date;
}

class GeocodingCache {
  private static readonly CACHE_DURATION = 30 * 24 * 60 * 60 * 1000; // 30 days
  private static readonly COORDINATE_PRECISION = 2; // Round to 2 decimal places

  /**
   * Get cached geocoding result for coordinates
   */
  static async getCachedGeocode(latitude: number, longitude: number): Promise<CachedGeocode | null> {
    try {
      // Round coordinates to reduce cache fragmentation
      const roundedLat = this.roundCoordinate(latitude);
      const roundedLng = this.roundCoordinate(longitude);

      const cached = await prisma.geocodingCache.findFirst({
        where: {
          latitude: roundedLat,
          longitude: roundedLng,
          updatedAt: {
            gte: new Date(Date.now() - this.CACHE_DURATION)
          }
        }
      });

      return cached ? {
        latitude: cached.latitude,
        longitude: cached.longitude,
        country: cached.country,
        countryCode: cached.countryCode || undefined,
        city: cached.city || undefined,
        state: cached.state || undefined,
        region: cached.region || undefined,
        timestamp: cached.updatedAt
      } : null;
    } catch (error) {
      console.warn('Geocoding cache read error:', error);
      return null;
    }
  }

  /**
   * Cache geocoding result
   */
  static async cacheGeocode(
    latitude: number, 
    longitude: number, 
    result: Omit<CachedGeocode, 'latitude' | 'longitude' | 'timestamp'>
  ): Promise<void> {
    try {
      const roundedLat = this.roundCoordinate(latitude);
      const roundedLng = this.roundCoordinate(longitude);

      await prisma.geocodingCache.upsert({
        where: {
          latitude_longitude: {
            latitude: roundedLat,
            longitude: roundedLng
          }
        },
        update: {
          country: result.country,
          countryCode: result.countryCode,
          city: result.city,
          state: result.state,
          region: result.region,
          updatedAt: new Date()
        },
        create: {
          latitude: roundedLat,
          longitude: roundedLng,
          country: result.country,
          countryCode: result.countryCode,
          city: result.city,
          state: result.state,
          region: result.region,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      });
    } catch (error) {
      console.warn('Geocoding cache write error:', error);
    }
  }

  /**
   * Clear expired cache entries
   */
  static async cleanupExpiredCache(): Promise<void> {
    try {
      const cutoffDate = new Date(Date.now() - this.CACHE_DURATION);
      
      await prisma.geocodingCache.deleteMany({
        where: {
          updatedAt: {
            lt: cutoffDate
          }
        }
      });

      console.log('Geocoding cache cleanup completed');
    } catch (error) {
      console.warn('Geocoding cache cleanup error:', error);
    }
  }

  /**
   * Get cache statistics
   */
  static async getCacheStats(): Promise<{
    totalEntries: number;
    expiredEntries: number;
    cacheSize: number;
  }> {
    try {
      const totalEntries = await prisma.geocodingCache.count();
      const cutoffDate = new Date(Date.now() - this.CACHE_DURATION);
      
      const expiredEntries = await prisma.geocodingCache.count({
        where: {
          updatedAt: {
            lt: cutoffDate
          }
        }
      });

      return {
        totalEntries,
        expiredEntries,
        cacheSize: totalEntries - expiredEntries
      };
    } catch (error) {
      console.warn('Geocoding cache stats error:', error);
      return { totalEntries: 0, expiredEntries: 0, cacheSize: 0 };
    }
  }

  private static roundCoordinate(coord: number): number {
    return Math.round(coord * Math.pow(10, this.COORDINATE_PRECISION)) / Math.pow(10, this.COORDINATE_PRECISION);
  }
}

export default GeocodingCache;
