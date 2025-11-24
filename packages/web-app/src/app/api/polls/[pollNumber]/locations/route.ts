import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { pollNumber } = await params;

    // Get poll first to check if it exists
    const poll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: { 
        id: true,
        userId: true,
        isAnonymous: true,
        user: {
          select: {
            id: true,
            userLevel: true
          }
        }
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Check access permissions
    const isLoggedIn = !!session?.user;
    const isPollCreator = isLoggedIn && session?.user?.id === poll.user.id;
    const isAdmin = isLoggedIn && session?.user?.userLevel?.toUpperCase() === 'ADMIN';
    const isAnonymousPoll = poll.isAnonymous;
    const userLevel = isLoggedIn ? session?.user?.userLevel?.toUpperCase() : null;
    
    // Access control
    const canAccessLocations = isLoggedIn && (
      isPollCreator || 
      isAdmin || 
      (isAnonymousPoll && userLevel === 'PLATINUM')
    );
    
    if (!canAccessLocations) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Get poll data to determine filter type
    const pollWithData = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: { defaultFilter: true }
    });

    // Determine filter type from defaultFilter
    let filterType: 'country' | 'continent' | 'state' | undefined;
    if (pollWithData?.defaultFilter) {
      if (pollWithData.defaultFilter === 'glo_bal') {
        filterType = 'country'; // Global filters show countries
      } else if (pollWithData.defaultFilter.includes('_inc') || pollWithData.defaultFilter.includes('_exc')) {
        const code = pollWithData.defaultFilter.split('_')[0];
        if (code.length === 3) {
          filterType = 'country';
        } else if (code.length === 2) {
          filterType = 'state';
        } else {
          filterType = 'continent';
        }
      }
    }
    // Comprehensive location mapping function
    const getCountryFromCoordinates = (lat: number, lng: number, filterType?: 'country' | 'continent' | 'state') => {
      if (!lat || !lng) return 'Others';
      
      // Major countries with precise boundaries
      if (lat >= 4.27 && lat <= 13.89 && lng >= 2.69 && lng <= 14.68) {
        return 'Nigeria';
      }
      if (lat >= 24.52 && lat <= 49.38 && lng >= -124.73 && lng <= -66.95) {
        return 'United States';
      }
      if (lat >= 49.9 && lat <= 60.85 && lng >= -8.65 && lng <= 1.77) {
        return 'United Kingdom';
      }
      if (lat >= 4.74 && lat <= 11.17 && lng >= -3.26 && lng <= 1.20) {
        return 'Ghana';
      }
      if (lat >= -34.84 && lat <= -22.13 && lng >= 16.34 && lng <= 32.89) {
        return 'South Africa';
      }
      if (lat >= -4.68 && lat <= 5.51 && lng >= 33.91 && lng <= 41.91) {
        return 'Kenya';
      }
      if (lat >= 22.0 && lat <= 31.67 && lng >= 24.70 && lng <= 37.0) {
        return 'Egypt';
      }
      if (lat >= 27.66 && lat <= 35.92 && lng >= -17.02 && lng <= -1.12) {
        return 'Morocco';
      }
      if (lat >= 19.0 && lat <= 37.0 && lng >= -8.67 && lng <= 12.0) {
        return 'Algeria';
      }
      if (lat >= 3.0 && lat <= 15.0 && lng >= 33.0 && lng <= 48.0) {
        return 'Ethiopia';
      }
      if (lat >= -12.0 && lat <= -1.0 && lng >= 29.0 && lng <= 41.0) {
        return 'Tanzania';
      }
      if (lat >= -1.0 && lat <= 4.0 && lng >= 29.0 && lng <= 35.0) {
        return 'Uganda';
      }
      if (lat >= -3.0 && lat <= -1.0 && lng >= 28.0 && lng <= 31.0) {
        return 'Rwanda';
      }
      if (lat >= 22.0 && lat <= 26.0 && lng >= 51.0 && lng <= 56.0) {
        return 'United Arab Emirates';
      }
      if (lat >= -44.0 && lat <= -10.0 && lng >= 113.0 && lng <= 154.0) {
        return 'Australia';
      }
      
      // NEW: West African countries based on database analysis
      if (lat >= 6.0 && lat <= 10.0 && lng >= -13.0 && lng <= -10.0) {
        return 'Sierra Leone';
      }
      if (lat >= 4.0 && lat <= 8.5 && lng >= -11.5 && lng <= -7.5) {
        return 'Liberia';
      }
      if (lat >= 6.0 && lat <= 11.0 && lng >= 0.5 && lng <= 2.0) {
        return 'Togo';
      }
      if (lat >= 12.0 && lat <= 17.0 && lng >= -18.0 && lng <= -11.0) {
        return 'Senegal';
      }
      if (lat >= 7.0 && lat <= 12.0 && lng >= -6.0 && lng <= -2.0) {
        return 'Ivory Coast';
      }
      if (lat >= 9.0 && lat <= 15.0 && lng >= -5.0 && lng <= 2.0) {
        return 'Burkina Faso';
      }
      if (lat >= 10.0 && lat <= 15.0 && lng >= -4.0 && lng <= 2.0) {
        return 'Mali';
      }
      if (lat >= 11.0 && lat <= 16.0 && lng >= -4.0 && lng <= 2.0) {
        return 'Niger';
      }
      if (lat >= 6.0 && lat <= 14.0 && lng >= 2.0 && lng <= 15.0) {
        return 'Cameroon';
      }
      if (lat >= 1.0 && lat <= 13.0 && lng >= 8.0 && lng <= 17.0) {
        return 'Chad';
      }
      
      // ADDITIONAL: More West African countries based on coordinate analysis
      if (lat >= 1.5 && lat <= 3.0 && lng >= 0.5 && lng <= 2.5) {
        return 'Togo';
      }
      if (lat >= 1.5 && lat <= 3.5 && lng >= 1.0 && lng <= 3.0) {
        return 'Benin';
      }
      if (lat >= 2.0 && lat <= 4.0 && lng >= 1.5 && lng <= 3.5) {
        return 'Togo';
      }
      if (lat >= 4.0 && lat <= 6.0 && lng >= 1.0 && lng <= 2.5) {
        return 'Ghana';
      }
      if (lat >= 5.0 && lat <= 7.0 && lng >= 1.0 && lng <= 3.0) {
        return 'Ghana';
      }
      if (lat >= 3.0 && lat <= 5.0 && lng >= 7.0 && lng <= 9.0) {
        return 'Nigeria';
      }
      if (lat >= 2.5 && lat <= 4.5 && lng >= 5.0 && lng <= 7.0) {
        return 'Nigeria';
      }
      if (lat >= 1.5 && lat <= 3.5 && lng >= 5.0 && lng <= 7.0) {
        return 'Nigeria';
      }
      if (lat >= 1.5 && lat <= 3.0 && lng >= 0.5 && lng <= 2.0) {
        return 'Togo';
      }
      if (lat >= 5.0 && lat <= 7.0 && lng >= 1.0 && lng <= 2.5) {
        return 'Ghana';
      }
      
      // Only use continent fallbacks if filterType is 'continent' or undefined
      if (filterType !== 'country') {
        // Continent-based fallbacks
        if (lat >= 35.0 && lat <= 70.0 && lng >= -10.0 && lng <= 40.0) {
          return 'Europe';
        }
        if (lat >= 10.0 && lat <= 55.0 && lng >= 30.0 && lng <= 180.0) {
          return 'Asia';
        }
        if (lat >= -35.0 && lat <= 35.0 && lng >= -20.0 && lng <= 50.0) {
          return 'Africa';
        }
        if (lat >= 10.0 && lat <= 70.0 && lng >= -170.0 && lng <= -50.0) {
          return 'North America';
        }
        if (lat >= -55.0 && lat <= 15.0 && lng >= -90.0 && lng <= -30.0) {
          return 'South America';
        }
      }
      
      // Fallback for unknown locations
      return 'Others';
    };

    // Get votes with location data for this poll
    const votes = await prisma.vote.findMany({
      where: {
        option: {
          pollNumber: pollNumber
        }
      },
      select: {
        latitude: true,
        longitude: true
      }
    });

    // Process votes and group by location
    const locationMap = new Map<string, number>();
    
    for (const vote of votes) {
      if (vote.latitude && vote.longitude) {
        const location = getCountryFromCoordinates(vote.latitude, vote.longitude, filterType);
        locationMap.set(location, (locationMap.get(location) || 0) + 1);
      }
    }

    // Convert to sorted array
    const locations = Array.from(locationMap.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10); // Limit to top 10 countries
    return NextResponse.json({ locations });
  } catch (error) {
    console.error('Locations API: Error fetching poll locations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch poll locations' },
      { status: 500 }
    );
  }
} 