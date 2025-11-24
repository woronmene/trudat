import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';
import { UnifiedGeocodingService } from '@trudat/shared';
import { normalizeFilterKey, getCountryDisplayName } from '@/lib/utils/countryCodeMapping';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { pollNumber } = await params;

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { filterName, filterType, locations, mode } = body || {};

    // Basic validation to surface clear errors to client
    if (!filterName || typeof filterName !== 'string') {
      return NextResponse.json({ error: 'filterName is required' }, { status: 400 });
    }

    // Convert filterName to proper ISO alpha-3 format using comprehensive mapping
    const normalizedFilterName = normalizeFilterKey(filterName);
    if (!Array.isArray(locations) || locations.length === 0 || !locations[0]) {
      return NextResponse.json({ error: 'locations must contain at least one location' }, { status: 400 });
    }
    if (mode && mode !== 'include' && mode !== 'exclude') {
      return NextResponse.json({ error: "mode must be 'include' or 'exclude'" }, { status: 400 });
    }
    // Get the poll
    const poll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: { id: true, markers: true, defaultFilter: true, createdAt: true }
    });
    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Check if filter already exists
    const existingMarkers = poll.markers || {};
    if (existingMarkers[normalizedFilterName]) {
      return NextResponse.json({ 
        error: 'Filter already exists',
        filterName: normalizedFilterName,
        existing: true
      }, { status: 409 });
    }

    // Check if filter exists in deletedFilters cache
    const deletedFilters = existingMarkers.deletedFilters || {};
    const cachedFilter = deletedFilters[normalizedFilterName];
    let useCache = false;
    let cachedMilestones = null;
    
    if (cachedFilter) {
      const expiresAt = new Date(cachedFilter.expiresAt);
      const now = new Date();
      
      if (now < expiresAt) {
        useCache = true;
        cachedMilestones = cachedFilter.milestones;
      } else {
      }
    }

    // Build secondary markers for this filter using primary marker dates
    // Following the same logic as backfill-global-markers.js script
    // Choose a source filter key for dates: defaultFilter → glo_bal → first available with milestones
    const defaultKey = poll.defaultFilter || 'glo_bal';
    const candidateKeys = [defaultKey, 'glo_bal', ...Object.keys(existingMarkers || {}).filter(k => k !== 'metadata')];
    let sourceKey: string | null = null;
    let primary = null as any;
    for (const key of candidateKeys) {
      const cand = (existingMarkers as any)?.[key];
      if (cand && Array.isArray(cand.milestones) && cand.milestones.length > 0) {
        sourceKey = key;
        primary = cand;
        break;
      }
    }

    // Extract marker dates from chosen milestones (excluding poll_creation)
    let markerDates: string[] = [];
    if (primary) {
      markerDates = primary.milestones
        .filter((m: any) => m.type !== 'poll_creation')
        .map((m: any) => m.date)
        .filter(Boolean);
    }
    // Fetch all votes once (ordered by creation time for cumulative calculation)
    const allVotes = await prisma.vote.findMany({
      where: { pollNumber },
      select: { userId: true, optionId: true, latitude: true, longitude: true, createdAt: true },
      orderBy: { createdAt: 'asc' }
    });
    // If no marker dates available from markers, derive unique day endpoints from votes timeline
    if ((!markerDates || markerDates.length === 0) && allVotes.length > 0) {
      const uniqueDays = new Set<string>();
      for (const v of allVotes) {
        const d = new Date(v.createdAt);
        d.setHours(23, 59, 59, 999);
        uniqueDays.add(d.toISOString());
      }
      markerDates = Array.from(uniqueDays).sort();
    }

    if (!markerDates || markerDates.length === 0) {
      return NextResponse.json({ error: 'No marker dates available to create filter. Ensure primary/global markers or vote history exist.' }, { status: 400 });
    }

    // Resolve country per vote (cached in service)
    const resolvedVotes: Array<{ userId: string; optionId: string; createdAt: Date; country: string | null }> = [];
    let geocodingErrors = 0;
    
    for (const v of allVotes) {
      let country: string | null = null;
      if (v.latitude != null && v.longitude != null) {
        try {
          const geo = await UnifiedGeocodingService.getLocationFromCoordinates(v.latitude as any, v.longitude as any, {
            useMapbox: true,
            useDatabase: false,
            cacheResults: true,
          });
          country = geo?.country || null;
        } catch (geoError) {
          geocodingErrors++;
          console.warn('Geocoding failed for coordinates', { lat: v.latitude, lng: v.longitude, error: (geoError as any)?.message });
          country = null;
        }
      }
      resolvedVotes.push({ userId: v.userId, optionId: v.optionId, createdAt: v.createdAt, country });
    }
    const location = Array.isArray(locations) && locations.length > 0 ? String(locations[0]) : null;
    const filterMode = String(mode) === 'exclude' ? 'exclude' : 'include';
    // Compute cumulative analytics for each marker date
    let milestones: any[] = [];
    
    if (useCache && cachedMilestones) {
      // Get the last calculated timestamp from cache
      const lastCalculated = new Date(cachedFilter.lastCalculated);
      // Fetch only votes created after the last calculated date
      const newVotes = allVotes.filter(v => v.createdAt > lastCalculated);
      if (newVotes.length === 0) {
        // No new votes, use cached data as-is
        milestones = cachedMilestones;
      } else {
        // Perform incremental update
        // Resolve country for new votes
        const resolvedNewVotes: Array<{ userId: string; optionId: string; createdAt: Date; country: string | null }> = [];
        for (const v of newVotes) {
          let country: string | null = null;
          if (v.latitude != null && v.longitude != null) {
            try {
              const geo = await UnifiedGeocodingService.getLocationFromCoordinates(v.latitude as any, v.longitude as any, {
                useMapbox: true,
                useDatabase: false,
                cacheResults: true,
              });
              country = geo?.country || null;
            } catch (geoError) {
              console.warn('Geocoding failed for new vote:', { lat: v.latitude, lng: v.longitude });
              country = null;
            }
          }
          resolvedNewVotes.push({ userId: v.userId, optionId: v.optionId, createdAt: v.createdAt, country });
        }
        
        // Add new votes to existing resolved votes
        const allResolvedVotes = [...resolvedVotes, ...resolvedNewVotes];
        
        // Update milestones with new data
        milestones = cachedMilestones.map(cachedMilestone => {
          const target = new Date(cachedMilestone.date);
          const endOfDay = new Date(target);
          endOfDay.setHours(23, 59, 59, 999);
          
          // Get all votes up to this date (including new ones)
          const votesUpTo = allResolvedVotes.filter(v => v.createdAt <= endOfDay);
          
          // Apply location filter
          const filtered = location
            ? votesUpTo.filter(v => {
                const matches = (v.country || '').toLowerCase() === location.toLowerCase();
                return filterMode === 'include' ? matches : !matches;
              })
            : votesUpTo;
          
          // Recalculate analytics
          const uniqueVoters = new Set(filtered.map(v => v.userId));
          const X = uniqueVoters.size;
          const Y = filtered.length;
          const Z = Y - X;
          const V = X > 0 ? (Z / X) * 100 : 0;
          
          // Recalculate option breakdown
          const optionCounts = new Map<string, number>();
          for (const v of filtered) {
            optionCounts.set(v.optionId, (optionCounts.get(v.optionId) || 0) + 1);
          }
          const options = Array.from(optionCounts.entries()).map(([optionId, count]) => ({
            id: optionId,
            votes: count,
            percentage: Y > 0 ? (count / Y) * 100 : 0,
          }));
          
          // Update the milestone with new data
          return {
            ...cachedMilestone,
            data: {
              totalVotes: Y,
              uniqueVoters: X,
              sentimentChanges: Z,
              volatility: V,
              options,
              lastCalculated: new Date().toISOString(),
            },
            tooltip: `${cachedMilestone.label}: ${target.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}\n${X} unique votes, ${Y} total votes\n${Z} sentiment changes, ${Math.round(V * 100) / 100}% volatility`,
          };
        });
      }
    } else {
      // Add Poll Created marker first
    const pollCreatedDate = new Date(poll.createdAt);
    pollCreatedDate.setHours(23, 59, 59, 999);
    
    // Calculate analytics for Poll Created (should be 0 for new filters)
    const pollCreatedVotes = resolvedVotes.filter(v => v.createdAt <= pollCreatedDate);
    const pollCreatedFiltered = location
      ? pollCreatedVotes.filter(v => {
          const matches = (v.country || '').toLowerCase() === location.toLowerCase();
          return filterMode === 'include' ? matches : !matches;
        })
      : pollCreatedVotes;
    
    const pollCreatedUniqueVoters = new Set(pollCreatedFiltered.map(v => v.userId));
    const pollCreatedX = pollCreatedUniqueVoters.size;
    const pollCreatedY = pollCreatedFiltered.length;
    const pollCreatedZ = pollCreatedY - pollCreatedX;
    const pollCreatedV = pollCreatedX > 0 ? (pollCreatedZ / pollCreatedX) * 100 : 0;
    
    // Poll Created option breakdown
    const pollCreatedOptionCounts = new Map<string, number>();
    for (const v of pollCreatedFiltered) {
      pollCreatedOptionCounts.set(v.optionId, (pollCreatedOptionCounts.get(v.optionId) || 0) + 1);
    }
    const pollCreatedOptions = Array.from(pollCreatedOptionCounts.entries()).map(([optionId, count]) => ({
      id: optionId,
      votes: count,
      percentage: pollCreatedY > 0 ? (count / pollCreatedY) * 100 : 0,
    }));
    
    milestones.push({
      type: 'poll_creation',
      label: 'Poll Created',
      date: pollCreatedDate.toISOString(),
      priority: 0,
      data: {
        totalVotes: pollCreatedY,
        uniqueVoters: pollCreatedX,
        sentimentChanges: pollCreatedZ,
        volatility: pollCreatedV,
        options: pollCreatedOptions,
        lastCalculated: new Date().toISOString(),
      },
      filterInfo: {
        locationFilter: location,
        filterMode,
        isDefault: false,
      },
      tooltip: `Poll Created: ${pollCreatedDate.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}\n${pollCreatedX} unique votes, ${pollCreatedY} total votes\n${pollCreatedZ} sentiment changes, ${Math.round(pollCreatedV * 100) / 100}% volatility`,
    });
    
    // Process other marker dates
    for (const dateIso of markerDates) {
      const target = new Date(dateIso);
      const endOfDay = new Date(target);
      endOfDay.setHours(23, 59, 59, 999);

      // CUMULATIVE ANALYTICS: All votes from poll creation up to this date
      const votesUpTo = resolvedVotes.filter(v => v.createdAt <= endOfDay);

      // Apply location filter to cumulative votes
      const filtered = location
        ? votesUpTo.filter(v => {
            const matches = (v.country || '').toLowerCase() === location.toLowerCase();
            return filterMode === 'include' ? matches : !matches;
          })
        : votesUpTo;

      // Calculate cumulative analytics (following KeyDate system rules)
      const uniqueVoters = new Set(filtered.map(v => v.userId));
      const X = uniqueVoters.size; // Unique voters (cumulative)
      const Y = filtered.length;   // Total votes (cumulative)
      const Z = Y - X;             // Sentiment changes (cumulative)
      const V = X > 0 ? (Z / X) * 100 : 0; // Volatility percentage

      // Calculate option breakdown for this date
      const optionCounts = new Map<string, number>();
      for (const v of filtered) {
        optionCounts.set(v.optionId, (optionCounts.get(v.optionId) || 0) + 1);
      }
      const options = Array.from(optionCounts.entries()).map(([optionId, count]) => ({
        id: optionId,
        votes: count,
        percentage: Y > 0 ? (count / Y) * 100 : 0,
      }));

      const daysSinceCreation = Math.floor((target.getTime() - (poll.createdAt as Date).getTime()) / (1000 * 60 * 60 * 24));

      // Create milestone following KeyDate system structure
      milestones.push({
        type: 'secondary_marker',
        label: `Day ${daysSinceCreation}`,
        date: dateIso,
        priority: 1, // Secondary markers have priority 1
        data: {
          totalVotes: Y,        // Cumulative total votes
          uniqueVoters: X,      // Cumulative unique voters
          sentimentChanges: Z,  // Cumulative sentiment changes
          volatility: V,        // Volatility percentage
          options,              // Option breakdown
          lastCalculated: new Date().toISOString(),
        },
        filterInfo: {
          locationFilter: location,
          filterMode,
          isDefault: false, // User-created filters are NEVER the default filter
        },
        tooltip: `Day ${daysSinceCreation}: ${target.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}\n${X} unique votes, ${Y} total votes\n${Z} sentiment changes, ${Math.round(V * 100) / 100}% volatility`,
      });
    }
    
    // Add Today marker at the end
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    
    // Calculate analytics for Today
    const todayVotes = resolvedVotes.filter(v => v.createdAt <= today);
    const todayFiltered = location
      ? todayVotes.filter(v => {
          const matches = (v.country || '').toLowerCase() === location.toLowerCase();
          return filterMode === 'include' ? matches : !matches;
        })
      : todayVotes;
    
    const todayUniqueVoters = new Set(todayFiltered.map(v => v.userId));
    const todayX = todayUniqueVoters.size;
    const todayY = todayFiltered.length;
    const todayZ = todayY - todayX;
    const todayV = todayX > 0 ? (todayZ / todayX) * 100 : 0;
    
    // Today option breakdown
    const todayOptionCounts = new Map<string, number>();
    for (const v of todayFiltered) {
      todayOptionCounts.set(v.optionId, (todayOptionCounts.get(v.optionId) || 0) + 1);
    }
    const todayOptions = Array.from(todayOptionCounts.entries()).map(([optionId, count]) => ({
      id: optionId,
      votes: count,
      percentage: todayY > 0 ? (count / todayY) * 100 : 0,
    }));
    
    milestones.push({
      type: 'today_marker',
      label: 'Today',
      date: today.toISOString(),
      priority: 2,
      data: {
        totalVotes: todayY,
        uniqueVoters: todayX,
        sentimentChanges: todayZ,
        volatility: todayV,
        options: todayOptions,
        lastCalculated: new Date().toISOString(),
      },
      filterInfo: {
        locationFilter: location,
        filterMode,
        isDefault: false,
      },
      tooltip: `Today: ${today.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}\n${todayX} unique votes, ${todayY} total votes\n${todayZ} sentiment changes, ${Math.round(todayV * 100) / 100}% volatility`,
    });
    
    } // End of else block for generating from scratch
    // Remove from deletedFilters cache if it was cached
    const updatedDeletedFilters = { ...deletedFilters };
    if (useCache && updatedDeletedFilters[normalizedFilterName]) {
      delete updatedDeletedFilters[normalizedFilterName];
    }

    const updatedMarkers: any = {
      ...existingMarkers,
      [normalizedFilterName]: {
        milestones,
        metadata: {
          filterName: location ? `${getCountryDisplayName(location)} (${filterMode})` : `Global (${filterMode})`,
          totalMilestones: milestones.length,
          lastCalculated: new Date().toISOString(),
        },
      },
      deletedFilters: updatedDeletedFilters,
      metadata: {
        ...existingMarkers.metadata,
        lastUpdated: new Date().toISOString(),
        totalMilestones: Object.keys({ ...existingMarkers, [normalizedFilterName]: { milestones } })
          .filter(k => k !== 'metadata' && k !== 'deletedFilters')
          .reduce((sum, key) => sum + (({ ...existingMarkers, [normalizedFilterName]: { milestones } } as any)[key]?.milestones?.length || 0), 0),
      },
    };
    // Use Mongo raw command with $currentDate to ensure BSON Date type
    try {
      await (prisma as any).$runCommandRaw({
        update: 'Poll',
        updates: [
          {
            q: { secureHash: pollNumber },
            u: { $set: { markers: updatedMarkers }, $currentDate: { updatedAt: true } },
            upsert: false,
            multi: false,
          },
        ],
        writeConcern: { w: 'majority' },
      });

      // One-time sanitation: if updatedAt accidentally stored as string previously, coerce to Date
      await (prisma as any).$runCommandRaw({
        update: 'Poll',
        updates: [
          {
            q: { secureHash: pollNumber, updatedAt: { $type: 'string' } },
            u: [ { $set: { updatedAt: { $toDate: '$updatedAt' } } } ],
            upsert: false,
            multi: false,
          },
        ],
        writeConcern: { w: 'majority' },
      });
    } catch (rawErr) {
      console.warn('⚠️ Raw majority update failed, falling back to Prisma update:', (rawErr as any)?.message);
      await prisma.poll.update({
        where: { secureHash: pollNumber },
        data: { markers: updatedMarkers, updatedAt: new Date() },
      });
    }
    // Re-read persisted document to verify storage in the database
    const persisted = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: { markers: true, updatedAt: true }
    });
    const persistedKeys = Object.keys(persisted?.markers || {}).filter(k => k !== 'metadata');
    // Runtime DB diagnostics (Mongo only)
    let dbStats: any = null;
    try {
      dbStats = await (prisma as any).$runCommandRaw({ dbStats: 1 });
    } catch (e) {
      // ignore if not available
    }
    const dbUrl = process.env.DATABASE_URL || '';
    const dbHostMatch = dbUrl.match(/@([^\/]+)\//);
    const dbNameMatch = dbUrl.match(/\/([^?]+)(?:\?|$)/);
    const dbHost = dbHostMatch ? dbHostMatch[1] : undefined;
    const dbName = dbNameMatch ? dbNameMatch[1] : undefined;
 
    // Clean up expired cached filters
    const now = new Date();
    const activeDeletedFilters = Object.fromEntries(
      Object.entries(updatedDeletedFilters).filter(([_, filter]: [string, any]) => {
        const expiresAt = new Date(filter.expiresAt);
        return now < expiresAt;
      })
    );
    
    // If we removed any expired filters, update the database
    if (Object.keys(activeDeletedFilters).length !== Object.keys(updatedDeletedFilters).length) {
      await (prisma as any).$runCommandRaw({
        update: 'Poll',
        updates: [
          {
            q: { secureHash: pollNumber },
            u: { $set: { 'markers.deletedFilters': activeDeletedFilters } },
            upsert: false,
            multi: false,
          },
        ],
        writeConcern: { w: 'majority' },
      });
    }

    return NextResponse.json({ 
      success: true, 
      filterName: normalizedFilterName, 
      filterType, 
      locations, 
      mode, 
      milestones: milestones.length, 
      markers: updatedMarkers,
      cacheUsed: useCache,
      debug: {
        primaryFilter: sourceKey || defaultKey,
        markerDatesCount: markerDates.length,
        votesCount: allVotes.length,
        geocodingErrors: geocodingErrors,
        persistedKeys,
        persistedUpdatedAt: persisted?.updatedAt,
        dbHost,
        dbName,
        dbStats,
        cacheHit: useCache,
        incrementalUpdate: useCache && cachedFilter
      }
    });

  } catch (error) {
    console.error('Error creating filter:', error);
    const message = (error as any)?.message || 'Failed to create filter';
    const stack = (error as any)?.stack || undefined;
    return NextResponse.json(
      { error: message, stack },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { pollNumber } = await params;

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get the poll with markers
    const poll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: { markers: true, defaultFilter: true }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    const markers = poll.markers || {};
    const availableFilters = Object.keys(markers).filter(key => key !== 'metadata' && key !== 'milestones');
    const primaryFilter = poll.defaultFilter || 'glo_bal';
    const secondaryFilters = availableFilters.filter(filter => filter !== primaryFilter);
    
    // Exclude Global filter from deletable filters
    const deletableFilters = availableFilters.filter(filter => filter !== 'glo_bal');

    return NextResponse.json({
      primaryFilter,
      secondaryFilters,
      allFilters: availableFilters,
      deletableFilters: deletableFilters
    });

  } catch (error) {
    console.error('Error fetching filters:', error);
    return NextResponse.json(
      { error: 'Failed to fetch filters' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { pollNumber } = await params;

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { filterName, filterKey } = body;
    
    // Accept both filterName and filterKey for compatibility
    const targetFilter = filterName || filterKey;

    if (!targetFilter) {
      return NextResponse.json({ error: 'Filter name is required' }, { status: 400 });
    }

    // CRITICAL: Never allow removal of Global filter
    if (targetFilter === 'glo_bal') {
      return NextResponse.json({ 
        error: 'Global filter cannot be removed',
        filterName: 'glo_bal',
        protected: true
      }, { status: 403 });
    }
    // Get the poll - try both secureHash and ObjectID approaches
    let poll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: { id: true, markers: true, defaultFilter: true }
    });

    // If not found by secureHash, try by ObjectID
    if (!poll) {
      try {
        // Check if pollNumber looks like an ObjectID
        if (pollNumber.match(/^[0-9a-fA-F]{24}$/)) {
          poll = await prisma.poll.findFirst({
            where: { id: pollNumber },
            select: { id: true, markers: true, defaultFilter: true }
          });
        }
      } catch (objectIdError) {
      }
    }

    // If still not found, try finding by any field that might contain the pollNumber
    if (!poll) {
      poll = await prisma.poll.findFirst({
        where: {
          OR: [
            { secureHash: pollNumber },
            { id: pollNumber },
            { userPollNumber: pollNumber }
          ]
        },
        select: { id: true, markers: true, defaultFilter: true, secureHash: true, userPollNumber: true }
      });
      console.log('🔍 Broader search result:', { 
        found: !!poll, 
        pollId: poll?.id, 
        secureHash: poll?.secureHash,
        userPollNumber: poll?.userPollNumber
      });
    }
    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Check if filter exists
    const existingMarkers = poll.markers || {};
    if (!existingMarkers[targetFilter]) {
      return NextResponse.json({ 
        error: 'Filter not found',
        filterName: targetFilter
      }, { status: 404 });
    }

    // Check if this is the default filter
    if (poll.defaultFilter === targetFilter) {
      return NextResponse.json({ 
        error: 'Default filter cannot be removed',
        filterName: targetFilter,
        isDefault: true
      }, { status: 403 });
    }

    // Store the deleted filter in cache before removing
    const deletedFilter = existingMarkers[targetFilter];
    let updatedMarkers;
    
    if (deletedFilter) {
      const deletedAt = new Date();
      const expiresAt = new Date(deletedAt.getTime() + (14 * 24 * 60 * 60 * 1000)); // 14 days
      
      // Store in deletedFilters cache
      const deletedFilters = existingMarkers.deletedFilters || {};
      deletedFilters[targetFilter] = {
        ...deletedFilter,
        deletedAt: deletedAt.toISOString(),
        expiresAt: expiresAt.toISOString(),
        lastCalculated: deletedFilter.metadata?.lastCalculated || new Date().toISOString(),
      };
      
      // Remove the filter from active markers but keep in deletedFilters
      updatedMarkers = Object.fromEntries(
        Object.entries(existingMarkers).filter(([key]) => key !== targetFilter)
      );
      
      // Add deletedFilters to updated markers
      updatedMarkers.deletedFilters = deletedFilters;
    } else {
      // If no filter found, just remove it
      updatedMarkers = Object.fromEntries(
        Object.entries(existingMarkers).filter(([key]) => key !== targetFilter)
      );
    }
    // Update the poll using secureHash (more reliable than ID)
    // Use the same approach as filter creation: raw MongoDB update with majority write concern
    try {
      await prisma.$runCommandRaw({
        update: 'Poll',
        updates: [
          {
            q: { secureHash: pollNumber },
            u: {
              $set: {
                markers: updatedMarkers
              },
              $currentDate: {
                updatedAt: true
              }
            }
          }
        ],
        writeConcern: { w: 'majority' },
      });
    } catch (rawErr) {
      console.warn('⚠️ Raw majority update failed, falling back to Prisma update:', (rawErr as any)?.message);
      await prisma.poll.update({
        where: { secureHash: pollNumber },
        data: { markers: updatedMarkers, updatedAt: new Date() },
      });
    }
    
    // Get the updated poll to return in response
    const updatedPoll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: { id: true, markers: true, updatedAt: true }
    });
    
    if (!updatedPoll) {
      console.error('❌ Could not retrieve updated poll');
      return NextResponse.json({
        error: 'Poll updated but could not retrieve result',
        filterName: targetFilter
      }, { status: 500 });
    }
    console.log('🔍 Poll update result:', { 
      id: updatedPoll.id, 
      updatedAt: updatedPoll.updatedAt,
      markersKeys: Object.keys(updatedPoll.markers || {}).filter(k => k !== 'metadata')
    });
    const successResponse = {
      success: true,
      removedFilter: targetFilter,
      markersKeys: Object.keys(updatedPoll.markers || {}).filter(k => k !== 'metadata'),
      timestamp: new Date().toISOString()
    };
    return NextResponse.json(successResponse);

  } catch (error) {
    console.error('❌ Error removing filter:', error);
    console.error('❌ Error stack:', (error as Error).stack);
    console.error('❌ Error message:', (error as Error).message);
    
    return NextResponse.json(
      { 
        error: 'Failed to remove filter',
        details: (error as Error).message,
        stack: process.env.NODE_ENV === 'development' ? (error as Error).stack : undefined
      },
      { status: 500 }
    );
  }
}