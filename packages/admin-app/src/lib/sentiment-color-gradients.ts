export interface PollOption {
  id: string;
  text: string;
  baseColor: string; // Original option color
  votes: number;
  percentage: number;
}

export interface SentimentColorConfig {
  mode: 'option_preference' | 'sentiment_strength' | 'consensus_level' | 'competitive_heat';
  polarization: 'low' | 'medium' | 'high';
  customGradients?: {
    [optionId: string]: {
      lowIntensity: string;
      midIntensity: string;
      highIntensity: string;
    };
  };
}

export interface ColoredVotePoint {
  latitude: number;
  longitude: number;
  optionId: string;
  timestamp: Date;
  sentimentColor: string;
  intensity: number; // 0-1
  metadata: {
    localConsensus: number;     // How much this area agrees (0-1)
    competitiveness: number;    // How contested this area is (0-1)
    influenceRadius: number;    // Geographic influence in meters
    temporalStrength: number;   // How recent/relevant (0-1)
  };
}

export interface GradientZone {
  bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  dominantOption: string;
  consensus: number;           // 0-1, how unified the votes are
  intensity: number;           // 0-1, vote density
  gradient: {
    center: string;           // Hex color at center
    edge: string;             // Hex color at edges
    falloff: 'linear' | 'exponential' | 'gaussian';
  };
  competitorOptions: Array<{
    optionId: string;
    influence: number;        // 0-1, how much this option challenges dominance
    color: string;
  }>;
}

export class SentimentColorGradientEngine {

  /**
   * Generate sentiment-based color gradients for vote visualization
   */
  static generateSentimentColors(
    votes: Array<{
      latitude: number;
      longitude: number;
      optionId: string;
      timestamp: Date;
    }>,
    options: PollOption[],
    config: SentimentColorConfig
  ): ColoredVotePoint[] {
    switch (config.mode) {
      case 'option_preference':
        return this.generateOptionPreferenceColors(votes, options, config);
      
      case 'sentiment_strength':
        return this.generateSentimentStrengthColors(votes, options, config);
      
      case 'consensus_level':
        return this.generateConsensusColors(votes, options, config);
      
      case 'competitive_heat':
        return this.generateCompetitiveHeatColors(votes, options, config);
      
      default:
        throw new Error(`Unknown color mode: ${config.mode}`);
    }
  }

  /**
   * OPTION PREFERENCE MODE
   * Colors based on which option dominates each area
   */
  private static generateOptionPreferenceColors(
    votes: any[],
    options: PollOption[],
    config: SentimentColorConfig
  ): ColoredVotePoint[] {
    const coloredVotes: ColoredVotePoint[] = [];
    const spatialGrid = this.createSpatialAnalysisGrid(votes, 0.01); // ~1km grid

    for (const vote of votes) {
      const localContext = this.getLocalVotingContext(vote, votes, 1000); // 1km radius
      const option = options.find(opt => opt.id === vote.optionId);
      
      if (!option) continue;

      // Calculate local dominance of this option
      const localOptionVotes = localContext.filter(v => v.optionId === vote.optionId).length;
      const localTotalVotes = localContext.length;
      const localDominance = localTotalVotes > 0 ? localOptionVotes / localTotalVotes : 0;

      // Calculate intensity based on local vote density
      const density = localTotalVotes / 20; // Normalize to typical density
      const intensity = Math.min(density, 1);

      // Generate dynamic color based on dominance and global strength
      const globalStrength = option.percentage / 100;
      const combinedStrength = (localDominance * 0.7) + (globalStrength * 0.3);

      let sentimentColor: string;
      
      if (config.customGradients && config.customGradients[vote.optionId]) {
        // Use custom gradient for this option
        const gradient = config.customGradients[vote.optionId];
        sentimentColor = this.interpolateGradient(gradient, combinedStrength);
      } else {
        // Generate dynamic gradient from base color
        sentimentColor = this.generateDynamicGradient(
          option.baseColor, 
          combinedStrength, 
          config.polarization
        );
      }

      // Calculate metadata
      const localConsensus = this.calculateLocalConsensus(localContext);
      const competitiveness = this.calculateCompetitiveness(localContext, options);
      const temporalStrength = this.calculateTemporalStrength(vote.timestamp);

      coloredVotes.push({
        latitude: vote.latitude,
        longitude: vote.longitude,
        optionId: vote.optionId,
        timestamp: vote.timestamp,
        sentimentColor,
        intensity,
        metadata: {
          localConsensus,
          competitiveness,
          influenceRadius: this.calculateInfluenceRadius(localTotalVotes),
          temporalStrength
        }
      });
    }

    return coloredVotes;
  }

