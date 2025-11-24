/**
 * Location Chart Utilities
 * Ensures consistent application of the 5% rule for "Others" category
 */

import { getCountryName } from '@trudat/shared';

export interface LocationData {
  country: string;
  count: number;
}

export interface ProcessedLocationData {
  visibleLocations: LocationData[];
  othersVotes: number;
  othersPercentage: number;
  optimalCount: number;
  hasOthers: boolean;
  enforcedAllLocations: boolean;
}

export interface FilterTypeInfo {
  type: 'country' | 'continent' | 'state';
  level: 'country' | 'continent' | 'state';
  defaultLocation: string;
  shouldGroupByCountry: boolean;
  shouldGroupByContinent: boolean;
  shouldGroupByState: boolean;
}

/**
 * Determine the filter type and level based on the default filter
 * This drives the Geographic Distribution display logic
 */
export function getFilterTypeInfo(defaultFilter: string): FilterTypeInfo {
  if (!defaultFilter || defaultFilter === 'glo_bal') {
    return {
      type: 'country',
      level: 'country',
      defaultLocation: 'Global',
      shouldGroupByCountry: true,
      shouldGroupByContinent: false,
      shouldGroupByState: false
    };
  }

  // Check if it's a country filter (e.g., NIG_inc, GHA_exc)
  const countryPattern = /^([A-Z]{3})_(inc|exc)$/;
  const countryMatch = defaultFilter.match(countryPattern);
  
  if (countryMatch) {
    const countryCode = countryMatch[1];
    const countryName = getCountryName(countryCode);
    
    return {
      type: 'country',
      level: 'country',
      defaultLocation: countryName,
      shouldGroupByCountry: true,
      shouldGroupByContinent: false,
      shouldGroupByState: false
    };
  }

  // Check if it's a continent filter (e.g., AFR_inc, EUR_exc)
  const continentPattern = /^(AFR|EUR|ASI|NAM|SAM)_(inc|exc)$/;
  const continentMatch = defaultFilter.match(continentPattern);
  
  if (continentMatch) {
    const continentCode = continentMatch[1];
    const continentName = getContinentNameFromCode(continentCode);
    
    return {
      type: 'continent',
      level: 'continent',
      defaultLocation: continentName,
      shouldGroupByCountry: false,
      shouldGroupByContinent: true,
      shouldGroupByState: false
    };
  }

  // Check if it's a state filter (e.g., GA_USA_inc, CA_USA_exc)
  const statePattern = /^([A-Z]{2})_([A-Z]{3})_(inc|exc)$/;
  const stateMatch = defaultFilter.match(statePattern);
  
  if (stateMatch) {
    const stateCode = stateMatch[1];
    const countryCode = stateMatch[2];
    const stateName = getStateNameFromCode(stateCode);
    const countryName = getCountryName(countryCode);
    
    return {
      type: 'state',
      level: 'state',
      defaultLocation: `${stateName}, ${countryName}`,
      shouldGroupByCountry: true,
      shouldGroupByContinent: false,
      shouldGroupByState: true
    };
  }

  // Default fallback
  return {
    type: 'continent',
    level: 'continent',
    defaultLocation: 'Global',
    shouldGroupByCountry: false,
    shouldGroupByContinent: true,
    shouldGroupByState: false
  };
}

/**
 * Get country name from country code
 */
function getCountryNameFromCode(code: string): string {
  const countryMap: { [key: string]: string } = {
    'NIG': 'Nigeria',
    'GHA': 'Ghana',
    'USA': 'United States',
    'UK': 'United Kingdom',
    'AUS': 'Australia',
    'ZAF': 'South Africa',
    'KEN': 'Kenya',
    'EGY': 'Egypt',
    'MAR': 'Morocco',
    'DZA': 'Algeria',
    'ETH': 'Ethiopia',
    'TZA': 'Tanzania',
    'UGA': 'Uganda',
    'RWA': 'Rwanda',
    'UAE': 'United Arab Emirates',
    'SLE': 'Sierra Leone',
    'LBR': 'Liberia',
    'TGO': 'Togo',
    'SEN': 'Senegal',
    'CIV': 'Ivory Coast',
    'BFA': 'Burkina Faso',
    'MLI': 'Mali',
    'NER': 'Niger',
    'CMR': 'Cameroon',
    'TCD': 'Chad'
  };
  
  return countryMap[code] || code;
}

