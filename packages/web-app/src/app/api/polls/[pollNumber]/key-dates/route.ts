import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { passesLocationFilter } from '@trudat/shared';

// Helper function to determine which user levels a user can see
function getVisibleUserLevels(userLevel: 'bronze' | 'silver' | 'gold' | 'platinum'): string[] {
  const levelHierarchy = ['bronze', 'silver', 'gold', 'platinum'];
  const userLevelIndex = levelHierarchy.indexOf(userLevel);
  
  // Users can see key dates for their level and all levels below
  return levelHierarchy.slice(0, userLevelIndex + 1);
}

// UserLevel middleware: filter milestones by maxDaysBack and maxKeyDates
function filterMarkersByUserLevel(milestones, userLevel, pollCreatedAt) {
  const accessLimits = {
    bronze: { maxDaysBack: 7, maxKeyDates: 1 },
    silver: { maxDaysBack: 30, maxKeyDates: 5 },
    gold: { maxDaysBack: 90, maxKeyDates: 15 },
    platinum: { maxDaysBack: 365, maxKeyDates: 50 }
  };
  const level = typeof userLevel === 'string' ? userLevel.toLowerCase() : 'bronze';
  const { maxDaysBack, maxKeyDates } = accessLimits[level] || accessLimits['bronze'];
  const pollCreationDate = new Date(pollCreatedAt);
  // Only include milestones within maxDaysBack from poll creation
  const filtered = milestones.filter(m => {
    const markerDate = new Date(m.date);
    const daysFromCreation = (markerDate - pollCreationDate) / (1000 * 60 * 60 * 24);
    return daysFromCreation <= maxDaysBack;
  });
  // Only include up to maxKeyDates
  return filtered.slice(0, maxKeyDates);
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    // Await params as required by Next.js 15
    const { pollNumber } = await params;
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    // Normalize userLevel from query: accept numeric (1-4) or string (bronze|silver|gold|platinum)
    const rawUserLevel = searchParams.get('userLevel');
    let userLevel: number = 1; // default bronze
    let levelKey: 'bronze' | 'silver' | 'gold' | 'platinum' = 'bronze';
    if (rawUserLevel) {
      const lower = rawUserLevel.toLowerCase();
      if (lower === 'bronze') { userLevel = 1; levelKey = 'bronze'; }
      else if (lower === 'silver') { userLevel = 2; levelKey = 'silver'; }
      else if (lower === 'gold') { userLevel = 3; levelKey = 'gold'; }
      else if (lower === 'platinum') { userLevel = 4; levelKey = 'platinum'; }
      else {
        const parsed = parseInt(rawUserLevel);
        if (!isNaN(parsed)) {
          userLevel = Math.min(Math.max(parsed, 1), 4);
          switch (userLevel) {
            case 1: levelKey = 'bronze'; break;
            case 2: levelKey = 'silver'; break;
            case 3: levelKey = 'gold'; break;
            case 4: levelKey = 'platinum'; break;
          }
        }
      }
    }
    const showLocationFilter = searchParams.get('showLocationFilter') === 'true';
    const eventType = searchParams.get('type'); // For specific event type queries
    const filterKey = searchParams.get('filter');
    const rawSelectorParam = searchParams.get('selector'); // Optional: JSON-serialized LocationSelector
    
    // Parse selector parameter
    let selector: any = null;
    if (rawSelectorParam) {
      try {
        const decodedSelector = decodeURIComponent(rawSelectorParam);
        selector = JSON.parse(decodedSelector);
      } catch (error) {
        console.error('Error parsing selector:', error);
      }
    }

    // SPECIAL CASE: If requesting poll_creation, don't require date range (production safety)
    if (eventType === 'poll_creation') {
      // Get Poll Created marker without date filtering (can be from any date)
      const pollCreatedMarker = await prisma.keyDate.findFirst({
        where: {
          pollNumber,
          eventType: 'poll_creation'
        },
        orderBy: {
          date: 'asc' // Get the earliest one if multiple exist
        }
      });

      if (pollCreatedMarker) {
        return NextResponse.json({
          keyDates: [{
            id: pollCreatedMarker.id,
            eventType: pollCreatedMarker.eventType,
            eventTitle: pollCreatedMarker.eventTitle,
            date: pollCreatedMarker.date.toISOString(),
            priority: pollCreatedMarker.priority,
            mkAnalytics: pollCreatedMarker.mkAnalytics,
            filterInfo: pollCreatedMarker.filterInfo,
            isLive: pollCreatedMarker.isLive,
            tooltip: pollCreatedMarker.tooltip
          }]
        });
      } else {
        return NextResponse.json({ keyDates: [] });
      }
    }

    // Regular case: require date range for other queries
    if (!startDate || !endDate) {
      return NextResponse.json(
        { error: 'Start date and end date are required' },
        { status: 400 }
      );
    }

    // Fix date parsing to handle malformed date strings
    let parsedStartDate: Date;
    let parsedEndDate: Date;
    
    try {
      // Clean up the date strings by removing invalid parts and ensuring proper format
      let cleanStartDate = startDate;
      let cleanEndDate = endDate;
      
      // Remove milliseconds and timezone issues
      if (cleanStartDate.includes('.')) {
        cleanStartDate = cleanStartDate.split('.')[0] + 'Z';
      }
      if (cleanEndDate.includes('.')) {
        cleanEndDate = cleanEndDate.split('.')[0] + 'Z';
      }
      
      // Ensure they end with Z for UTC
      if (!cleanStartDate.endsWith('Z')) {
        cleanStartDate += 'Z';
      }
      if (!cleanEndDate.endsWith('Z')) {
        cleanEndDate += 'Z';
      }
      
      parsedStartDate = new Date(cleanStartDate);
      parsedEndDate = new Date(cleanEndDate);
      
      // Validate the dates
      if (isNaN(parsedStartDate.getTime()) || isNaN(parsedEndDate.getTime())) {
        const now = new Date();
        parsedStartDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); // 30 days ago
        parsedEndDate = now;
      } else {
        console.log('Successfully parsed dates:', { 
          startDate: parsedStartDate.toISOString(), 
          endDate: parsedEndDate.toISOString() 
        });
      }
    } catch (error) {
      const now = new Date();
      parsedStartDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); // 30 days ago
      parsedEndDate = now;
    }

    // levelKey already computed above alongside userLevel

    // Try to get poll.markers with multi-filter support
    const pollWithMarkers = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: {
        markers: true,
        createdAt: true,
        title: true,
        locationFilterType: true,
        locationFilterLocations: true,
        options: {
          select: {
            id: true,
            text: true,
            color: true
          }
        }
      }
    });

    // Check for new multi-filter format first
    if (pollWithMarkers?.markers) {
      // Determine which filter to use based on selector or filterKey
      let selectedFilter = filterKey || pollWithMarkers.defaultFilter || 'glo_bal';
      
      // If selector is provided, try to find matching filter key
      if (selector && !filterKey) {
        if (selector.type === 'country' && selector.mode === 'include') {
          const countryFilterKey = `${selector.value}_inc`;
          if (pollWithMarkers.markers[countryFilterKey]) {
            selectedFilter = countryFilterKey;
          }
        } else if (selector.type === 'country' && selector.mode === 'exclude') {
          const countryFilterKey = `${selector.value}_exc`;
          if (pollWithMarkers.markers[countryFilterKey]) {
            selectedFilter = countryFilterKey;
          }
        }
      }
      
      // Fallback to available filters if selected filter doesn't exist
      if (!pollWithMarkers.markers[selectedFilter]) {
        selectedFilter = pollWithMarkers.markers['glo_bal'] ? 'glo_bal' : Object.keys(pollWithMarkers.markers).find(k => k !== 'metadata') || 'glo_bal';
      }
      
      const filterData = pollWithMarkers.markers[selectedFilter];
      if (filterData && Array.isArray(filterData.milestones)) {
        // Apply userLevel middleware to milestones (pass string key, not numeric)
        const filteredMilestones = filterMarkersByUserLevel(filterData.milestones, levelKey, pollWithMarkers.createdAt);
        return NextResponse.json({ milestones: filteredMilestones, filter: selectedFilter });
      }
    }
    
    // Fallback to old format for backward compatibility
    if (pollWithMarkers?.markers?.milestones && pollWithMarkers.markers.milestones.length > 0) {
      // Convert milestones to keyDates format expected by TimeBar
      let keyDates = pollWithMarkers.markers.milestones.map((marker: any, idx: number) => {
        // Handle MongoDB Date format
        let markerDate: Date;
        if (marker.date && typeof marker.date === 'object' && marker.date.$date) {
          // MongoDB Date format: {"$date": "2025-04-01T12:00:23.995Z"}
          markerDate = new Date(marker.date.$date);
        } else if (marker.date) {
          // Regular date format
          markerDate = new Date(marker.date);
        } else {
          // Fallback to current date
          markerDate = new Date();
        }
        
        return {
          id: `${marker.type}-${marker.label}-${idx}`,
          eventType: marker.type,
          eventTitle: marker.label,
          date: markerDate,
          priority: marker.priority,
          mkAnalytics: JSON.stringify({
            X: marker.data.uniqueVoters,
            Y: marker.data.totalVotes,
            Z: marker.data.sentimentChanges,
            V: marker.data.volatility
          }),
          tooltip: marker.tooltip || '',
          isLive: marker.type === 'yesterday' || marker.type === 'today',
          filterInfo: null
        };
      });
      
      // Apply one-marker-per-day rule: keep only the highest priority marker per day
      const markersByDay = new Map<string, any>();
      
      keyDates.forEach(marker => {
        const dayKey = new Date(marker.date).toISOString().split('T')[0]; // YYYY-MM-DD format
        
        if (!markersByDay.has(dayKey) || marker.priority > markersByDay.get(dayKey).priority) {
          // Keep this marker if it's the first one for this day or has higher priority (higher number)
          markersByDay.set(dayKey, marker);
        }
      });
      
      // Convert back to array and sort by date
      keyDates = Array.from(markersByDay.values()).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      
      return NextResponse.json({ keyDates });
    }

    // Get poll with options and location filter data (needed for option colors in analytics)
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: { 
        createdAt: true, 
        title: true,
        locationFilterType: true,
        locationFilterLocations: true,
        options: {
          select: {
            id: true,
            text: true,
            color: true
          }
        }
      }
    });

    // Check if this poll has location filtering
    const hasLocationFilter = poll && (poll.locationFilterType || poll.locationFilterLocations);
    
    console.log('🔍 KeyDates API - Location filter check:', {
      pollNumber,
      hasLocationFilter,
      locationFilterType: poll?.locationFilterType,
      locationFilterLocations: poll?.locationFilterLocations,
      showLocationFilter
    });

    // NEW RULE: Get all key dates and apply user level filtering according to new rules
    let allKeyDates = await prisma.keyDate.findMany({
      where: {
        pollNumber,
        date: {
          gte: parsedStartDate,
          lte: parsedEndDate
        }
      },
      orderBy: [
        { priority: 'desc' }, // High priority first
        { date: 'asc' }       // Then by date
      ]
    });

    // NEW RULE: Apply user level filtering according to TimeBar rules
    let keyDates = [];
    
    // 1. Always include base markers ("Poll Created", "Today")
    const baseMarkers = allKeyDates.filter(kd => 
      kd.eventType === 'poll_creation' || kd.isLive === true
    );
    keyDates.push(...baseMarkers);
    
    // 2. Include "Yesterday" marker for bronze+ users (if it exists)
    const yesterdayMarkers = allKeyDates.filter(kd => kd.eventType === 'yesterday');
    if (userLevel >= 1 && yesterdayMarkers.length > 0) {
      keyDates.push(...yesterdayMarkers);
    }
    
    // 3. Include calculated markers based on user level
    const calculatedMarkers = allKeyDates.filter(kd => 
      kd.eventType !== 'poll_creation' && 
      kd.eventType !== 'yesterday' && 
      kd.isLive !== true
    );
    
    // Limit calculated markers based on user level
    const maxCalculatedMarkers = userLevel >= 4 ? 50 : userLevel >= 3 ? 15 : userLevel >= 2 ? 5 : 0;
    const limitedCalculatedMarkers = calculatedMarkers.slice(0, maxCalculatedMarkers);
    keyDates.push(...limitedCalculatedMarkers);
    
    // Apply one-marker-per-day rule: keep only the highest priority marker per day
    const markersByDay = new Map<string, any>();
    
    keyDates.forEach(marker => {
      const dayKey = marker.date.toISOString().split('T')[0]; // YYYY-MM-DD format
      
      if (!markersByDay.has(dayKey) || marker.priority > markersByDay.get(dayKey).priority) {
        // Keep this marker if it's the first one for this day or has higher priority (higher number)
        markersByDay.set(dayKey, marker);
      }
    });
    
    // Convert back to array and sort by date
    keyDates = Array.from(markersByDay.values()).sort((a, b) => a.date.getTime() - b.date.getTime());

    // If location filtering is requested (via selector or legacy filter), recalculate analytics
    if ((selector || (showLocationFilter && hasLocationFilter)) && poll) {
      // Build location filter predicate using indexed fields
      let locationWherePredicate: any = {};
      let excludePredicate: any = null;
      
      if (selector) {
        // Use new selector-based filtering
        if (selector.type === 'country') {
          if (selector.mode === 'exclude') {
            excludePredicate = { countryCode3: selector.value };
            locationWherePredicate = { pollNumber };
          } else {
            locationWherePredicate.countryCode3 = selector.value;
          }
        } else if (selector.type === 'admin1') {
          if (selector.mode === 'exclude') {
            excludePredicate = { admin1Code: selector.value };
            locationWherePredicate = { pollNumber };
          } else {
            locationWherePredicate.admin1Code = selector.value;
          }
        } else if (selector.type === 'city') {
          if (selector.mode === 'exclude') {
            excludePredicate = { cityName: selector.value };
            locationWherePredicate = { pollNumber };
          } else {
            locationWherePredicate.cityName = selector.value;
          }
        }
      } else if (poll.locationFilterType === 'country' && poll.locationFilterLocations) {
        // Legacy filtering
        const countryCodes = poll.locationFilterLocations.map((loc: string) => {
          // Convert to ISO alpha-3 if needed
          const countryMap: Record<string, string> = {
            'NG': 'NGA', 'US': 'USA', 'GB': 'GBR', 'UK': 'GBR', 'ZA': 'ZAF', 'SA': 'ZAF',
            'CA': 'CAN', 'AU': 'AUS', 'DE': 'DEU', 'FR': 'FRA', 'IT': 'ITA', 'ES': 'ESP'
          };
          return countryMap[loc] || loc;
        });
        
        locationWherePredicate.countryCode3 = { in: countryCodes };
      }
      
      // Recalculate each key date's analytics with location filtering
      const recalculatedKeyDates = await Promise.all(
        keyDates.map(async (keyDate) => {
          if (keyDate.mkAnalytics) {
            try {
              // Get all votes up to this key date with location filter applied
              const votes = await prisma.vote.findMany({
                where: excludePredicate 
                  ? { 
                      AND: [{
                        pollNumber,
                        createdAt: { lte: keyDate.date },
                        ...locationWherePredicate
                      }],
                      NOT: excludePredicate
                    }
                  : {
                  pollNumber,
                  createdAt: {
                    lte: keyDate.date
                      },
                      ...locationWherePredicate
                },
                select: {
                  id: true,
                  userId: true,
                  optionId: true,
                  createdAt: true
                }
              });

              // Recalculate analytics with filtered votes
              const uniqueVoters = new Set(votes.map(vote => vote.userId));
              const X = uniqueVoters.size;
              const Y = votes.length;
              const Z = Y - X;
              const V = X > 0 ? (Z / X) * 100 : 0;

              const recalculatedMkAnalytics = { X, Y, Z, V };
              
              console.log('🔍 KeyDate recalculated:', {
                date: keyDate.date,
                original: JSON.parse(keyDate.mkAnalytics),
                filtered: recalculatedMkAnalytics
              });

              return {
                ...keyDate,
                mkAnalytics: JSON.stringify(recalculatedMkAnalytics)
              };
            } catch (error) {
              console.error('Error recalculating key date analytics:', error);
              return keyDate;
            }
          }
          return keyDate;
        })
      );
      
      keyDates = recalculatedKeyDates;
    }
    console.log(`🔍 User level filtering:`, {
      userLevel,
      levelKey,
      maxCalculatedMarkers,
      visibleLevels: getVisibleUserLevels(levelKey),
      keyDatesFound: keyDates.length
    });

    // Transform key dates to the expected format
    const transformedKeyDates = keyDates.map(keyDate => ({
      id: keyDate.id,
      eventType: keyDate.eventType,
      eventTitle: keyDate.eventTitle,
      date: keyDate.date.toISOString(),
      priority: keyDate.priority,
      mkAnalytics: keyDate.mkAnalytics,
      filterInfo: keyDate.filterInfo,
      isLive: keyDate.isLive,
      tooltip: keyDate.tooltip
    }));
    return NextResponse.json({
      keyDates: transformedKeyDates
    });

  } catch (error) {
    console.error('Error fetching key dates:', error);
    return NextResponse.json(
      { error: 'Failed to fetch key dates' },
      { status: 500 }
    );
  }
} 