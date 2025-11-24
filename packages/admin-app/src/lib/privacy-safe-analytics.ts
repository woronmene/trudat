// Privacy-safe analytics system
// This ensures we provide useful analytics without exposing sensitive user data

export interface PrivacySafeLocation {
  country: string;
  region?: string;
  city?: string;
  // NO GPS coordinates - only general location
}

export interface PrivacySafeVoteData {
  optionId: string;
  optionText: string;
  optionColor: string;
  voteCount: number;
  percentage: number;
  // NO user IDs, timestamps, or GPS coordinates
}

export interface PrivacySafeAnalytics {
  totalVotes: number;
  uniqueVoters: number;
  options: PrivacySafeVoteData[];
  demographics: {
    gender: { [key: string]: number };
    ageRanges: { [key: string]: number };
    userLevels: { [key: string]: number };
  };
  geographicDistribution: {
    countries: { [key: string]: number };
    regions: { [key: string]: number };
  };
  timeDistribution: {
    hourly: { [key: string]: number };
    daily: { [key: string]: number };
  };
  // NO individual user data, NO GPS coordinates
}

// Convert GPS coordinates to general location (country/region only)
export function gpsToPrivacySafeLocation(lat: number, lng: number): PrivacySafeLocation {
  // This is a simplified version - in production, use a proper geocoding service
  // that only returns country/region level data
  
  // Example mapping (simplified)
  if (lat >= 49 && lat <= 60 && lng >= -8 && lng <= 2) {
    return { country: 'United Kingdom', region: 'Europe' };
  } else if (lat >= 25 && lat <= 49 && lng >= -125 && lng <= -66) {
    return { country: 'United States', region: 'North America' };
  } else if (lat >= 35 && lat <= 70 && lng >= -10 && lng <= 40) {
    return { country: 'Europe', region: 'Europe' };
  } else if (lat >= -35 && lat <= 35 && lng >= 20 && lng <= 180) {
    return { country: 'Asia', region: 'Asia' };
  } else if (lat >= -35 && lat <= 35 && lng >= -180 && lng <= -20) {
    return { country: 'Americas', region: 'Americas' };
  } else if (lat >= -35 && lat <= 35 && lng >= -20 && lng <= 20) {
    return { country: 'Africa', region: 'Africa' };
  } else {
    return { country: 'Unknown', region: 'Unknown' };
  }
}

// Sanitize vote data for public consumption
export function sanitizeVoteData(votes: any[]): PrivacySafeVoteData[] {
  const optionMap = new Map<string, { count: number; text: string; color: string }>();
  
  votes.forEach(vote => {
    if (vote.optionId && vote.option) {
      const existing = optionMap.get(vote.optionId);
      if (existing) {
        existing.count++;
      } else {
        optionMap.set(vote.optionId, {
          count: 1,
          text: vote.option.text,
          color: vote.option.color
        });
      }
    }
  });
  
  const totalVotes = Array.from(optionMap.values()).reduce((sum, opt) => sum + opt.count, 0);
  
  return Array.from(optionMap.entries()).map(([optionId, data]) => ({
    optionId,
    optionText: data.text,
    optionColor: data.color,
    voteCount: data.count,
    percentage: totalVotes > 0 ? Math.round((data.count / totalVotes) * 1000) / 10 : 0
  }));
}