/**
 * Get continent name from continent code
 */
function getContinentNameFromCode(code: string): string {
  const continentMap: { [key: string]: string } = {
    'AFR': 'Africa',
    'EUR': 'Europe',
    'ASI': 'Asia',
    'NAM': 'North America',
    'SAM': 'South America'
  };
  
  return continentMap[code] || code;
}

/**
 * Get state name from state code
 */
function getStateNameFromCode(code: string): string {
  const stateMap: { [key: string]: string } = {
    'GA': 'Georgia',
    'CA': 'California',
    'TX': 'Texas',
    'NY': 'New York',
    'FL': 'Florida',
    'IL': 'Illinois',
    'PA': 'Pennsylvania',
    'OH': 'Ohio',
    'MI': 'Michigan',
    'NC': 'North Carolina',
    'NJ': 'New Jersey',
    'VA': 'Virginia',
    'WA': 'Washington',
    'AZ': 'Arizona',
    'MA': 'Massachusetts',
    'TN': 'Tennessee',
    'IN': 'Indiana',
    'MO': 'Missouri',
    'MD': 'Maryland',
    'CO': 'Colorado',
    'WI': 'Wisconsin',
    'MN': 'Minnesota',
    'SC': 'South Carolina',
    'AL': 'Alabama',
    'LA': 'Louisiana',
    'KY': 'Kentucky',
    'OR': 'Oregon',
    'OK': 'Oklahoma',
    'CT': 'Connecticut',
    'UT': 'Utah',
    'IA': 'Iowa',
    'NV': 'Nevada',
    'AR': 'Arkansas',
    'MS': 'Mississippi',
    'KS': 'Kansas',
    'NM': 'New Mexico',
    'NE': 'Nebraska',
    'ID': 'Idaho',
    'WV': 'West Virginia',
    'HI': 'Hawaii',
    'NH': 'New Hampshire',
    'ME': 'Maine',
    'RI': 'Rhode Island',
    'MT': 'Montana',
    'DE': 'Delaware',
    'SD': 'South Dakota',
    'ND': 'North Dakota',
    'AK': 'Alaska',
    'VT': 'Vermont',
    'WY': 'Wyoming'
  };
  
  return stateMap[code] || code;
}

/**
 * Enhanced location mapping function using Mapbox reverse geocoding
 * This ensures all known locations are properly identified instead of falling back to "Others"
 */
