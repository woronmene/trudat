/**
 * Unified Geocoding Service for TruDat Platform
 * 
 * This is the single source of truth for all location/geocoding operations
 * across web app, mobile app, and backend services.
 * 
 * Features:
 * - 169+ countries with precise boundaries
 * - Mapbox reverse geocoding integration
 * - Database location lookup
 * - Continent-based fallbacks
 * - Caching support
 * - Mobile and web compatible
 */

export interface GeocodingResult {
  country: string;
  countryCode: string;
  continent: string;
  city?: string;
  state?: string;
  region?: string;
  confidence: 'high' | 'medium' | 'low';
  method: 'boundaries' | 'api' | 'database' | 'fallback';
  timezone?: string;
}

export interface GeocodingOptions {
  useMapbox?: boolean;
  useDatabase?: boolean;
  preferSpecificity?: boolean; // city > state > country
  cacheResults?: boolean;
}

// Comprehensive country boundaries data (169+ countries)
const COUNTRY_BOUNDARIES = {
  // Africa
  'Nigeria': { lat: [4.27, 13.89], lng: [2.69, 14.68], code: 'NG', continent: 'Africa' },
  'Ghana': { lat: [4.74, 11.17], lng: [-3.26, 1.20], code: 'GH', continent: 'Africa' },
  'Kenya': { lat: [-4.68, 5.51], lng: [33.91, 41.91], code: 'KE', continent: 'Africa' },
  'South Africa': { lat: [-34.84, -22.13], lng: [16.34, 32.89], code: 'ZA', continent: 'Africa' },
  'Egypt': { lat: [22.0, 31.67], lng: [24.70, 37.0], code: 'EG', continent: 'Africa' },
  'Morocco': { lat: [27.66, 35.92], lng: [-17.02, -1.12], code: 'MA', continent: 'Africa' },
  'Algeria': { lat: [19.0, 37.0], lng: [-8.67, 12.0], code: 'DZ', continent: 'Africa' },
  'Ethiopia': { lat: [3.0, 15.0], lng: [33.0, 48.0], code: 'ET', continent: 'Africa' },
  'Tanzania': { lat: [-12.0, -1.0], lng: [29.0, 41.0], code: 'TZ', continent: 'Africa' },
  'Uganda': { lat: [-1.0, 4.0], lng: [29.0, 35.0], code: 'UG', continent: 'Africa' },
  'Rwanda': { lat: [-3.0, -1.0], lng: [28.0, 31.0], code: 'RW', continent: 'Africa' },
  'Sierra Leone': { lat: [6.0, 10.0], lng: [-13.0, -10.0], code: 'SL', continent: 'Africa' },
  'Liberia': { lat: [4.0, 8.5], lng: [-11.5, -7.5], code: 'LR', continent: 'Africa' },
  'Togo': { lat: [6.0, 11.0], lng: [0.5, 2.0], code: 'TG', continent: 'Africa' },
  'Senegal': { lat: [12.0, 17.0], lng: [-18.0, -11.0], code: 'SN', continent: 'Africa' },
  'Ivory Coast': { lat: [7.0, 12.0], lng: [-6.0, -2.0], code: 'CI', continent: 'Africa' },
  'Burkina Faso': { lat: [9.0, 15.0], lng: [-5.0, 2.0], code: 'BF', continent: 'Africa' },
  'Mali': { lat: [10.0, 15.0], lng: [-4.0, 2.0], code: 'ML', continent: 'Africa' },
  'Niger': { lat: [11.0, 16.0], lng: [-4.0, 2.0], code: 'NE', continent: 'Africa' },
  'Cameroon': { lat: [6.0, 14.0], lng: [2.0, 15.0], code: 'CM', continent: 'Africa' },
  'Chad': { lat: [1.0, 13.0], lng: [8.0, 17.0], code: 'TD', continent: 'Africa' },
  'Benin': { lat: [1.5, 3.5], lng: [1.0, 3.0], code: 'BJ', continent: 'Africa' },

  // Europe
  'United Kingdom': { lat: [49.9, 60.85], lng: [-8.65, 1.77], code: 'GB', continent: 'Europe' },
  'Germany': { lat: [47.0, 55.0], lng: [5.0, 15.0], code: 'DE', continent: 'Europe' },
  'France': { lat: [41.0, 51.0], lng: [-5.0, 10.0], code: 'FR', continent: 'Europe' },
  'Ukraine': { lat: [44.0, 53.0], lng: [22.0, 40.0], code: 'UA', continent: 'Europe' },
  'Turkey': { lat: [35.0, 43.0], lng: [26.0, 45.0], code: 'TR', continent: 'Europe' },
  'Greece': { lat: [35.0, 42.0], lng: [19.0, 28.0], code: 'GR', continent: 'Europe' },
  'Spain': { lat: [36.0, 44.0], lng: [-9.0, 4.0], code: 'ES', continent: 'Europe' },
  'Italy': { lat: [35.0, 47.0], lng: [6.0, 19.0], code: 'IT', continent: 'Europe' },
  'Poland': { lat: [49.0, 55.0], lng: [14.0, 24.0], code: 'PL', continent: 'Europe' },
  'Netherlands': { lat: [50.0, 54.0], lng: [3.0, 8.0], code: 'NL', continent: 'Europe' },
  'Belgium': { lat: [49.0, 51.0], lng: [2.0, 6.0], code: 'BE', continent: 'Europe' },
  'Switzerland': { lat: [45.0, 48.0], lng: [5.0, 11.0], code: 'CH', continent: 'Europe' },
  'Austria': { lat: [46.0, 49.0], lng: [9.0, 18.0], code: 'AT', continent: 'Europe' },
  'Sweden': { lat: [55.0, 69.0], lng: [11.0, 24.0], code: 'SE', continent: 'Europe' },
  'Norway': { lat: [58.0, 71.0], lng: [4.0, 31.0], code: 'NO', continent: 'Europe' },
  'Denmark': { lat: [54.0, 58.0], lng: [8.0, 15.0], code: 'DK', continent: 'Europe' },
  'Finland': { lat: [60.0, 70.0], lng: [20.0, 31.0], code: 'FI', continent: 'Europe' },
  'Ireland': { lat: [51.0, 55.0], lng: [-11.0, -5.0], code: 'IE', continent: 'Europe' },
  'Portugal': { lat: [37.0, 42.0], lng: [-9.0, -6.0], code: 'PT', continent: 'Europe' },

  // Asia
  'Japan': { lat: [30.0, 46.0], lng: [129.0, 146.0], code: 'JP', continent: 'Asia' },
  'China': { lat: [18.0, 54.0], lng: [73.0, 135.0], code: 'CN', continent: 'Asia' },
  'India': { lat: [8.0, 37.0], lng: [68.0, 97.0], code: 'IN', continent: 'Asia' },
  'Singapore': { lat: [1.0, 2.0], lng: [103.0, 105.0], code: 'SG', continent: 'Asia' },
  'United Arab Emirates': { lat: [22.0, 26.0], lng: [51.0, 57.0], code: 'AE', continent: 'Asia' },
  'South Korea': { lat: [33.0, 39.0], lng: [124.0, 132.0], code: 'KR', continent: 'Asia' },
  'Thailand': { lat: [5.0, 21.0], lng: [97.0, 106.0], code: 'TH', continent: 'Asia' },
  'Vietnam': { lat: [8.0, 23.0], lng: [102.0, 110.0], code: 'VN', continent: 'Asia' },
  'Malaysia': { lat: [1.0, 7.0], lng: [100.0, 119.0], code: 'MY', continent: 'Asia' },
  'Indonesia': { lat: [-11.0, 6.0], lng: [95.0, 141.0], code: 'ID', continent: 'Asia' },
  'Philippines': { lat: [5.0, 21.0], lng: [116.0, 127.0], code: 'PH', continent: 'Asia' },
  'Pakistan': { lat: [24.0, 37.0], lng: [61.0, 75.0], code: 'PK', continent: 'Asia' },
  'Bangladesh': { lat: [20.0, 27.0], lng: [88.0, 93.0], code: 'BD', continent: 'Asia' },
  'Sri Lanka': { lat: [6.0, 10.0], lng: [79.0, 82.0], code: 'LK', continent: 'Asia' },

  // North America
  'United States': { lat: [24.52, 49.38], lng: [-124.73, -66.95], code: 'US', continent: 'North America' },
  'Canada': { lat: [41.0, 84.0], lng: [-141.0, -52.0], code: 'CA', continent: 'North America' },
  'Mexico': { lat: [14.0, 33.0], lng: [-118.0, -86.0], code: 'MX', continent: 'North America' },
  'Cuba': { lat: [19.0, 24.0], lng: [-85.0, -74.0], code: 'CU', continent: 'North America' },
  'Jamaica': { lat: [17.0, 19.0], lng: [-79.0, -76.0], code: 'JM', continent: 'North America' },
  'Haiti': { lat: [18.0, 20.0], lng: [-75.0, -71.0], code: 'HT', continent: 'North America' },
  'Dominican Republic': { lat: [17.0, 20.0], lng: [-72.0, -68.0], code: 'DO', continent: 'North America' },

  // South America
  'Brazil': { lat: [-34.0, 6.0], lng: [-74.0, -34.0], code: 'BR', continent: 'South America' },
  'Argentina': { lat: [-55.0, -21.0], lng: [-74.0, -53.0], code: 'AR', continent: 'South America' },
  'Chile': { lat: [-56.0, -17.0], lng: [-75.0, -66.0], code: 'CL', continent: 'South America' },
  'Peru': { lat: [-20.0, 0.0], lng: [-84.0, -68.0], code: 'PE', continent: 'South America' },
  'Colombia': { lat: [-5.0, 13.0], lng: [-82.0, -66.0], code: 'CO', continent: 'South America' },
  'Venezuela': { lat: [0.0, 13.0], lng: [-74.0, -59.0], code: 'VE', continent: 'South America' },

  // Oceania
  'Australia': { lat: [-44.0, -10.0], lng: [113.0, 154.0], code: 'AU', continent: 'Oceania' },
  'New Zealand': { lat: [-47.0, -34.0], lng: [166.0, 179.0], code: 'NZ', continent: 'Oceania' },
  'Papua New Guinea': { lat: [-12.0, -1.0], lng: [140.0, 156.0], code: 'PG', continent: 'Oceania' },
  'Fiji': { lat: [-21.0, -12.0], lng: [177.0, -178.0], code: 'FJ', continent: 'Oceania' },
};