  /**
   * SENTIMENT STRENGTH MODE
   * Colors based on how strongly people feel (agreement vs disagreement)
   */
  private static generateSentimentStrengthColors(
    votes: any[],
    options: PollOption[],
    config: SentimentColorConfig
  ): ColoredVotePoint[] {
    const coloredVotes: ColoredVotePoint[] = [];

    for (const vote of votes) {
      const localContext = this.getLocalVotingContext(vote, votes, 1500);
      const optionDistribution = this.calculateOptionDistribution(localContext, options);
      
      // Calculate sentiment strength metrics
      const entropy = this.calculateEntropy(optionDistribution.map(opt => opt.votes));
      const polarization = this.calculatePolarization(optionDistribution);
      const consensus = 1 - entropy; // High consensus = low entropy

      // Color based on sentiment strength
      let sentimentColor: string;
      
      if (consensus > 0.8) {
        // High consensus - use saturated colors
        const option = options.find(opt => opt.id === vote.optionId);
        sentimentColor = this.enhanceColorSaturation(option?.baseColor || '#888888', 0.9);
      } else if (polarization > 0.6) {
        // High polarization - use contrasting heated colors
        sentimentColor = this.interpolateColor('#FF4500', '#DC143C', polarization);
      } else {
        // Mixed sentiment - use neutral gradients
        sentimentColor = this.interpolateColor('#87CEEB', '#4682B4', consensus);
      }

      const intensity = Math.max(consensus, polarization);

      coloredVotes.push({
        latitude: vote.latitude,
        longitude: vote.longitude,
        optionId: vote.optionId,
        timestamp: vote.timestamp,
        sentimentColor,
        intensity,
        metadata: {
          localConsensus: consensus,
          competitiveness: polarization,
          influenceRadius: this.calculateInfluenceRadius(localContext.length),
          temporalStrength: this.calculateTemporalStrength(vote.timestamp)
        }
      });
    }

    return coloredVotes;
  }

  /**
   * CONSENSUS LEVEL MODE
   * Colors based on how unified or divided areas are
   */
  private static generateConsensusColors(
    votes: any[],
    options: PollOption[],
    config: SentimentColorConfig
  ): ColoredVotePoint[] {
    const coloredVotes: ColoredVotePoint[] = [];

    // Define consensus color spectrum
    const consensusSpectrum = {
      unanimous: '#00FF00',      // Green - complete agreement
      strong: '#7FFF00',         // Yellow-green - strong consensus  
      moderate: '#FFFF00',       // Yellow - moderate agreement
      weak: '#FFA500',           // Orange - weak consensus
      divided: '#FF4500',        // Red-orange - highly divided
      chaotic: '#FF0000'         // Red - no consensus
    };

    for (const vote of votes) {
      const localContext = this.getLocalVotingContext(vote, votes, 2000); // 2km radius for consensus
      const optionDistribution = this.calculateOptionDistribution(localContext, options);
      
      // Calculate consensus metrics
      const entropy = this.calculateEntropy(optionDistribution.map(opt => opt.votes));
      const giniCoefficient = this.calculateGiniCoefficient(optionDistribution.map(opt => opt.votes));
      const consensus = 1 - entropy; // Convert entropy to consensus score
      
      // Determine consensus level and assign color
      let sentimentColor: string;
      let consensusLevel: string;
      
      if (consensus > 0.9) {
        consensusLevel = 'unanimous';
        sentimentColor = consensusSpectrum.unanimous;
      } else if (consensus > 0.7) {
        consensusLevel = 'strong';
        sentimentColor = this.interpolateColor(consensusSpectrum.strong, consensusSpectrum.unanimous, (consensus - 0.7) / 0.2);
      } else if (consensus > 0.5) {
        consensusLevel = 'moderate';
        sentimentColor = this.interpolateColor(consensusSpectrum.moderate, consensusSpectrum.strong, (consensus - 0.5) / 0.2);
      } else if (consensus > 0.3) {
        consensusLevel = 'weak';
        sentimentColor = this.interpolateColor(consensusSpectrum.weak, consensusSpectrum.moderate, (consensus - 0.3) / 0.2);
      } else if (consensus > 0.1) {
        consensusLevel = 'divided';
        sentimentColor = this.interpolateColor(consensusSpectrum.divided, consensusSpectrum.weak, (consensus - 0.1) / 0.2);
      } else {
        consensusLevel = 'chaotic';
        sentimentColor = consensusSpectrum.chaotic;
      }

      const intensity = 1 - consensus; // Higher intensity for more division

      coloredVotes.push({
        latitude: vote.latitude,
        longitude: vote.longitude,
        optionId: vote.optionId,
        timestamp: vote.timestamp,
        sentimentColor,
        intensity,
        metadata: {
          localConsensus: consensus,
          competitiveness: giniCoefficient,
          influenceRadius: this.calculateInfluenceRadius(localContext.length),
          temporalStrength: this.calculateTemporalStrength(vote.timestamp)
        }
      });
    }

    return coloredVotes;
  }

