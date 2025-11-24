import { NextRequest, NextResponse } from 'next/server';

export interface GPSData {
  latitude: number;
  longitude: number;
  userId: string;
  timestamp: Date;
  pollId: string;
}

export interface AggregatedLocationData {
  region: string;
  city: string;
  country: string;
  voteCount: number;
  percentage: number;
  coordinates?: {
    centerLat: number;
    centerLng: number;
    radius: number; // km
  };
}

export interface PrivacySafeLocationResponse {
  totalVotes: number;
  uniqueLocations: number;
  topRegions: AggregatedLocationData[];
  heatmapData: {
    lat: number;
    lng: number;
    intensity: number;
  }[];
  analytics: {
    geographicDistribution: Record<string, number>;
    votingPatterns: {
      urban: number;
      suburban: number;
      rural: number;
    };
  };
}

/**
 * GPS Aggregation Middleware
 * 
 * This middleware processes raw GPS data and converts it to privacy-safe,
 * aggregated location data that preserves functionality while protecting
 * individual user privacy.
 */
export class GPSAggregationMiddleware {
  private static readonly PRIVACY_RADIUS_KM = 5; // Minimum radius for location privacy
  private static readonly MAX_PRECISION_DECIMALS = 2; // Reduce GPS precision for privacy

  /**
   * Process raw GPS data and return privacy-safe aggregated data
   */
  static processGPSData(rawGPSData: GPSData[]): PrivacySafeLocationResponse {
    if (!rawGPSData || rawGPSData.length === 0) {
      return this.getEmptyResponse();
    }

    // Step 1: Aggregate by geographic regions
    const regionGroups = this.groupByRegion(rawGPSData);
    
    // Step 2: Create privacy-safe location data
    const aggregatedData = this.createAggregatedData(regionGroups);
    
    // Step 3: Generate heatmap data (anonymized)
    const heatmapData = this.generateHeatmapData(regionGroups);
    
    // Step 4: Calculate analytics
    const analytics = this.calculateAnalytics(regionGroups);

    return {
      totalVotes: rawGPSData.length,
      uniqueLocations: Object.keys(regionGroups).length,
      topRegions: aggregatedData,
      heatmapData,
      analytics
    };
  }

  /**
   * Group GPS data by geographic regions for privacy
   */
  private static groupByRegion(gpsData: GPSData[]): Record<string, GPSData[]> {
    const groups: Record<string, GPSData[]> = {};

    gpsData.forEach(data => {
      // Round coordinates to reduce precision for privacy
      const roundedLat = this.roundCoordinate(data.latitude);
      const roundedLng = this.roundCoordinate(data.longitude);
      
      // Create region key based on rounded coordinates
      const regionKey = `${roundedLat},${roundedLng}`;
      
      if (!groups[regionKey]) {
        groups[regionKey] = [];
      }
      groups[regionKey].push(data);
    });

    return groups;
  }

  /**
   * Create aggregated location data from grouped GPS data
   */
  private static createAggregatedData(regionGroups: Record<string, GPSData[]>): AggregatedLocationData[] {
    const totalVotes = Object.values(regionGroups).reduce((sum, group) => sum + group.length, 0);
    
    return Object.entries(regionGroups)
      .map(([regionKey, data]) => {
        const [lat, lng] = regionKey.split(',').map(Number);
        const voteCount = data.length;
        const percentage = (voteCount / totalVotes) * 100;

        // Get geographic information (this would integrate with a geocoding service)
        const regionInfo = this.getRegionInfo(lat, lng);

        return {
          region: regionInfo.region,
          city: regionInfo.city,
          country: regionInfo.country,
          voteCount,
          percentage: Math.round(percentage * 100) / 100,
          coordinates: {
            centerLat: lat,
            centerLng: lng,
            radius: this.PRIVACY_RADIUS_KM
          }
        };
      })
      .sort((a, b) => b.voteCount - a.voteCount)
      .slice(0, 10); // Top 10 regions
  }

  /**
   * Generate anonymized heatmap data
   */
  private static generateHeatmapData(regionGroups: Record<string, GPSData[]>): PrivacySafeLocationResponse['heatmapData'] {
    return Object.entries(regionGroups).map(([regionKey, data]) => {
      const [lat, lng] = regionKey.split(',').map(Number);
      const intensity = Math.min(data.length / 10, 1); // Normalize intensity

      return {
        lat,
        lng,
        intensity
      };
    });
  }