// Create privacy-safe demographics
export function createPrivacySafeDemographics(votes: any[]): any {
  const genderCounts: { [key: string]: number } = {};
  const ageCounts: { [key: string]: number } = {};
  const levelCounts: { [key: string]: number } = {};
  
  votes.forEach(vote => {
    if (vote.user) {
      // Gender
      const gender = vote.user.gender?.toLowerCase() || 'unknown';
      genderCounts[gender] = (genderCounts[gender] || 0) + 1;
      
      // Age range (anonymized) - optimized to use age field
      const age = vote.user.age;
      let ageRange = '';
      if (age !== null && age !== undefined) {
        // Use pre-calculated age field for faster processing
        if (age < 18) ageRange = 'Under 18';
        else if (age < 25) ageRange = '18-24';
        else if (age < 35) ageRange = '25-34';
        else if (age < 45) ageRange = '35-44';
        else if (age < 55) ageRange = '45-54';
        else if (age < 65) ageRange = '55-64';
        else ageRange = '65+';
      } else if (vote.user.dateOfBirth) {
        // Fallback to dateOfBirth calculation if age field is not available
        const calculatedAge = new Date().getFullYear() - new Date(vote.user.dateOfBirth).getFullYear();
        if (calculatedAge < 18) ageRange = 'Under 18';
        else if (calculatedAge < 25) ageRange = '18-24';
        else if (calculatedAge < 35) ageRange = '25-34';
        else if (calculatedAge < 45) ageRange = '35-44';
        else if (calculatedAge < 55) ageRange = '45-54';
        else if (calculatedAge < 65) ageRange = '55-64';
        else ageRange = '65+';
      }
        
      ageCounts[ageRange] = (ageCounts[ageRange] || 0) + 1;
      
      // User level
      const level = vote.user.userLevel?.toLowerCase() || 'unknown';
      levelCounts[level] = (levelCounts[level] || 0) + 1;
    }
  });
  
  return {
    gender: genderCounts,
    ageRanges: ageCounts,
    userLevels: levelCounts
  };
}

// Create privacy-safe geographic distribution
export function createPrivacySafeGeographicDistribution(votes: any[]): any {
  const countryCounts: { [key: string]: number } = {};
  const regionCounts: { [key: string]: number } = {};
  
  votes.forEach(vote => {
    if (vote.latitude && vote.longitude) {
      const location = gpsToPrivacySafeLocation(vote.latitude, vote.longitude);
      countryCounts[location.country] = (countryCounts[location.country] || 0) + 1;
      regionCounts[location.region || 'Unknown'] = (regionCounts[location.region || 'Unknown'] || 0) + 1;
    }
  });
  
  return {
    countries: countryCounts,
    regions: regionCounts
  };
}

// Create privacy-safe time distribution
export function createPrivacySafeTimeDistribution(votes: any[]): any {
  const hourlyCounts: { [key: string]: number } = {};
  const dailyCounts: { [key: string]: number } = {};
  
  votes.forEach(vote => {
    if (vote.createdAt) {
      const date = new Date(vote.createdAt);
      const hour = date.getHours();
      const day = date.toISOString().split('T')[0];
      
      hourlyCounts[hour.toString()] = (hourlyCounts[hour.toString()] || 0) + 1;
      dailyCounts[day] = (dailyCounts[day] || 0) + 1;
    }
  });
  
  return {
    hourly: hourlyCounts,
    daily: dailyCounts
  };
}

// Main function to create privacy-safe analytics
export function createPrivacySafeAnalytics(votes: any[]): PrivacySafeAnalytics {
  const uniqueVoters = new Set(votes.map(v => v.userId)).size;
  
  return {
    totalVotes: votes.length,
    uniqueVoters,
    options: sanitizeVoteData(votes),
    demographics: createPrivacySafeDemographics(votes),
    geographicDistribution: createPrivacySafeGeographicDistribution(votes),
    timeDistribution: createPrivacySafeTimeDistribution(votes)
  };
}

// For heat maps - only show aggregated data by region
export function createPrivacySafeHeatMapData(votes: any[]): Array<{ region: string; count: number; color: string }> {
  const regionMap = new Map<string, { count: number; colors: string[] }>();
  
  votes.forEach(vote => {
    if (vote.latitude && vote.longitude) {
      const location = gpsToPrivacySafeLocation(vote.latitude, vote.longitude);
      const region = location.region || location.country;
      
      const existing = regionMap.get(region);
      if (existing) {
        existing.count++;
        if (!existing.colors.includes(vote.option?.color)) {
          existing.colors.push(vote.option?.color);
        }
      } else {
        regionMap.set(region, {
          count: 1,
          colors: [vote.option?.color || '#4A90E2']
        });
      }
    }
  });
  
  return Array.from(regionMap.entries()).map(([region, data]) => ({
    region,
    count: data.count,
    color: data.colors[0] // Use first color as dominant
  }));
} 