  /**
   * COMPETITIVE HEAT MODE
   * Colors based on how contested/competitive each area is
   */
  private static generateCompetitiveHeatColors(
    votes: any[],
    options: PollOption[],
    config: SentimentColorConfig
  ): ColoredVotePoint[] {
    const coloredVotes: ColoredVotePoint[] = [];

    // Competitive heat color spectrum (cool to hot)
    const heatSpectrum = {
      cold: '#000080',      // Dark blue - no competition
      cool: '#0000FF',      // Blue - low competition
      warm: '#8A2BE2',      // Purple - moderate competition
      hot: '#FF4500',       // Orange-red - high competition
      blazing: '#FF0000'    // Red - extreme competition
    };

    for (const vote of votes) {
      const localContext = this.getLocalVotingContext(vote, votes, 1000);
      const optionDistribution = this.calculateOptionDistribution(localContext, options);
      
      // Calculate competitive metrics
      const competitiveness = this.calculateCompetitiveness(localContext, options);
      const marginOfVictory = this.calculateMarginOfVictory(optionDistribution);
      const volatility = this.calculateLocalVolatility(localContext, vote.timestamp);
      
      // Combined competition score
      const heatScore = (competitiveness * 0.5) + ((1 - marginOfVictory) * 0.3) + (volatility * 0.2);
      
      // Assign heat-based color
      let sentimentColor: string;
      
      if (heatScore > 0.8) {
        sentimentColor = heatSpectrum.blazing;
      } else if (heatScore > 0.6) {
        sentimentColor = this.interpolateColor(heatSpectrum.hot, heatSpectrum.blazing, (heatScore - 0.6) / 0.2);
      } else if (heatScore > 0.4) {
        sentimentColor = this.interpolateColor(heatSpectrum.warm, heatSpectrum.hot, (heatScore - 0.4) / 0.2);
      } else if (heatScore > 0.2) {
        sentimentColor = this.interpolateColor(heatSpectrum.cool, heatSpectrum.warm, (heatScore - 0.2) / 0.2);
      } else {
        sentimentColor = this.interpolateColor(heatSpectrum.cold, heatSpectrum.cool, heatScore / 0.2);
      }

      // Add pulsing effect for highest competition areas
      if (heatScore > 0.9) {
        sentimentColor = this.addPulsingEffect(sentimentColor, vote.timestamp);
      }

      coloredVotes.push({
        latitude: vote.latitude,
        longitude: vote.longitude,
        optionId: vote.optionId,
        timestamp: vote.timestamp,
        sentimentColor,
        intensity: heatScore,
        metadata: {
          localConsensus: 1 - competitiveness,
          competitiveness: heatScore,
          influenceRadius: this.calculateInfluenceRadius(localContext.length),
          temporalStrength: this.calculateTemporalStrength(vote.timestamp)
        }
      });
    }

    return coloredVotes;
  }

  /**
   * Generate gradient zones for area-based coloring
   */
  static generateGradientZones(
    votes: any[],
    options: PollOption[],
    config: SentimentColorConfig,
    gridSize: number = 0.01 // Degrees
  ): GradientZone[] {
    const zones: GradientZone[] = [];
    const grid = this.createSpatialAnalysisGrid(votes, gridSize);

    for (const cell of grid) {
      if (cell.votes.length < 3) continue; // Minimum votes for a meaningful zone

      const optionDistribution = this.calculateOptionDistribution(cell.votes, options);
      const dominantOption = optionDistribution.reduce((max, opt) => opt.votes > max.votes ? opt : max);
      
      if (dominantOption.votes === 0) continue;

      const consensus = dominantOption.votes / cell.votes.length;
      const intensity = Math.min(cell.votes.length / 10, 1); // Normalize density

      // Generate gradient colors
      const baseColor = options.find(opt => opt.id === dominantOption.id)?.baseColor || '#888888';
      const centerColor = this.enhanceColorSaturation(baseColor, consensus);
      const edgeColor = this.fadeColor(centerColor, 0.3);

      // Identify competing options
      const competitorOptions = optionDistribution
        .filter(opt => opt.id !== dominantOption.id && opt.votes > 0)
        .sort((a, b) => b.votes - a.votes)
        .slice(0, 2) // Top 2 competitors
        .map(opt => ({
          optionId: opt.id,
          influence: opt.votes / cell.votes.length,
          color: options.find(o => o.id === opt.id)?.baseColor || '#888888'
        }));

      zones.push({
        bounds: {
          north: cell.bounds.north,
          south: cell.bounds.south,
          east: cell.bounds.east,
          west: cell.bounds.west
        },
        dominantOption: dominantOption.id,
        consensus,
        intensity,
        gradient: {
          center: centerColor,
          edge: edgeColor,
          falloff: consensus > 0.7 ? 'gaussian' : 'linear'
        },
        competitorOptions
      });
    }

    return zones;
  }