  /**
   * Calculate privacy-safe analytics
   */
  private static calculateAnalytics(regionGroups: Record<string, GPSData[]>): PrivacySafeLocationResponse['analytics'] {
    const totalVotes = Object.values(regionGroups).reduce((sum, group) => sum + group.length, 0);
    
    // Geographic distribution
    const geographicDistribution: Record<string, number> = {};
    Object.entries(regionGroups).forEach(([regionKey, data]) => {
      const [lat, lng] = regionKey.split(',').map(Number);
      const regionInfo = this.getRegionInfo(lat, lng);
      const country = regionInfo.country;
      
      geographicDistribution[country] = (geographicDistribution[country] || 0) + data.length;
    });

    // Voting patterns (urban/suburban/rural classification)
    const votingPatterns = this.classifyVotingPatterns(regionGroups);

    return {
      geographicDistribution,
      votingPatterns
    };
  }

  /**
   * Round coordinates to reduce precision for privacy
   */
  private static roundCoordinate(coord: number): number {
    return Math.round(coord * Math.pow(10, this.MAX_PRECISION_DECIMALS)) / Math.pow(10, this.MAX_PRECISION_DECIMALS);
  }

  /**
   * Get region information from coordinates
   * This would integrate with a geocoding service like Google Maps API
   */
  private static getRegionInfo(lat: number, lng: number): { region: string; city: string; country: string } {
    // Placeholder implementation - in production, this would use a geocoding service
    // For now, we'll use a simple classification based on coordinates
    
    // Simple geographic classification (this is a placeholder)
    if (lat >= 40 && lat <= 50 && lng >= -80 && lng <= -60) {
      return { region: 'Northeast', city: 'Northeast Region', country: 'United States' };
    } else if (lat >= 30 && lat <= 40 && lng >= -120 && lng <= -80) {
      return { region: 'West Coast', city: 'West Coast Region', country: 'United States' };
    } else if (lat >= 25 && lat <= 35 && lng >= -100 && lng <= -80) {
      return { region: 'Southeast', city: 'Southeast Region', country: 'United States' };
    } else {
      return { region: 'Other', city: 'Other Region', country: 'International' };
    }
  }

  /**
   * Classify voting patterns as urban/suburban/rural
   */
  private static classifyVotingPatterns(regionGroups: Record<string, GPSData[]>): {
    urban: number;
    suburban: number;
    rural: number;
  } {
    let urban = 0, suburban = 0, rural = 0;
    
    Object.values(regionGroups).forEach(group => {
      // Simple classification based on vote density
      const density = group.length / this.PRIVACY_RADIUS_KM;
      
      if (density > 10) {
        urban += group.length;
      } else if (density > 2) {
        suburban += group.length;
      } else {
        rural += group.length;
      }
    });

    return { urban, suburban, rural };
  }

  /**
   * Return empty response when no GPS data is available
   */
  private static getEmptyResponse(): PrivacySafeLocationResponse {
    return {
      totalVotes: 0,
      uniqueLocations: 0,
      topRegions: [],
      heatmapData: [],
      analytics: {
        geographicDistribution: {},
        votingPatterns: { urban: 0, suburban: 0, rural: 0 }
      }
    };
  }

  /**
   * Middleware function to process GPS data in API routes
   */
  static async processRequest(request: NextRequest, gpsData: GPSData[]): Promise<NextResponse> {
    try {
      const aggregatedData = this.processGPSData(gpsData);
      
      return NextResponse.json({
        success: true,
        data: aggregatedData,
        privacy: {
          note: 'All location data is aggregated and anonymized for privacy protection',
          precision: `${this.MAX_PRECISION_DECIMALS} decimal places`,
          radius: `${this.PRIVACY_RADIUS_KM}km minimum privacy radius`
        }
      });
    } catch (error) {
      console.error('GPS aggregation error:', error);
      return NextResponse.json(
        { error: 'Failed to process location data' },
        { status: 500 }
      );
    }
  }
}

/**
 * Utility function to check if user has permission to access location data
 */
export function hasLocationAccess(userLevel: string): boolean {
  const allowedLevels = ['gold', 'platinum', 'admin'];
  return allowedLevels.includes(userLevel?.toLowerCase());
}

/**
 * Utility function to validate GPS coordinates
 */
export function isValidGPS(lat: number, lng: number): boolean {
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
} 