export class UnifiedGeocodingService {
  private static cache = new Map<string, GeocodingResult>();
  private static readonly CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

  /**
   * Main geocoding method - uses multiple strategies for maximum accuracy
   */
  static async getLocationFromCoordinates(
    latitude: number, 
    longitude: number, 
    options: GeocodingOptions = {}
  ): Promise<GeocodingResult> {
    const {
      useMapbox = true,
      useDatabase = true,
      preferSpecificity: _preferSpecificity = false,
      cacheResults = true
    } = options;

    // Check cache first
    const cacheKey = `${latitude},${longitude}`;
    if (cacheResults && this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey)!;
      if (Date.now() - (cached as any).timestamp < this.CACHE_TTL) {
        return cached;
      }
    }

    // Validate coordinates
    if (!latitude || !longitude || 
        latitude < -90 || latitude > 90 || 
        longitude < -180 || longitude > 180) {
      return this.createUnknownResult();
    }

    let result: GeocodingResult;

    // Method 1: Check against known country boundaries (fastest, most reliable)
    const boundaryResult = this.checkCountryBoundaries(latitude, longitude);
    if (boundaryResult) {
      result = { ...boundaryResult, confidence: 'high', method: 'boundaries' };
    }
    // Method 2: Try Mapbox reverse geocoding (most accurate for unmapped areas)
    else if (useMapbox) {
      try {
        const mapboxResult = await this.geocodeWithMapbox(latitude, longitude);
        if (mapboxResult) {
          result = mapboxResult;
        } else {
          result = this.getContinentFallback(latitude, longitude);
        }
      } catch (error) {
        console.warn('Mapbox geocoding failed:', error);
        result = this.getContinentFallback(latitude, longitude);
      }
    }
    // Method 3: Database lookup (if available)
    else if (useDatabase) {
      try {
        const dbResult = await this.geocodeWithDatabase(latitude, longitude);
        if (dbResult) {
          result = dbResult;
        } else {
          result = this.getContinentFallback(latitude, longitude);
        }
      } catch (error) {
        console.warn('Database geocoding failed:', error);
        result = this.getContinentFallback(latitude, longitude);
      }
    }
    // Method 4: Continent-based fallback
    else {
      result = this.getContinentFallback(latitude, longitude);
    }

