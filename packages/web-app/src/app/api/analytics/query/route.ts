import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// Pre-prepared geographic coordinates for faster querying
const GEOGRAPHIC_COORDINATES = {
  continents: {
    'africa': { bounds: { north: 37.0, south: -34.8, east: 51.4, west: -17.0 } },
    'asia': { bounds: { north: 81.8, south: -10.0, east: 180.0, west: 26.0 } },
    'europe': { bounds: { north: 71.0, south: 35.0, east: 40.0, west: -10.0 } },
    'north-america': { bounds: { north: 83.0, south: 7.0, east: -52.0, west: -168.0 } },
    'south-america': { bounds: { north: 12.0, south: -56.0, east: -34.0, west: -81.0 } },
    'australia': { bounds: { north: -10.0, south: -44.0, east: 154.0, west: 113.0 } },
    'antarctica': { bounds: { north: -60.0, south: -90.0, east: 180.0, west: -180.0 } }
  },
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

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { pollNumber, query } = body;

    if (!pollNumber || pollNumber === 'all') {
      return NextResponse.json({ error: 'Valid poll number is required' }, { status: 400 });
    }

    if (!query) {
      return NextResponse.json({ error: 'Query object is required' }, { status: 400 });
    }

    // Find the poll
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: {
        id: true,
        userId: true,
        title: true,
        secureHash: true,
        isAnonymous: true
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Check if user has access to this poll's analytics
    const isCreator = poll.userId === session.user.id;
    const isAdmin = session.user.role === 'admin';
    const userLevel = session.user.userLevel;
    
    // Get poll details to check if it's anonymous
    const pollDetails = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: { isAnonymous: true }
    });
    
    const isAnonymousPoll = pollDetails?.isAnonymous || false;
    
    // Import the analytics access function
    const { canAccessAdvancedAnalytics } = await import('@/lib/analytics-access');
    
    // Access control using the same logic as other analytics routes
    const canAccess = isCreator || isAdmin || canAccessAdvancedAnalytics(userLevel || 'bronze', isCreator, isAnonymousPoll);
    
    if (!canAccess) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Build the base query
    let whereClause: any = { pollNumber: poll.secureHash };

    // Apply filters
    if (query.filters?.dateRange) {
      whereClause.createdAt = {
        gte: new Date(query.filters.dateRange.start),
        lte: new Date(query.filters.dateRange.end)
      };
    }

    if (query.filters?.options?.length) {
      whereClause.optionId = { in: query.filters.options };
    }

    // Get votes with user data including age field
    const votes = await prisma.vote.findMany({
      where: whereClause,
      select: {
        id: true,
        optionId: true,
        userId: true,
        createdAt: true,
        pollNumber: true,
        latitude: true,
        longitude: true,
        user: {
          select: {
            age: true,
            gender: true,
            dateOfBirth: true
          }
        }
      }
    });

    // Fetch option data separately to avoid ObjectId conversion issues
    const optionIds = [...new Set(votes.map(vote => vote.optionId))];
    const options = await prisma.option.findMany({
      where: {
        id: { in: optionIds }
      },
      select: {
        id: true,
        text: true,
        color: true
      }
    });

    // Create maps for quick lookup
    const optionMap = new Map(options.map(option => [option.id, option]));

    // Combine votes with their options (user data is already included in votes)
    const votesWithOptions = votes.map(vote => ({
      ...vote,
      option: optionMap.get(vote.optionId) || null
    })).filter(vote => vote.option !== null);

    // Apply demographic filters in memory (since we need complex logic)
    let filteredVotes = votesWithOptions.filter(vote => {
      // Gender filter
      if (query.filters?.gender?.length && vote.user?.gender) {
        const userGender = vote.user.gender.toLowerCase();
        if (!query.filters.gender.includes(userGender)) {
          return false;
        }
      }

      // Age range filter - optimized to use age field
      if (query.filters?.ageRanges?.length) {
        let ageRange = '';
        const age = vote.user?.age;
        
        if (age !== null && age !== undefined) {
          // Use pre-calculated age field for faster processing
        if (age < 18) ageRange = 'Under 18';
        else if (age < 25) ageRange = '18-24';
        else if (age < 35) ageRange = '25-34';
        else if (age < 45) ageRange = '35-44';
        else if (age < 55) ageRange = '45-54';
        else if (age < 65) ageRange = '55-64';
        else ageRange = '65+';
        } else if (vote.user?.dateOfBirth) {
          // Fallback to dateOfBirth calculation if age field is not available
          const birthDate = new Date(vote.user.dateOfBirth);
          const calculatedAge = new Date().getFullYear() - birthDate.getFullYear();
          
          if (calculatedAge < 18) ageRange = 'Under 18';
          else if (calculatedAge < 25) ageRange = '18-24';
          else if (calculatedAge < 35) ageRange = '25-34';
          else if (calculatedAge < 45) ageRange = '35-44';
          else if (calculatedAge < 55) ageRange = '45-54';
          else if (calculatedAge < 65) ageRange = '55-64';
          else ageRange = '65+';
        }
        
        if (ageRange && !query.filters.ageRanges.includes(ageRange)) {
          return false;
        }
      }

      // Geographic filters using pre-prepared coordinates
      if (query.filters?.geographicFilters) {
        const geoFilters = query.filters.geographicFilters;
        
        // Check if vote has location data
        if (vote.latitude && vote.longitude) {
          let passesGeoFilter = true;
          
          // Check continent filters
          if (geoFilters.continents?.length) {
            const inContinent = geoFilters.continents.some((continent: string) => {
              const bounds = GEOGRAPHIC_COORDINATES.continents[continent as keyof typeof GEOGRAPHIC_COORDINATES.continents];
              if (!bounds) return false;
              return vote.latitude! >= bounds.bounds.south && 
                     vote.latitude! <= bounds.bounds.north && 
                     vote.longitude! >= bounds.bounds.west && 
                     vote.longitude! <= bounds.bounds.east;
            });
            if (!inContinent) passesGeoFilter = false;
          }
          
          // Check country filters
          if (geoFilters.countries?.length && passesGeoFilter) {
            const inCountry = geoFilters.countries.some((country: string) => {
              const bounds = GEOGRAPHIC_COORDINATES.countries[country as keyof typeof GEOGRAPHIC_COORDINATES.countries];
              if (!bounds) return false;
              return vote.latitude! >= bounds.bounds.south && 
                     vote.latitude! <= bounds.bounds.north && 
                     vote.longitude! >= bounds.bounds.west && 
                     vote.longitude! <= bounds.bounds.east;
            });
            if (!inCountry) passesGeoFilter = false;
          }
          
          // Check city filters
          if (geoFilters.cities?.length && passesGeoFilter) {
            const inCity = geoFilters.cities.some((city: string) => {
              const cityData = GEOGRAPHIC_COORDINATES.cities[city as keyof typeof GEOGRAPHIC_COORDINATES.cities];
              if (!cityData) return false;
              // Use a radius of ~50km for city matching
              const distance = calculateDistance(
                vote.latitude!, vote.longitude!,
                cityData.lat, cityData.lng
              );
              return distance <= 50;
            });
            if (!inCity) passesGeoFilter = false;
          }
          
          if (!passesGeoFilter) return false;
        } else {
          // If no location data and geographic filters are applied, exclude the vote
          if (geoFilters.continents?.length || geoFilters.countries?.length || geoFilters.cities?.length) {
            return false;
          }
        }
      }

      // Legacy location filter (for backward compatibility)
      if (query.filters?.locations?.length) {
        // Skip votes without real location data
        if (!vote.latitude || !vote.longitude) {
          return false;
        }
      }

      return true;
    });

    // Aggregate results based on groupBy
    const results = aggregateResults(filteredVotes, query.groupBy || []);

    // Sort results
    if (query.sortBy) {
      results.sort((a, b) => {
        const aValue = a[query.sortBy!.field] || 0;
        const bValue = b[query.sortBy!.field] || 0;
        return query.sortBy!.order === 'asc' ? aValue - bValue : bValue - aValue;
      });
    }

    const response = {
      query,
      totalVotes: filteredVotes.length,
      results,
      summary: {
        totalFilteredVotes: filteredVotes.length,
        totalOriginalVotes: votesWithOptions.length,
        filterReduction: votesWithOptions.length > 0 ? ((votesWithOptions.length - filteredVotes.length) / votesWithOptions.length * 100).toFixed(1) + '%' : '0%'
      }
    };

    return NextResponse.json(response);

  } catch (error) {
    // Log error without exposing sensitive details
    console.error('Analytics query error:', error instanceof Error ? error.message : 'Unknown error');
    
    return NextResponse.json({ 
      error: 'Internal server error'
    }, { status: 500 });
  }
}

