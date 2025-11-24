export type IntensityMode = 
  | 'vote_density'          // Raw vote concentration
  | 'sentiment_intensity'   // Option preference strength
  | 'demographic_concentration'; // Age/gender clustering

export type PathAnalysisMode = 
  | 'chronological'         // Time-based spread pattern
  | 'viral'                 // Rapid expansion analysis
  | 'influence'             // High-influence voter spread
  | 'geographic';           // Distance-based expansion

export interface VotePoint {
  id: string;
  latitude: number;
  longitude: number;
  optionId: string;
  timestamp: Date;
  userId: string;
  demographics: {
    age?: number;
    gender?: string;
    userLevel?: string;
  };
}

export interface IntensityData {
  location: [number, number];
  intensity: number; // 0-1 scale
  value: number;     // Raw value
  color: string;     // Hex color for visualization
  radius: number;    // Circle radius in meters
  metadata: {
    totalVotes?: number;
    sentimentScore?: number;
    demographicWeight?: number;
    primaryOption?: string;
  };
}

export interface PathSegment {
  from: [number, number];
  to: [number, number];
  timestamp: Date;
  strength: number;     // 0-1, influence strength
  velocity: number;     // km/hour spread rate
  voteCount: number;    // Votes in this segment
  direction: number;    // Degrees from north
}

export interface PathAnalysisResult {
  mode: PathAnalysisMode;
  segments: PathSegment[];
  originPoints: Array<{
    location: [number, number];
    timestamp: Date;
    influence: number;
  }>;
  spreadMetrics: {
    totalDistance: number;    // km
    averageVelocity: number;  // km/hour
    peakVelocity: number;     // km/hour
    directionality: number;   // 0-1, how directional vs random
    viralCoefficient: number; // Growth rate multiplier
  };
}

export class HeatMapIntensityEngine {

  /**
   * Generate heat intensity data based on selected mode
   */
  static async generateIntensityData(
    votes: VotePoint[], 
    mode: IntensityMode,
    options: {
      gridSize?: number;
      radius?: number;
      timeRange?: [Date, Date];
      demographicFilter?: any;
    } = {}
  ): Promise<IntensityData[]> {
    const { gridSize = 50, radius = 1000 } = options;

    switch (mode) {
      case 'vote_density':
        return this.calculateVoteDensity(votes, gridSize, radius);
      
      case 'sentiment_intensity':
        return this.calculateSentimentIntensity(votes, gridSize, radius);
      
      case 'demographic_concentration':
        return this.calculateDemographicConcentration(votes, gridSize, radius);
      
      default:
        throw new Error(`Unknown intensity mode: ${mode}`);
    }
  }

  /**
   * VOTE DENSITY MODE
   * Raw concentration of votes per geographic area
   */
  private static async calculateVoteDensity(
    votes: VotePoint[], 
    gridSize: number, 
    radius: number
  ): Promise<IntensityData[]> {
    const grid = this.createSpatialGrid(votes, gridSize);
    const intensityData: IntensityData[] = [];

    for (const cell of grid) {
      if (cell.votes.length === 0) continue;

      // Calculate center point of cell
      const centerLat = cell.votes.reduce((sum, v) => sum + v.latitude, 0) / cell.votes.length;
      const centerLng = cell.votes.reduce((sum, v) => sum + v.longitude, 0) / cell.votes.length;

      // Calculate density-based intensity
      const density = cell.votes.length;
      const maxDensity = Math.max(...grid.map(g => g.votes.length));
      const intensity = density / maxDensity;

      // Color from blue (low) to red (high) density
      const color = this.interpolateColor('#0066CC', '#FF3333', intensity);

      intensityData.push({
        location: [centerLat, centerLng],
        intensity,
        value: density,
        color,
        radius: Math.max(radius * 0.5, radius * intensity),
        metadata: {
          totalVotes: density
        }
      });
    }

    return intensityData;
  }