  // Helper methods for color calculations
  private static getLocalVotingContext(centerVote: any, allVotes: any[], radiusMeters: number) {
    return allVotes.filter(vote => {
      const distance = this.calculateDistance(
        [centerVote.latitude, centerVote.longitude],
        [vote.latitude, vote.longitude]
      );
      return distance <= radiusMeters / 1000; // Convert to km
    });
  }

  private static calculateDistance(point1: [number, number], point2: [number, number]): number {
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

  private static degreesToRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  private static calculateOptionDistribution(votes: any[], options: PollOption[]) {
    const distribution = options.map(option => ({
      id: option.id,
      votes: votes.filter(v => v.optionId === option.id).length,
      percentage: 0
    }));

    const totalVotes = votes.length;
    distribution.forEach(opt => {
      opt.percentage = totalVotes > 0 ? (opt.votes / totalVotes) * 100 : 0;
    });

    return distribution;
  }

  private static calculateLocalConsensus(localVotes: any[]): number {
    const optionCounts = new Map<string, number>();
    localVotes.forEach(vote => {
      optionCounts.set(vote.optionId, (optionCounts.get(vote.optionId) || 0) + 1);
    });

    const counts = Array.from(optionCounts.values());
    const maxVotes = Math.max(...counts, 0);
    return localVotes.length > 0 ? maxVotes / localVotes.length : 0;
  }

  private static calculateCompetitiveness(localVotes: any[], options: PollOption[]): number {
    const distribution = this.calculateOptionDistribution(localVotes, options);
    const sortedVotes = distribution.map(opt => opt.votes).sort((a, b) => b - a);
    
    if (sortedVotes.length < 2 || sortedVotes[0] === 0) return 0;
    
    const firstPlace = sortedVotes[0];
    const secondPlace = sortedVotes[1];
    const margin = firstPlace - secondPlace;
    const totalVotes = localVotes.length;
    
    // High competitiveness when margin is small
    return totalVotes > 0 ? 1 - (margin / totalVotes) : 0;
  }

  private static calculateTemporalStrength(voteTimestamp: Date): number {
    const now = new Date().getTime();
    const voteTime = voteTimestamp.getTime();
    const hoursSinceVote = (now - voteTime) / (1000 * 60 * 60);
    
    // Decay function: newer votes have higher strength
    return Math.max(0, 1 - (hoursSinceVote / (24 * 7))); // 7-day decay
  }

  private static calculateInfluenceRadius(voteCount: number): number {
    // More votes = larger influence radius
    return Math.min(500 + (voteCount * 50), 2000); // 500m to 2km range
  }

  private static calculateEntropy(values: number[]): number {
    const total = values.reduce((sum, val) => sum + val, 0);
    if (total === 0) return 0;
    
    return values.reduce((entropy, val) => {
      if (val === 0) return entropy;
      const p = val / total;
      return entropy - p * Math.log2(p);
    }, 0) / Math.log2(values.length);
  }

  private static calculatePolarization(distribution: any[]): number {
    const sortedVotes = distribution.map(opt => opt.votes).sort((a, b) => b - a);
    if (sortedVotes.length < 2) return 0;
    
    const total = sortedVotes.reduce((sum, votes) => sum + votes, 0);
    if (total === 0) return 0;
    
    const topTwo = sortedVotes[0] + sortedVotes[1];
    return topTwo / total; // High when dominated by two options
  }

  private static calculateGiniCoefficient(values: number[]): number {
    const sortedValues = [...values].sort((a, b) => a - b);
    const n = sortedValues.length;
    const total = sortedValues.reduce((sum, val) => sum + val, 0);
    
    if (total === 0) return 0;
    
    let gini = 0;
    for (let i = 0; i < n; i++) {
      gini += (2 * (i + 1) - n - 1) * sortedValues[i];
    }
    
    return gini / (n * total);
  }

  private static calculateMarginOfVictory(distribution: any[]): number {
    const sortedVotes = distribution.map(opt => opt.votes).sort((a, b) => b - a);
    if (sortedVotes.length < 2) return 1; // No competition
    
    const total = sortedVotes.reduce((sum, votes) => sum + votes, 0);
    if (total === 0) return 0;
    
    const margin = sortedVotes[0] - sortedVotes[1];
    return margin / total;
  }

  private static calculateLocalVolatility(localVotes: any[], currentTime: Date): number {
    // Calculate how much voting patterns have changed recently
    const timeWindow = 60 * 60 * 1000; // 1 hour in milliseconds
    const recentVotes = localVotes.filter(vote => 
      currentTime.getTime() - vote.timestamp.getTime() < timeWindow
    );
    
    if (recentVotes.length === 0) return 0;
    
    // Compare recent pattern to overall pattern
    const recentPattern = new Map<string, number>();
    const overallPattern = new Map<string, number>();
    
    recentVotes.forEach(vote => {
      recentPattern.set(vote.optionId, (recentPattern.get(vote.optionId) || 0) + 1);
    });
    
    localVotes.forEach(vote => {
      overallPattern.set(vote.optionId, (overallPattern.get(vote.optionId) || 0) + 1);
    });
    
    // Calculate pattern difference (simplified volatility measure)
    let volatility = 0;
    const allOptions = new Set([...recentPattern.keys(), ...overallPattern.keys()]);
    
    for (const option of allOptions) {
      const recentPct = (recentPattern.get(option) || 0) / recentVotes.length;
      const overallPct = (overallPattern.get(option) || 0) / localVotes.length;
      volatility += Math.abs(recentPct - overallPct);
    }
    
    return Math.min(volatility, 1);
  }

  private static interpolateColor(color1: string, color2: string, factor: number): string {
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

  private static interpolateGradient(gradient: any, strength: number): string {
    if (strength < 0.5) {
      return this.interpolateColor(gradient.lowIntensity, gradient.midIntensity, strength * 2);
    } else {
      return this.interpolateColor(gradient.midIntensity, gradient.highIntensity, (strength - 0.5) * 2);
    }
  }

  private static generateDynamicGradient(baseColor: string, strength: number, polarization: string): string {
    const saturationMultiplier = polarization === 'high' ? 1.2 : polarization === 'medium' ? 1.0 : 0.8;
    return this.enhanceColorSaturation(baseColor, strength * saturationMultiplier);
  }

  private static enhanceColorSaturation(color: string, factor: number): string {
    // Convert hex to HSL, enhance saturation, convert back
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16) / 255;
    const g = parseInt(hex.substr(2, 2), 16) / 255;
    const b = parseInt(hex.substr(4, 2), 16) / 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;
    
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    
    // Enhance saturation
    s = Math.min(1, s * (1 + factor));
    
    // Convert back to RGB
    let newR, newG, newB;
    if (s === 0) {
      newR = newG = newB = l;
    } else {
      const hue2rgb = (p: number, q: number, t: number) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1/6) return p + (q - p) * 6 * t;
        if (t < 1/2) return q;
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
        return p;
      };
      
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      newR = hue2rgb(p, q, h + 1/3);
      newG = hue2rgb(p, q, h);
      newB = hue2rgb(p, q, h - 1/3);
    }
    
    const finalR = Math.round(newR * 255);
    const finalG = Math.round(newG * 255);
    const finalB = Math.round(newB * 255);
    
    return `#${finalR.toString(16).padStart(2, '0')}${finalG.toString(16).padStart(2, '0')}${finalB.toString(16).padStart(2, '0')}`;
  }

  private static fadeColor(color: string, alpha: number): string {
    // Add transparency to color
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  private static addPulsingEffect(color: string, timestamp: Date): string {
    // Add time-based pulsing effect for high-competition areas
    const pulseRate = 2000; // 2 second cycle
    const cycle = (timestamp.getTime() % pulseRate) / pulseRate;
    const intensity = 0.5 + 0.5 * Math.sin(cycle * 2 * Math.PI);
    
    return this.enhanceColorSaturation(color, intensity);
  }

  private static createSpatialAnalysisGrid(votes: any[], gridSize: number) {
    // Create spatial grid for analysis (simplified implementation)
    const grid: any[] = [];
    // ... grid creation logic would go here
    return grid;
  }
} 