// Helper function to calculate distance between two points
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

function aggregateResults(votes: any[], groupBy: string[]) {
  const groups = new Map<string, any>();
  const uniqueUsers = new Set<string>(); // Track unique users for demographics

  // First, get unique votes (latest vote per user) for consistent counting
  const userLatestVotes = new Map<string, any>();
  
  votes.forEach(vote => {
    // Skip votes with null options
    if (!vote.option) {
      return;
    }

    const userId = vote.userId;
    if (!userLatestVotes.has(userId) || 
        vote.createdAt > userLatestVotes.get(userId).createdAt) {
      userLatestVotes.set(userId, vote);
    }
  });

  // Use unique votes for all calculations
  const uniqueVotes = Array.from(userLatestVotes.values());

  uniqueVotes.forEach(vote => {
    // Create group key based on groupBy fields
    const groupKey = groupBy.map(field => {
      switch (field) {
        case 'gender':
          return vote.user?.gender?.toLowerCase() || 'unknown';
        case 'ageRange':
          const age = vote.user?.age;
          if (age !== null && age !== undefined) {
            // Use pre-calculated age field for faster processing
          if (age < 18) return 'Under 18';
          else if (age < 25) return '18-24';
          else if (age < 35) return '25-34';
          else if (age < 45) return '35-44';
          else if (age < 55) return '45-54';
          else if (age < 65) return '55-64';
          else return '65+';
          } else if (vote.user?.dateOfBirth) {
            // Fallback to dateOfBirth calculation if age field is not available
            const birthDate = new Date(vote.user.dateOfBirth);
            const calculatedAge = new Date().getFullYear() - birthDate.getFullYear();
            if (calculatedAge < 18) return 'Under 18';
            else if (calculatedAge < 25) return '18-24';
            else if (calculatedAge < 35) return '25-34';
            else if (calculatedAge < 45) return '35-44';
            else if (calculatedAge < 55) return '45-54';
            else if (calculatedAge < 65) return '55-64';
            else return '65+';
          }
          return 'unknown';
        case 'location':
          // Use geographic data if available, otherwise return Others
          if (vote.latitude && vote.longitude) {
            // Find the closest city
            let closestCity = 'Others';
            let minDistance = Infinity;
            
            Object.entries(GEOGRAPHIC_COORDINATES.cities).forEach(([cityName, cityData]) => {
              const distance = calculateDistance(vote.latitude, vote.longitude, cityData.lat, cityData.lng);
              if (distance < minDistance && distance <= 50) {
                minDistance = distance;
                closestCity = cityName;
              }
            });
            
            return closestCity;
          } else {
            // No GPS coordinates available
            return 'Others';
          }
        case 'option':
          return vote.option?.text || 'unknown';
        case 'date':
          return vote.createdAt.toISOString().split('T')[0];
        default:
          return 'unknown';
      }
    }).join('|');

    if (!groups.has(groupKey)) {
      groups.set(groupKey, {
        count: 0,
        percentage: 0,
        uniqueUsers: new Set(), // Track unique users for this group
        gender: groupBy.includes('gender') ? vote.user?.gender?.toLowerCase() || 'unknown' : undefined,
        ageRange: groupBy.includes('ageRange') ? (() => {
          if (!vote.user?.dateOfBirth) return 'unknown';
          const birthDate = new Date(vote.user.dateOfBirth);
          const age = new Date().getFullYear() - birthDate.getFullYear();
          if (age < 18) return 'Under 18';
          else if (age < 25) return '18-24';
          else if (age < 35) return '25-34';
          else if (age < 45) return '35-44';
          else if (age < 55) return '45-54';
          else if (age < 65) return '55-64';
          else return '65+';
        })() : undefined,
        location: groupBy.includes('location') ? (() => {
          if (vote.latitude && vote.longitude) {
            let closestCity = 'Others';
            let minDistance = Infinity;
            
            Object.entries(GEOGRAPHIC_COORDINATES.cities).forEach(([cityName, cityData]) => {
              const distance = calculateDistance(vote.latitude, vote.longitude, cityData.lat, cityData.lng);
              if (distance < minDistance && distance <= 50) {
                minDistance = distance;
                closestCity = cityName;
              }
            });
            
            return closestCity;
          } else {
            return 'Others';
          }
        })() : undefined,
        option: groupBy.includes('option') ? vote.option?.text || 'unknown' : undefined,
        date: groupBy.includes('date') ? vote.createdAt.toISOString().split('T')[0] : undefined,
        optionColor: vote.option?.color
      });
    }

    const group = groups.get(groupKey);
    
    // For all metrics, count unique users (latest vote per user)
      if (vote.user?.id) {
        group.uniqueUsers.add(vote.user.id);
        uniqueUsers.add(vote.user.id);
    }
  });

  // Calculate final counts and percentages
  const totalUniqueUsers = uniqueUsers.size;

  groups.forEach(group => {
    // For all metrics, use unique user count
      group.count = group.uniqueUsers.size;
      group.percentage = totalUniqueUsers > 0 ? (group.count / totalUniqueUsers * 100).toFixed(1) : 0;
      delete group.uniqueUsers; // Clean up the Set
  });

  return Array.from(groups.values());
} 