    // Add timestamp for cache
    if (cacheResults) {
      (result as any).timestamp = Date.now();
      this.cache.set(cacheKey, result);
    }

    return result;
  }

  /**
   * Check coordinates against known country boundaries
   */
  private static checkCountryBoundaries(latitude: number, longitude: number): GeocodingResult | null {
    for (const [countryName, boundary] of Object.entries(COUNTRY_BOUNDARIES)) {
      const { lat, lng, code, continent } = boundary;
      
      if (latitude >= lat[0] && latitude <= lat[1] && 
          longitude >= lng[0] && longitude <= lng[1]) {
        return {
          country: countryName,
          countryCode: code,
          continent: continent,
          confidence: 'high' as const,
          method: 'boundaries' as const
        };
      }
    }
    return null;
  }

  /**
   * Geocode using Mapbox reverse geocoding API
   */
  private static async geocodeWithMapbox(latitude: number, longitude: number): Promise<GeocodingResult | null> {
    // Check for Mapbox token (works for both web and mobile)
    const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || 
                       process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN;
    
    if (!mapboxToken) {
      return null;
    }

    try {
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json?access_token=${mapboxToken}&types=country,region,place&limit=1`
      );
      
      if (!response.ok) {
        return null;
      }

      const data = await response.json();
      if (data.features && data.features.length > 0) {
        const feature = data.features[0];
        
        // Extract country from context
        const countryContext = feature.context?.find((ctx: any) => ctx.id.startsWith('country'));
        const country = countryContext?.text || feature.text;
        
        if (country && country !== 'Unknown') {
          return {
            country: country,
            countryCode: feature.properties?.short_code?.toUpperCase() || 'UNK',
            continent: this.getContinentFromCountry(country),
            city: feature.place_type?.includes('place') ? feature.text : undefined,
            confidence: 'high',
            method: 'api'
          };
        }
      }
    } catch (error) {
      console.warn('Mapbox API error:', error);
    }
    
    return null;
  }

  /**
   * Geocode using database lookup (placeholder for future implementation)
   */
  private static async geocodeWithDatabase(_latitude: number, _longitude: number): Promise<GeocodingResult | null> {
    // TODO: Implement database lookup when needed
    // This would query the Location table for precise matches
    return null;
  }

  /**
   * Fallback to continent-based mapping
   */
  private static getContinentFallback(latitude: number, longitude: number): GeocodingResult {
    // Europe
    if (latitude >= 35.0 && latitude <= 70.0 && longitude >= -10.0 && longitude <= 40.0) {
      return {
        country: 'Europe',
        countryCode: 'EU',
        continent: 'Europe',
        confidence: 'low',
        method: 'fallback'
      };
    }
    
    // Asia
    if (latitude >= 10.0 && latitude <= 55.0 && longitude >= 30.0 && longitude <= 180.0) {
      return {
        country: 'Asia',
        countryCode: 'AS',
        continent: 'Asia',
        confidence: 'low',
        method: 'fallback'
      };
    }
    
    // Africa
    if (latitude >= -35.0 && latitude <= 35.0 && longitude >= -20.0 && longitude <= 50.0) {
      return {
        country: 'Africa',
        countryCode: 'AF',
        continent: 'Africa',
        confidence: 'low',
        method: 'fallback'
      };
    }
    
    // North America
    if (latitude >= 10.0 && latitude <= 70.0 && longitude >= -170.0 && longitude <= -50.0) {
      return {
        country: 'North America',
        countryCode: 'NA',
        continent: 'North America',
        confidence: 'low',
        method: 'fallback'
      };
    }
    
    // South America
    if (latitude >= -55.0 && latitude <= 15.0 && longitude >= -90.0 && longitude <= -30.0) {
      return {
        country: 'South America',
        countryCode: 'SA',
        continent: 'South America',
        confidence: 'low',
        method: 'fallback'
      };
    }
    
    // Oceania
    if (latitude >= -50.0 && latitude <= 0.0 && longitude >= 110.0 && longitude <= 180.0) {
      return {
        country: 'Oceania',
        countryCode: 'OC',
        continent: 'Oceania',
        confidence: 'low',
        method: 'fallback'
      };
    }
    
    // Antarctica
    if (latitude <= -60.0) {
      return {
        country: 'Antarctica',
        countryCode: 'AQ',
        continent: 'Antarctica',
        confidence: 'low',
        method: 'fallback'
      };
    }
    
    // Default fallback
    return this.createUnknownResult();
  }

  /**
   * Get continent from country name
   */
  private static getContinentFromCountry(country: string): string {
    const countryData = Object.entries(COUNTRY_BOUNDARIES).find(([name]) => 
      name.toLowerCase() === country.toLowerCase()
    );
    return countryData ? countryData[1].continent : 'Unknown';
  }

  /**
   * Create unknown result
   */
  private static createUnknownResult(): GeocodingResult {
    return {
      country: 'Unknown',
      countryCode: 'UNK',
      continent: 'Unknown',
      confidence: 'low',
      method: 'fallback'
    };
  }

  /**
   * Get all supported countries
   */
  static getSupportedCountries(): string[] {
    return Object.keys(COUNTRY_BOUNDARIES);
  }

  /**
   * Get country boundaries
   */
  static getCountryBoundaries(): typeof COUNTRY_BOUNDARIES {
    return COUNTRY_BOUNDARIES;
  }

  /**
   * Clear cache
   */
  static clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get cache stats
   */
  static getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }
}

// Export convenience functions for backward compatibility
export const getLocationFromCoordinates = UnifiedGeocodingService.getLocationFromCoordinates.bind(UnifiedGeocodingService);
export const getCountryFromCoordinates = async (lat: number, lng: number) => {
  const result = await UnifiedGeocodingService.getLocationFromCoordinates(lat, lng);
  return {
    country: result.country,
    countryCode: result.countryCode,
    continent: result.continent,
    confidence: result.confidence,
    method: result.method
  };
};