  /**
   * SENTIMENT INTENSITY MODE  
   * Option preference strength and agreement levels
   */
  private static async calculateSentimentIntensity(
    votes: VotePoint[], 
    gridSize: number, 
    radius: number
  ): Promise<IntensityData[]> {
    const grid = this.createSpatialGrid(votes, gridSize);
    const intensityData: IntensityData[] = [];

    for (const cell of grid) {
      if (cell.votes.length === 0) continue;

      // Calculate option distribution
      const optionCounts = new Map<string, number>();
      cell.votes.forEach(vote => {
        optionCounts.set(vote.optionId, (optionCounts.get(vote.optionId) || 0) + 1);
      });

      // Calculate sentiment metrics
      const totalVotes = cell.votes.length;
      const optionEntries = Array.from(optionCounts.entries());
      const maxOptionVotes = Math.max(...optionEntries.map(([_, count]) => count));
      const dominantOption = optionEntries.find(([_, count]) => count === maxOptionVotes)?.[0];

      // Sentiment strength = how unified the votes are (high = unanimous, low = split)
      const sentimentScore = maxOptionVotes / totalVotes; // 0.5 = split, 1.0 = unanimous
      
      // Calculate center point
      const centerLat = cell.votes.reduce((sum, v) => sum + v.latitude, 0) / cell.votes.length;
      const centerLng = cell.votes.reduce((sum, v) => sum + v.longitude, 0) / cell.votes.length;

      // Color based on sentiment strength: purple (split) to gold (unanimous)
      const color = this.interpolateColor('#8A2BE2', '#FFD700', sentimentScore);

      intensityData.push({
        location: [centerLat, centerLng],
        intensity: sentimentScore,
        value: sentimentScore * 100,
        color,
        radius: radius * (0.3 + sentimentScore * 0.7), // Larger circles for stronger sentiment
        metadata: {
          totalVotes,
          sentimentScore,
          primaryOption: dominantOption
        }
      });
    }

    return intensityData;
  }

  /**
   * DEMOGRAPHIC CONCENTRATION MODE
   * Age and gender clustering patterns
   */
  private static async calculateDemographicConcentration(
    votes: VotePoint[], 
    gridSize: number, 
    radius: number
  ): Promise<IntensityData[]> {
    const grid = this.createSpatialGrid(votes, gridSize);
    const intensityData: IntensityData[] = [];

    for (const cell of grid) {
      if (cell.votes.length === 0) continue;

      // Calculate demographic metrics
      const ages = cell.votes.map(v => v.demographics.age).filter(Boolean) as number[];
      const genders = cell.votes.map(v => v.demographics.gender).filter(Boolean) as string[];
      
      if (ages.length === 0) continue;

      // Age concentration score (higher = more age-diverse)
      const avgAge = ages.reduce((sum, age) => sum + age, 0) / ages.length;
      const ageStdDev = Math.sqrt(ages.reduce((sum, age) => sum + Math.pow(age - avgAge, 2), 0) / ages.length);
      const ageDiversity = Math.min(ageStdDev / 20, 1); // Normalize to 0-1

      // Gender distribution
      const genderCounts = new Map<string, number>();
      genders.forEach(gender => {
        genderCounts.set(gender, (genderCounts.get(gender) || 0) + 1);
      });

      const genderEntropy = this.calculateEntropy(Array.from(genderCounts.values()));
      
      // Demographic weight combines age diversity and gender entropy
      const demographicWeight = (ageDiversity + genderEntropy) / 2;

      // Calculate center point
      const centerLat = cell.votes.reduce((sum, v) => sum + v.latitude, 0) / cell.votes.length;
      const centerLng = cell.votes.reduce((sum, v) => sum + v.longitude, 0) / cell.votes.length;

      // Color from green (homogeneous) to orange (diverse)
      const color = this.interpolateColor('#228B22', '#FF8C00', demographicWeight);

      intensityData.push({
        location: [centerLat, centerLng],
        intensity: demographicWeight,
        value: Math.round(demographicWeight * 100),
        color,
        radius: radius * (0.4 + demographicWeight * 0.6),
        metadata: {
          totalVotes: cell.votes.length,
          demographicWeight,
          primaryOption: undefined // Not relevant for this mode
        }
      });
    }

    return intensityData;
  }

  /**
   * PATH ANALYSIS - Visualize how voting patterns spread geographically over time
   */
  static async analyzeVotingPaths(
    votes: VotePoint[], 
    mode: PathAnalysisMode,
    options: {
      timeWindow?: number; // minutes
      minInfluence?: number; // minimum votes to be considered influential
      maxDistance?: number; // km, max distance for connections
    } = {}
  ): Promise<PathAnalysisResult> {
    const { timeWindow = 60, minInfluence = 5, maxDistance = 50 } = options;

    switch (mode) {
      case 'chronological':
        return this.analyzeChronologicalSpread(votes, timeWindow, maxDistance);
      
      case 'viral':
        return this.analyzeViralSpread(votes, timeWindow, maxDistance);
      
      case 'influence':
        return this.analyzeInfluenceSpread(votes, minInfluence, maxDistance);
      
      case 'geographic':
        return this.analyzeGeographicSpread(votes, maxDistance);
      
      default:
        throw new Error(`Unknown path analysis mode: ${mode}`);
    }
  }