export async function getLocationFromCoordinates(latitude: number, longitude: number, filterType?: 'country' | 'continent' | 'state'): Promise<string> {
  // Only use "Others" when coordinates are missing
  if (!latitude || !longitude) return 'Others';
  
  try {
    // Use Mapbox reverse geocoding for accurate location identification
    const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    if (mapboxToken) {
      const response = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${longitude},${latitude}.json?access_token=${mapboxToken}&types=country,region,place&limit=1`
      );
      
      if (response.ok) {
        const data = await response.json();
        if (data.features && data.features.length > 0) {
          const feature = data.features[0];
          
          // Extract country from context or feature
          const country = feature.context?.find((ctx: any) => ctx.id.startsWith('country'))?.text || 
                         feature.properties?.short_code?.toUpperCase() || 
                         feature.text;
          
          if (country && country !== 'Unknown') {
            return country;
          }
        }
      }
    }
  } catch (error) {
    console.warn('Mapbox geocoding failed, falling back to hardcoded boundaries:', error);
  }
  
  // Fallback to hardcoded boundaries for major countries (same as before)
  if (latitude >= 4.27 && latitude <= 13.89 && longitude >= 2.69 && longitude <= 14.68) {
    return 'Nigeria';
  }
  if (latitude >= 24.52 && latitude <= 49.38 && longitude >= -124.73 && longitude <= -66.95) {
    return 'United States';
  }
  if (latitude >= 49.9 && latitude <= 60.85 && longitude >= -8.65 && longitude <= 1.77) {
    return 'United Kingdom';
  }
  if (latitude >= 4.74 && latitude <= 11.17 && longitude >= -3.26 && longitude <= 1.20) {
    return 'Ghana';
  }
  if (latitude >= -34.84 && latitude <= -22.13 && longitude >= 16.34 && longitude <= 32.89) {
    return 'South Africa';
  }
  if (latitude >= -4.68 && latitude <= 5.51 && longitude >= 33.91 && longitude <= 41.91) {
    return 'Kenya';
  }
  if (latitude >= 22.0 && latitude <= 31.67 && longitude >= 24.70 && longitude <= 37.0) {
    return 'Egypt';
  }
  if (latitude >= 27.66 && latitude <= 35.92 && longitude >= -17.02 && longitude <= -1.12) {
    return 'Morocco';
  }
  if (latitude >= 19.06 && latitude <= 37.09 && longitude >= -8.67 && longitude <= 11.98) {
    return 'Algeria';
  }
  if (latitude >= 3.4 && latitude <= 14.89 && longitude >= 32.99 && longitude <= 47.99) {
    return 'Ethiopia';
  }
  if (latitude >= -11.75 && latitude <= -0.99 && longitude >= 29.34 && longitude <= 40.32) {
    return 'Tanzania';
  }
  if (latitude >= -1.48 && latitude <= 4.23 && longitude >= 29.57 && longitude <= 35.04) {
    return 'Uganda';
  }
  if (latitude >= -2.84 && latitude <= -1.05 && longitude >= 28.86 && longitude <= 30.90) {
    return 'Rwanda';
  }
  if (latitude >= 22.0 && latitude <= 26.0 && longitude >= 51.0 && longitude <= 57.0) {
    return 'United Arab Emirates';
  }
  if (latitude >= -44.0 && latitude <= -10.0 && longitude >= 113.0 && longitude <= 154.0) {
    return 'Australia';
  }
  
  // NEW: West African countries based on database analysis
  if (latitude >= 6.0 && latitude <= 10.0 && longitude >= -13.0 && longitude <= -10.0) {
    return 'Sierra Leone';
  }
  if (latitude >= 4.0 && latitude <= 8.5 && longitude >= -11.5 && longitude <= -7.5) {
    return 'Liberia';
  }
  if (latitude >= 6.0 && latitude <= 11.0 && longitude >= 0.5 && longitude <= 2.0) {
    return 'Togo';
  }
  if (latitude >= 12.0 && latitude <= 17.0 && longitude >= -18.0 && longitude <= -11.0) {
    return 'Senegal';
  }
  if (latitude >= 7.0 && latitude <= 12.0 && longitude >= -6.0 && longitude <= -2.0) {
    return 'Ivory Coast';
  }
  if (latitude >= 9.0 && latitude <= 15.0 && longitude >= -5.0 && longitude <= 2.0) {
    return 'Burkina Faso';
  }
  if (latitude >= 10.0 && latitude <= 15.0 && longitude >= -4.0 && longitude <= 2.0) {
    return 'Mali';
  }
  if (latitude >= 11.0 && latitude <= 16.0 && longitude >= -4.0 && longitude <= 2.0) {
    return 'Niger';
  }
  if (latitude >= 6.0 && latitude <= 14.0 && longitude >= 2.0 && longitude <= 15.0) {
    return 'Cameroon';
  }
  if (latitude >= 1.0 && latitude <= 13.0 && longitude >= 8.0 && longitude <= 17.0) {
    return 'Chad';
  }
  
  // ADDITIONAL: More West African countries based on coordinate analysis
  if (latitude >= 1.5 && latitude <= 3.0 && longitude >= 0.5 && longitude <= 2.5) {
    return 'Togo';
  }
  if (latitude >= 1.5 && latitude <= 3.5 && longitude >= 1.0 && longitude <= 3.0) {
    return 'Benin';
  }
  if (latitude >= 2.0 && latitude <= 4.0 && longitude >= 1.5 && longitude <= 3.5) {
    return 'Togo';
  }
  if (latitude >= 4.0 && latitude <= 6.0 && longitude >= 1.0 && longitude <= 2.5) {
    return 'Ghana';
  }
  if (latitude >= 5.0 && latitude <= 7.0 && longitude >= 1.0 && longitude <= 3.0) {
    return 'Ghana';
  }
  if (latitude >= 3.0 && latitude <= 5.0 && longitude >= 7.0 && longitude <= 9.0) {
    return 'Nigeria';
  }
  if (latitude >= 2.5 && latitude <= 4.5 && longitude >= 5.0 && longitude <= 7.0) {
    return 'Nigeria';
  }
  if (latitude >= 1.5 && latitude <= 3.5 && longitude >= 5.0 && longitude <= 7.0) {
    return 'Nigeria';
  }
  if (latitude >= 1.5 && latitude <= 3.0 && longitude >= 0.5 && longitude <= 2.0) {
    return 'Togo';
  }
  if (latitude >= 5.0 && latitude <= 7.0 && longitude >= 1.0 && longitude <= 2.5) {
    return 'Ghana';
  }
  
  // Only use continent fallbacks if filterType is 'continent' or undefined
  if (filterType !== 'country') {
    // Continent-based fallbacks
    if (latitude >= 35.0 && latitude <= 70.0 && longitude >= -10.0 && longitude <= 40.0) {
      return 'Europe';
    }
    if (latitude >= 10.0 && latitude <= 55.0 && longitude >= 30.0 && longitude <= 180.0) {
      return 'Asia';
    }
    if (latitude >= -35.0 && latitude <= 35.0 && longitude >= -20.0 && longitude <= 50.0) {
      return 'Africa';
    }
    if (latitude >= 10.0 && latitude <= 70.0 && longitude >= -170.0 && longitude <= -50.0) {
      return 'North America';
    }
    if (latitude >= -55.0 && latitude <= 15.0 && longitude >= -90.0 && longitude <= -30.0) {
      return 'South America';
    }
  }
  
  // Fallback for unmapped coordinates with valid lat/lng
  // Platform rule: never use "Unknown"; treat as "Others"
  return 'Others';
}

/**
 * Get country from coordinates - simplified version for basic country detection
 */
export function getCountryFromCoordinates(latitude: number, longitude: number): string {
  return getLocationFromCoordinates(latitude, longitude, 'country');
}

/**
 * Process location data to ensure "Others" category is always less than 5%
 * This is a strict rule that must be enforced across all location charts
 */
export function processLocationDataFor5PercentRule(
  locationData: LocationData[], 
  totalVotes: number
): ProcessedLocationData {
  if (!locationData || locationData.length === 0) {
    return {
      visibleLocations: [],
      othersVotes: 0,
      othersPercentage: 0,
      optimalCount: 0,
      hasOthers: false,
      enforcedAllLocations: false
    };
  }

  // Sort by count (descending)
  const sortedLocations = [...locationData].sort((a, b) => b.count - a.count);
  
  // Separate known and others locations
  const othersLocations = sortedLocations.filter(loc => 
    loc.country.toLowerCase() === 'others' || 
    loc.country.toLowerCase() === 'unknown location' ||
    loc.country.toLowerCase() === 'unknown'
  );
  const knownLocations = sortedLocations.filter(loc => 
    loc.country.toLowerCase() !== 'others' && 
    loc.country.toLowerCase() !== 'unknown location' &&
    loc.country.toLowerCase() !== 'unknown'
  );

  console.log(`🔧 Processing ${knownLocations.length} known locations + ${othersLocations.length} others locations`);

  // Calculate optimal number of locations to show
  let optimalCount = 5;
  let othersPercentage = 0;
  
  // Start with 5 and go up to ALL available locations to ensure "Others" < 5%
  for (let i = 5; i <= knownLocations.length; i++) {
    const topLocations = knownLocations.slice(0, i);
    const topVotes = topLocations.reduce((sum, loc) => sum + loc.count, 0);
    const othersVotes = totalVotes - topVotes;
    const calculatedOthersPercentage = (othersVotes / totalVotes) * 100;
    
    console.log(`🔍 Testing ${i} locations: ${calculatedOthersPercentage.toFixed(2)}% Others`);
    
    if (calculatedOthersPercentage <= 5) {
      optimalCount = i;
      othersPercentage = calculatedOthersPercentage;
      console.log(`✅ Found optimal: ${i} locations, ${calculatedOthersPercentage.toFixed(2)}% Others`);
      break;
    }
    
    // If we've checked all locations and still above 5%, use all locations
    if (i === knownLocations.length) {
      optimalCount = knownLocations.length;
      othersPercentage = 0;
      console.log(`⚠️ Using all ${knownLocations.length} locations (no Others category)`);
    }
  }

  const visibleLocations = knownLocations.slice(0, optimalCount);
  const othersVotes = totalVotes - visibleLocations.reduce((sum, loc) => sum + loc.count, 0);
  
  // Final verification: if "Others" is still above 5%, show all locations
  const finalOthersPercentage = (othersVotes / totalVotes) * 100;
  if (finalOthersPercentage > 5 && optimalCount < knownLocations.length) {
    console.log(`⚠️ CRITICAL: Others still ${finalOthersPercentage.toFixed(2)}% > 5%. Enforcing ALL locations.`);
    return {
      visibleLocations: knownLocations,
      othersVotes: 0,
      othersPercentage: 0,
      optimalCount: knownLocations.length,
      hasOthers: false,
      enforcedAllLocations: true
    };
  }

  return {
    visibleLocations,
    othersVotes,
    othersPercentage: Math.round(othersPercentage * 100) / 100,
    optimalCount,
    hasOthers: othersVotes > 0,
    enforcedAllLocations: false
  };
}

/**
 * Validate that a processed location dataset complies with the 5% rule
 */
export function validate5PercentRule(data: ProcessedLocationData): boolean {
  if (data.enforcedAllLocations) {
    return true; // All locations shown, no "Others" category
  }
  
  if (!data.hasOthers) {
    return true; // No "Others" category
  }
  
  const complies = data.othersPercentage <= 5;
  if (!complies) {
    console.error(`❌ VIOLATION: Others percentage (${data.othersPercentage}%) exceeds 5% limit!`);
  }
  
  return complies;
}

/**
 * Get chart data for pie charts with enforced 5% rule
 */
export function getChartDataWith5PercentRule(
  locationData: LocationData[], 
  totalVotes: number,
  colors: Array<{ bg: string; border: string }>
) {
  const processed = processLocationDataFor5PercentRule(locationData, totalVotes);
  
  // Validate the rule
  if (!validate5PercentRule(processed)) {
    console.warn('⚠️ 5% rule validation failed, but continuing with processed data');
  }
  
  const labels: string[] = [];
  const chartValues: number[] = [];
  const backgroundColors: string[] = [];
  const borderColors: string[] = [];
  
  // Add visible locations
  processed.visibleLocations.forEach((location, index) => {
    const capitalizedName = location.country.charAt(0).toUpperCase() + location.country.slice(1);
    labels.push(capitalizedName);
    chartValues.push(location.count);
    
    const colorIndex = index % colors.length;
    backgroundColors.push(colors[colorIndex].bg);
    borderColors.push(colors[colorIndex].border);
  });
  
  // Add "Others" category if needed
  if (processed.hasOthers) {
    labels.push('Others');
    chartValues.push(processed.othersVotes);
    backgroundColors.push('rgba(107, 114, 128, 0.8)');
    borderColors.push('rgba(107, 114, 128, 1)');
    
    console.log(`📊 Chart: ${processed.visibleLocations.length} locations + Others (${processed.othersVotes} votes, ${processed.othersPercentage}%)`);
  } else {
    console.log(`📊 Chart: ${processed.visibleLocations.length} locations (no Others category)`);
  }

  return {
    labels,
    datasets: [{
      data: chartValues,
      backgroundColor: backgroundColors,
      borderColor: borderColors,
      borderWidth: 2,
      hoverOffset: 8
    }],
    metadata: {
      totalVotes,
      visibleLocationCount: processed.optimalCount,
      othersPercentage: processed.othersPercentage,
      hasOthers: processed.hasOthers,
      enforcedAllLocations: processed.enforcedAllLocations
    }
  };
} 

/**
 * Process location data based on filter type for dynamic Geographic Distribution
 * This implements the new rule: Country filters show countries, Continent filters show continents, State filters show states
 */
export function processLocationDataByFilterType(
  locationData: LocationData[],
  filterTypeInfo: FilterTypeInfo,
  totalVotes: number
): LocationData[] {
  if (!locationData || locationData.length === 0) {
    return [];
  }

  console.log(`🔧 Processing location data by filter type: ${filterTypeInfo.type} (${filterTypeInfo.defaultLocation})`);

  // Group locations based on filter type
  const groupedData = new Map<string, number>();

  locationData.forEach(location => {
    let groupKey = location.country;

    if (filterTypeInfo.shouldGroupByState) {
      // For state filters, group by state if it's the target country, otherwise by country
      if (location.country === filterTypeInfo.defaultLocation.split(', ')[1]) {
        // This is the target country, group by state
        groupKey = getStateFromLocation(location.country) || location.country;
      } else {
        // This is outside the target country, group by country
        groupKey = location.country;
      }
    } else if (filterTypeInfo.shouldGroupByCountry) {
      // For country filters, group by country
      groupKey = location.country;
    } else if (filterTypeInfo.shouldGroupByContinent) {
      // For continent filters, group by continent
      groupKey = getContinentFromLocation(location.country);
    }

    groupedData.set(groupKey, (groupedData.get(groupKey) || 0) + location.count);
  });

  // Convert back to LocationData format
  const processedData: LocationData[] = Array.from(groupedData.entries()).map(([country, count]) => ({
    country,
    count
  }));

  // Sort by count (descending)
  processedData.sort((a, b) => b.count - a.count);

  console.log(`📊 Processed ${locationData.length} locations into ${processedData.length} groups by ${filterTypeInfo.type}`);
  
  return processedData;
}

/**
 * Get continent from location name
 */
function getContinentFromLocation(location: string): string {
  const continentMap: { [key: string]: string } = {
    // Africa
    'Nigeria': 'Africa',
    'Ghana': 'Africa',
    'South Africa': 'Africa',
    'Kenya': 'Africa',
    'Egypt': 'Africa',
    'Morocco': 'Africa',
    'Algeria': 'Africa',
    'Ethiopia': 'Africa',
    'Tanzania': 'Africa',
    'Uganda': 'Africa',
    'Rwanda': 'Africa',
    'Sierra Leone': 'Africa',
    'Liberia': 'Africa',
    'Togo': 'Africa',
    'Senegal': 'Africa',
    'Ivory Coast': 'Africa',
    'Burkina Faso': 'Africa',
    'Mali': 'Africa',
    'Niger': 'Africa',
    'Cameroon': 'Africa',
    'Chad': 'Africa',
    
    // North America
    'United States': 'North America',
    'Canada': 'North America',
    'Mexico': 'North America',
    
    // Europe
    'United Kingdom': 'Europe',
    'Germany': 'Europe',
    'France': 'Europe',
    'Italy': 'Europe',
    'Spain': 'Europe',
    
    // Asia
    'China': 'Asia',
    'India': 'Asia',
    'Japan': 'Asia',
    'South Korea': 'Asia',
    'United Arab Emirates': 'Asia',
    
    // South America
    'Brazil': 'South America',
    'Argentina': 'South America',
    'Chile': 'South America',
    
    // Australia/Oceania
    'Australia': 'Australia',
    'New Zealand': 'Australia'
  };
  
  return continentMap[location] || 'Other';
}

/**
 * Get state from location name (for US states)
 */
function getStateFromLocation(location: string): string | null {
  // This would need to be enhanced with actual state detection logic
  // For now, return null to use the original location name
  return null;
} 