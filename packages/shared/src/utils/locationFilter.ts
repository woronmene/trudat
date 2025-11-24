// Geographic coordinates for location filtering
export const GEOGRAPHIC_COORDINATES = {
  countries: {
    'nigeria': { bounds: { north: 13.9, south: 4.3, east: 14.7, west: 2.7 }, center: [9.0820, 8.6753] },
    'ghana': { bounds: { north: 11.2, south: 4.7, east: 1.2, west: -3.3 }, center: [7.9465, -1.0232] },
    'kenya': { bounds: { north: 5.0, south: -4.7, east: 41.9, west: 33.9 }, center: [-0.0236, 37.9062] },
    'south-africa': { bounds: { north: -22.1, south: -34.8, east: 32.9, west: 16.5 }, center: [-30.5595, 22.9375] },
    'egypt': { bounds: { north: 31.7, south: 22.0, east: 36.9, west: 25.0 }, center: [26.8206, 30.8025] },
    'usa': { bounds: { north: 49.4, south: 24.4, east: -66.9, west: -125.0 }, center: [39.8283, -98.5795] },
    'canada': { bounds: { north: 83.1, south: 41.7, east: -52.6, west: -141.0 }, center: [56.1304, -106.3468] },
    'uk': { bounds: { north: 60.9, south: 49.9, east: 1.8, west: -8.6 }, center: [55.3781, -3.4360] },
    'germany': { bounds: { north: 55.1, south: 47.3, east: 15.0, west: 5.9 }, center: [51.1657, 10.4515] },
    'france': { bounds: { north: 51.1, south: 41.3, east: 9.6, west: -5.1 }, center: [46.2276, 2.2137] },
    'china': { bounds: { north: 53.6, south: 18.2, east: 135.1, west: 73.6 }, center: [35.8617, 104.1954] },
    'india': { bounds: { north: 37.1, south: 6.8, east: 97.4, west: 68.2 }, center: [20.5937, 78.9629] },
    'japan': { bounds: { north: 45.5, south: 24.0, east: 146.0, west: 122.9 }, center: [36.2048, 138.2529] },
    'brazil': { bounds: { north: 5.3, south: -33.8, east: -34.8, west: -73.9 }, center: [-14.2350, -51.9253] },
    'argentina': { bounds: { north: -21.8, south: -55.1, east: -53.6, west: -73.6 }, center: [-38.4161, -63.6167] },
    'australia': { bounds: { north: -10.7, south: -43.6, east: 153.6, west: 113.0 }, center: [-25.2744, 133.7751] }
  },
  cities: {
    'lagos': { lat: 6.5244, lng: 3.3792, country: 'nigeria' },
    'abuja': { lat: 9.0820, lng: 7.3986, country: 'nigeria' },
    'kano': { lat: 11.9914, lng: 8.5317, country: 'nigeria' },
    'ibadan': { lat: 7.3964, lng: 3.8966, country: 'nigeria' },
    'port-harcourt': { lat: 4.8156, lng: 7.0498, country: 'nigeria' },
    'accra': { lat: 5.5600, lng: -0.2057, country: 'ghana' },
    'nairobi': { lat: -1.2921, lng: 36.8219, country: 'kenya' },
    'johannesburg': { lat: -26.2041, lng: 28.0473, country: 'south-africa' },
    'cairo': { lat: 30.0444, lng: 31.2357, country: 'egypt' },
    'new-york': { lat: 40.7128, lng: -74.0060, country: 'usa' },
    'los-angeles': { lat: 34.0522, lng: -118.2437, country: 'usa' },
    'toronto': { lat: 43.6532, lng: -79.3832, country: 'canada' },
    'london': { lat: 51.5074, lng: -0.1278, country: 'uk' },
    'berlin': { lat: 52.5200, lng: 13.4050, country: 'germany' },
    'paris': { lat: 48.8566, lng: 2.3522, country: 'france' },
    'beijing': { lat: 39.9042, lng: 116.4074, country: 'china' },
    'mumbai': { lat: 19.0760, lng: 72.8777, country: 'india' },
    'tokyo': { lat: 35.6762, lng: 139.6503, country: 'japan' },
    'sao-paulo': { lat: -23.5505, lng: -46.6333, country: 'brazil' },
    'buenos-aires': { lat: -34.6118, lng: -58.3960, country: 'argentina' },
    'sydney': { lat: -33.8688, lng: 151.2093, country: 'australia' }
  }
};