  /**
   * CHRONOLOGICAL SPREAD ANALYSIS
   * Time-based expansion of voting activity
   */
  private static async analyzeChronologicalSpread(
    votes: VotePoint[], 
    timeWindow: number, 
    maxDistance: number
  ): Promise<PathAnalysisResult> {
    // Sort votes by timestamp
    const sortedVotes = [...votes].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    
    const segments: PathSegment[] = [];
    const timeWindows = this.groupVotesByTimeWindow(sortedVotes, timeWindow);
    
    for (let i = 1; i < timeWindows.length; i++) {
      const prevWindow = timeWindows[i - 1];
      const currWindow = timeWindows[i];
      
      // Find geographic centers of each time window
      const prevCenter = this.calculateGeographicCenter(prevWindow.votes);
      const currCenter = this.calculateGeographicCenter(currWindow.votes);
      
      const distance = this.calculateDistance(prevCenter, currCenter);
      if (distance <= maxDistance && distance > 0.1) { // Minimum 100m movement
        const timeDiff = (currWindow.timestamp.getTime() - prevWindow.timestamp.getTime()) / (1000 * 60 * 60); // hours
        const velocity = distance / timeDiff;
        
        segments.push({
          from: prevCenter,
          to: currCenter,
          timestamp: currWindow.timestamp,
          strength: Math.min(currWindow.votes.length / 20, 1), // Normalize vote count
          velocity,
          voteCount: currWindow.votes.length,
          direction: this.calculateBearing(prevCenter, currCenter)
        });
      }
    }

    return {
      mode: 'chronological',
      segments,
      originPoints: this.identifyOriginPoints(timeWindows.slice(0, 3)), // First 3 time windows
      spreadMetrics: this.calculateSpreadMetrics(segments)
    };
  }

  /**
   * VIRAL SPREAD ANALYSIS
   * Rapid expansion patterns and growth acceleration
   */
  private static async analyzeViralSpread(
    votes: VotePoint[], 
    timeWindow: number, 
    maxDistance: number
  ): Promise<PathAnalysisResult> {
    const timeWindows = this.groupVotesByTimeWindow(votes, timeWindow);
    const segments: PathSegment[] = [];
    
    // Look for accelerating growth patterns
    for (let i = 2; i < timeWindows.length; i++) {
      const window1 = timeWindows[i - 2];
      const window2 = timeWindows[i - 1];
      const window3 = timeWindows[i];
      
      // Check for growth acceleration (viral indicator)
      const growth1to2 = window2.votes.length / Math.max(window1.votes.length, 1);
      const growth2to3 = window3.votes.length / Math.max(window2.votes.length, 1);
      
      if (growth2to3 > growth1to2 && growth2to3 > 1.5) { // Accelerating growth
        const center2 = this.calculateGeographicCenter(window2.votes);
        const center3 = this.calculateGeographicCenter(window3.votes);
        
        const distance = this.calculateDistance(center2, center3);
        if (distance <= maxDistance) {
          const timeDiff = (window3.timestamp.getTime() - window2.timestamp.getTime()) / (1000 * 60 * 60);
          const velocity = distance / timeDiff;
          const viralStrength = Math.min(growth2to3 / 2, 1); // Viral coefficient as strength
          
          segments.push({
            from: center2,
            to: center3,
            timestamp: window3.timestamp,
            strength: viralStrength,
            velocity,
            voteCount: window3.votes.length,
            direction: this.calculateBearing(center2, center3)
          });
        }
      }
    }

    return {
      mode: 'viral',
      segments,
      originPoints: this.identifyViralOrigins(timeWindows),
      spreadMetrics: this.calculateSpreadMetrics(segments)
    };
  }

  /**
   * INFLUENCE SPREAD ANALYSIS  
   * High-influence voter impact on surrounding areas
   */
  private static async analyzeInfluenceSpread(
    votes: VotePoint[], 
    minInfluence: number, 
    maxDistance: number
  ): Promise<PathAnalysisResult> {
    // Identify influential areas (high vote concentration)
    const grid = this.createSpatialGrid(votes, 20); // Smaller grid for influence detection
    const influentialCells = grid
      .filter(cell => cell.votes.length >= minInfluence)
      .sort((a, b) => b.votes.length - a.votes.length);
    
    const segments: PathSegment[] = [];
    
    // Analyze influence propagation from high-influence to nearby areas
    for (const influentialCell of influentialCells) {
      const influenceCenter = this.calculateGeographicCenter(influentialCell.votes);
      const influenceTime = new Date(Math.min(...influentialCell.votes.map(v => v.timestamp.getTime())));
      
      // Find nearby areas that voted after this influential area
      const nearbyVotes = votes.filter(vote => {
        const distance = this.calculateDistance(influenceCenter, [vote.latitude, vote.longitude]);
        return distance <= maxDistance && 
               distance > 0.5 && // Not the same location
               vote.timestamp > influenceTime;
      });
      
      if (nearbyVotes.length > 0) {
        // Group nearby votes by proximity and time
        const nearbyGrid = this.createSpatialGrid(nearbyVotes, 10);
        
        for (const nearbyCell of nearbyGrid) {
          if (nearbyCell.votes.length >= 2) {
            const nearbyCenter = this.calculateGeographicCenter(nearbyCell.votes);
            const avgTimestamp = new Date(
              nearbyCell.votes.reduce((sum, v) => sum + v.timestamp.getTime(), 0) / nearbyCell.votes.length
            );
            
            const distance = this.calculateDistance(influenceCenter, nearbyCenter);
            const timeDiff = (avgTimestamp.getTime() - influenceTime.getTime()) / (1000 * 60 * 60);
            const velocity = distance / Math.max(timeDiff, 0.1);
            
            const influenceStrength = Math.min(influentialCell.votes.length / 50, 1);
            
            segments.push({
              from: influenceCenter,
              to: nearbyCenter,
              timestamp: avgTimestamp,
              strength: influenceStrength,
              velocity,
              voteCount: nearbyCell.votes.length,
              direction: this.calculateBearing(influenceCenter, nearbyCenter)
            });
          }
        }
      }
    }

    return {
      mode: 'influence',
      segments,
      originPoints: influentialCells.slice(0, 5).map(cell => ({
        location: this.calculateGeographicCenter(cell.votes),
        timestamp: new Date(Math.min(...cell.votes.map(v => v.timestamp.getTime()))),
        influence: cell.votes.length / Math.max(...influentialCells.map(c => c.votes.length))
      })),
      spreadMetrics: this.calculateSpreadMetrics(segments)
    };
  }

  /**
   * GEOGRAPHIC SPREAD ANALYSIS
   * Distance-based expansion patterns
   */
  private static async analyzeGeographicSpread(
    votes: VotePoint[], 
    maxDistance: number
  ): Promise<PathAnalysisResult> {
    const segments: PathSegment[] = [];
    
    // Sort votes by timestamp to track geographic progression
    const sortedVotes = [...votes].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    
    // Find geographic expansion by tracking distance from origin over time
    if (sortedVotes.length < 2) {
      return {
        mode: 'geographic',
        segments: [],
        originPoints: [],
        spreadMetrics: {
          totalDistance: 0,
          averageVelocity: 0,
          peakVelocity: 0,
          directionality: 0,
          viralCoefficient: 0
        }
      };
    }
    
    const origin = [sortedVotes[0].latitude, sortedVotes[0].longitude] as [number, number];
    let maxDistanceFromOrigin = 0;
    let lastMaxDistancePoint = origin;
    
    for (let i = 1; i < sortedVotes.length; i++) {
      const currentVote = sortedVotes[i];
      const currentPoint = [currentVote.latitude, currentVote.longitude] as [number, number];
      const distanceFromOrigin = this.calculateDistance(origin, currentPoint);
      
      if (distanceFromOrigin > maxDistanceFromOrigin) {
        // New geographic boundary reached
        const timeDiff = (currentVote.timestamp.getTime() - sortedVotes[0].timestamp.getTime()) / (1000 * 60 * 60);
        const velocity = distanceFromOrigin / Math.max(timeDiff, 0.1);
        
        segments.push({
          from: lastMaxDistancePoint,
          to: currentPoint,
          timestamp: currentVote.timestamp,
          strength: Math.min(distanceFromOrigin / maxDistance, 1),
          velocity,
          voteCount: 1,
          direction: this.calculateBearing(lastMaxDistancePoint, currentPoint)
        });
        
        maxDistanceFromOrigin = distanceFromOrigin;
        lastMaxDistancePoint = currentPoint;
      }
    }

    return {
      mode: 'geographic',
      segments,
      originPoints: [{
        location: origin,
        timestamp: sortedVotes[0].timestamp,
        influence: 1.0
      }],
      spreadMetrics: this.calculateSpreadMetrics(segments)
    };
  }

  // Helper methods
  private static createSpatialGrid(votes: VotePoint[], gridSize: number) {
    // Implementation would create a spatial grid for vote clustering
    // Simplified for brevity
    const grid: { votes: VotePoint[] }[] = [];
    // ... grid creation logic
    return grid;
  }