// Helper function to calculate distance between two points
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Check if coordinates are within country bounds
function isWithinCountryBounds(latitude: number, longitude: number, country: string): boolean {
  const countryData = GEOGRAPHIC_COORDINATES.countries[country as keyof typeof GEOGRAPHIC_COORDINATES.countries];
  if (!countryData) return false;

  const { bounds } = countryData;
  return latitude >= bounds.south && latitude <= bounds.north &&
         longitude >= bounds.west && longitude <= bounds.east;
}

// Check if coordinates are within city radius
function isWithinCityRadius(latitude: number, longitude: number, city: string): boolean {
  const cityData = GEOGRAPHIC_COORDINATES.cities[city as keyof typeof GEOGRAPHIC_COORDINATES.cities];
  if (!cityData) return false;

  const distance = calculateDistance(latitude, longitude, cityData.lat, cityData.lng);
  return distance <= 50; // 50km radius
}

// Get country name from coordinates (simple version)
export function getCountryFromCoordinatesSimple(latitude: number, longitude: number): string {
  // Nigeria (roughly 4-14°N, 3-15°E)
  if (latitude >= 4 && latitude <= 14 && longitude >= 3 && longitude <= 15) return 'Nigeria';
  
  // United States (roughly 25-50°N, -125 to -65°W)
  if (latitude >= 25 && latitude <= 50 && longitude >= -125 && longitude <= -65) return 'United States';
  
  // United Kingdom (roughly 50-60°N, -8 to 2°E)
  if (latitude >= 50 && latitude <= 60 && longitude >= -8 && longitude <= 2) return 'United Kingdom';
  
  // Germany (roughly 47-55°N, 6-15°E)
  if (latitude >= 47 && latitude <= 55 && longitude >= 6 && longitude <= 15) return 'Germany';
  
  // India (roughly 8-37°N, 68-97°E)
  if (latitude >= 8 && latitude <= 37 && longitude >= 68 && longitude <= 97) return 'India';
  
  // China (roughly 18-54°N, 73-135°E)
  if (latitude >= 18 && latitude <= 54 && longitude >= 73 && longitude <= 135) return 'China';
  
  // Brazil (roughly -34 to 6°N, -74 to -34°W)
  if (latitude >= -34 && latitude <= 6 && longitude >= -74 && longitude <= -34) return 'Brazil';
  
  // Australia (roughly -44 to -10°N, 113-154°E)
  if (latitude >= -44 && latitude <= -10 && longitude >= 113 && longitude <= 154) return 'Australia';
  
  return 'Unknown';
}

// Check if a vote passes location filters
export function passesLocationFilter(
  latitude: number | null,
  longitude: number | null,
  filterType: string | null,
  filterLocations: string[] | null
): boolean {
  // If no location data, only pass if no filters are applied
  if (!latitude || !longitude) {
    return filterType === 'GLOBAL' || !filterType;
  }

  // If no filters, always pass
  if (!filterType || filterType === 'GLOBAL' || !filterLocations || filterLocations.length === 0) {
    return true;
  }

  // Check if vote location matches any of the filter locations
  const voteLocation = getCountryFromCoordinatesSimple(latitude, longitude);
  const isInFilteredLocation = filterLocations.some(location => {
    const locationLower = location.toLowerCase();
    
    // Check if it's a country
    if (GEOGRAPHIC_COORDINATES.countries[locationLower as keyof typeof GEOGRAPHIC_COORDINATES.countries]) {
      return isWithinCountryBounds(latitude, longitude, locationLower);
    }
    
    // Check if it's a city
    if (GEOGRAPHIC_COORDINATES.cities[locationLower as keyof typeof GEOGRAPHIC_COORDINATES.cities]) {
      return isWithinCityRadius(latitude, longitude, locationLower);
    }
    
    // Check if it's a partial match (e.g., "Nigeria" in "Lagos, Nigeria")
    return voteLocation.toLowerCase().includes(locationLower) || 
           locationLower.includes(voteLocation.toLowerCase());
  });

  return filterType === 'INCLUDE' ? isInFilteredLocation : !isInFilteredLocation;
}

// Location filter types
export type LocationFilterType = 'GLOBAL' | 'INCLUDE' | 'EXCLUDE';

// Location filter interface
export interface LocationFilter {
  type: LocationFilterType;
  locations: string[];
  isActive: boolean;
  totalVotes?: number;
  filteredVotes?: number;
  filteredOutVotes?: number;
} 