  private static calculateGeographicCenter(votes: VotePoint[]): [number, number] {
    const lat = votes.reduce((sum, v) => sum + v.latitude, 0) / votes.length;
    const lng = votes.reduce((sum, v) => sum + v.longitude, 0) / votes.length;
    return [lat, lng];
  }

  private static calculateDistance(point1: [number, number], point2: [number, number]): number {
    // Haversine formula for distance calculation
    const R = 6371; // Earth's radius in km
    const dLat = this.degreesToRadians(point2[0] - point1[0]);
    const dLon = this.degreesToRadians(point2[1] - point1[1]);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.degreesToRadians(point1[0])) * Math.cos(this.degreesToRadians(point2[0])) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private static calculateBearing(point1: [number, number], point2: [number, number]): number {
    const dLon = this.degreesToRadians(point2[1] - point1[1]);
    const lat1 = this.degreesToRadians(point1[0]);
    const lat2 = this.degreesToRadians(point2[0]);
    
    const y = Math.sin(dLon) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
    
    let bearing = Math.atan2(y, x);
    bearing = this.radiansToDegrees(bearing);
    bearing = (bearing + 360) % 360;
    
    return bearing;
  }

  private static degreesToRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  private static radiansToDegrees(radians: number): number {
    return radians * (180 / Math.PI);
  }

  private static interpolateColor(color1: string, color2: string, factor: number): string {
    // Simple color interpolation
    const hex1 = color1.replace('#', '');
    const hex2 = color2.replace('#', '');
    
    const r1 = parseInt(hex1.substr(0, 2), 16);
    const g1 = parseInt(hex1.substr(2, 2), 16);
    const b1 = parseInt(hex1.substr(4, 2), 16);
    
    const r2 = parseInt(hex2.substr(0, 2), 16);
    const g2 = parseInt(hex2.substr(2, 2), 16);
    const b2 = parseInt(hex2.substr(4, 2), 16);
    
    const r = Math.round(r1 + (r2 - r1) * factor);
    const g = Math.round(g1 + (g2 - g1) * factor);
    const b = Math.round(b1 + (b2 - b1) * factor);
    
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }

  private static calculateEntropy(values: number[]): number {
    const total = values.reduce((sum, val) => sum + val, 0);
    if (total === 0) return 0;
    
    return values.reduce((entropy, val) => {
      if (val === 0) return entropy;
      const p = val / total;
      return entropy - p * Math.log2(p);
    }, 0) / Math.log2(values.length); // Normalize to 0-1
  }

  private static groupVotesByTimeWindow(votes: VotePoint[], windowMinutes: number): Array<{ timestamp: Date; votes: VotePoint[] }> {
    // Group votes into time windows
    // Implementation would group votes by time intervals
    return []; // Simplified for brevity
  }

  private static identifyOriginPoints(timeWindows: any[]) {
    // Identify initial voting origin points
    return []; // Simplified for brevity
  }

  private static identifyViralOrigins(timeWindows: any[]) {
    // Identify viral spread origin points
    return []; // Simplified for brevity
  }

  private static calculateSpreadMetrics(segments: PathSegment[]) {
    if (segments.length === 0) {
      return {
        totalDistance: 0,
        averageVelocity: 0,
        peakVelocity: 0,
        directionality: 0,
        viralCoefficient: 0
      };
    }

    const totalDistance = segments.reduce((sum, seg) => 
      sum + this.calculateDistance(seg.from, seg.to), 0);
    const averageVelocity = segments.reduce((sum, seg) => sum + seg.velocity, 0) / segments.length;
    const peakVelocity = Math.max(...segments.map(seg => seg.velocity));
    
    // Calculate directionality (how consistent the direction is)
    const directions = segments.map(seg => seg.direction);
    const avgDirection = directions.reduce((sum, dir) => sum + dir, 0) / directions.length;
    const directionVariance = directions.reduce((sum, dir) => sum + Math.pow(dir - avgDirection, 2), 0) / directions.length;
    const directionality = Math.max(0, 1 - (directionVariance / 180)); // Normalize

    // Calculate viral coefficient (growth acceleration)
    const strengths = segments.map(seg => seg.strength);
    const viralCoefficient = strengths.length > 1 ? 
      (strengths[strengths.length - 1] - strengths[0]) / strengths.length : 0;

    return {
      totalDistance,
      averageVelocity,
      peakVelocity,
      directionality,
      viralCoefficient: Math.max(0, viralCoefficient)
    };
  }
} 