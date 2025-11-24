import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { UserLevel } from '@prisma/client';
import { isAdmin } from '@/lib/admin';
import { hasPermission } from '@/lib/admin-logger';
import { generateUrlSafeHash } from '@/lib/utils/secureHash';
import { CategoryService } from '@/lib/services/categoryService';
import { isFeatureDisabled } from '@/lib/sentinel-utils';
import { UnifiedGeocodingService } from '@trudat/shared';
import { toAlpha3 } from '@/lib/iso-codes';

// Define anonymous poll limits per user level
const anonymousPollLimits = {
  bronze: 0,
  silver: 1,
  gold: 3,
  platinum: 6
} as const;

// App user ID for admin-created polls
const APP_USER_ID = 'app';



// ENFORCED POLL FILTER RULES:
// 1. All polls must have 'glo_bal' in availableFilters.
// 2. If a user sets a location filter, it becomes the defaultFilter and is added to availableFilters.
// 3. If no filter is set, defaultFilter is 'glo_bal'.
// 4. This logic must be enforced for all poll creation, across all apps and admin tools.

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if poll creation is disabled via sentinel
    if (isFeatureDisabled('poll_creation')) {
      return NextResponse.json({ 
        error: 'Poll creation is temporarily disabled' 
      }, { status: 403 });
    }

    const body = await request.json();
    const {
      title,
      description,
      options,
      endDate,
      youtubeVideoUrl,
      isAnonymous,
      allowComments,
      allowMultipleVotes,
      visibility,
      categoryIds,
      imageUrl,
      locationFilterType,
      locationFilterLocations,
      // New optional input: raw location selectors (names or codes)
      locationSelectors
    } = body;

    // Validate required fields
    if (!title?.trim()) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    if (!description?.trim()) {
      return NextResponse.json({ error: 'Description is required' }, { status: 400 });
    }

    if (!options?.length) {
      return NextResponse.json({ error: 'At least one option is required' }, { status: 400 });
    }

    // Generate secure hash
    const secureHash = generateUrlSafeHash(session.user.id, `${session.user.id}-${Date.now()}`);

    // Get suggested categories if none provided
    let finalCategoryIds = categoryIds;
    if (!finalCategoryIds || finalCategoryIds.length === 0) {
      const suggestedCategories = await CategoryService.suggestCategories(title, description);
      if (suggestedCategories.length > 0) {
        // Get category IDs for suggested categories
        const categories = await prisma.category.findMany({
          where: {
            name: {
              in: suggestedCategories
            }
          },
          select: { id: true }
        });
        finalCategoryIds = categories.map(cat => cat.id);
      }
    }

    // Determine filter structure
    let availableFilters = ["glo_bal"];
    let defaultFilter = "glo_bal";
    let filterKeys = ["glo_bal"];
    let filterInfo = undefined;
    let normalizedFilters: any[] | undefined = undefined;
    // If filtered, set up filters with proper ISO alpha-3 codes
    if (locationFilterType && locationFilterType !== 'GLOBAL' && Array.isArray(locationFilterLocations) && locationFilterLocations.length > 0) {
      const location = locationFilterLocations[0];
      const isInclude = locationFilterType === 'INCLUDE';
      
      // Use comprehensive country code mapping
      const countryCodeMap: Record<string, string> = {
        'nigeria': 'NGA',
        'united states': 'USA', 
        'united states of america': 'USA',
        'usa': 'USA',
        'united kingdom': 'GBR',
        'uk': 'GBR',
        'great britain': 'GBR',
        'ghana': 'GHA',
        'south africa': 'ZAF',
        'south sudan': 'SSD',
        'malawi': 'MWI',
        'niger': 'NER',
        'mali': 'MLI',
        'chad': 'TCD',
        'eswatini': 'SWZ',
        'djibouti': 'DJI',
        'comoros': 'COM',
        'cape verde': 'CPV',
        'sao tome and principe': 'STP',
        'seychelles': 'SYC',
        'zimbabwe': 'ZWE',
        'namibia': 'NAM',
        'rwanda': 'RWA',
        'burundi': 'BDI',
        'tunisia': 'TUN',
        'myanmar': 'MMR',
        'north korea': 'PRK',
        'uzbekistan': 'UZB',
        'cambodia': 'KHM',
        'kyrgyzstan': 'KGZ',
        'turkmenistan': 'TKM',
        'georgia': 'GEO',
        'mongolia': 'MNG',
        'armenia': 'ARM',
        'timor-leste': 'TLS',
        'brunei': 'BRN',
        'liechtenstein': 'LIE',
        'monaco': 'MCO',
        'san marino': 'SMR',
        'andorra': 'AND',
        'vatican city': 'VAT',
        'mexico': 'MEX',
        'guatemala': 'GTM',
        'cuba': 'CUB',
        'haiti': 'HTI',
        'dominican republic': 'DOM',
        'honduras': 'HND',
        'nicaragua': 'NIC',
        'el salvador': 'SLV',
        'costa rica': 'CRI',
        'panama': 'PAN',
        'jamaica': 'JAM',
        'trinidad and tobago': 'TTO',
        'belize': 'BLZ',
        'bahamas': 'BHS',
        'barbados': 'BRB',
        'saint lucia': 'LCA',
        'grenada': 'GRD',
        'saint vincent and the grenadines': 'VCT',
        'antigua and barbuda': 'ATG',
        'dominica': 'DMA',
        'saint kitts and nevis': 'KNA',
        'ecuador': 'ECU',
        'bolivia': 'BOL',
        'paraguay': 'PRY',
        'uruguay': 'URY',
        'guyana': 'GUY',
        'suriname': 'SUR',
        'french guiana': 'GUF',
        'new zealand': 'NZL',
        'papua new guinea': 'PNG',
        'fiji': 'FJI',
        'solomon islands': 'SLB',
        'vanuatu': 'VUT',
        'samoa': 'WSM',
        'kiribati': 'KIR',
        'tonga': 'TON',
        'micronesia': 'FSM',
        'palau': 'PLW',
        'marshall islands': 'MHL',
        'tuvalu': 'TUV',
        'nauru': 'NRU',
        'malaysia': 'MYS',
        'turkey': 'TUR',
        'japan': 'JPN',
        'china': 'CHN',
        'india': 'IND',
        'indonesia': 'IDN',
        'pakistan': 'PAK',
        'bangladesh': 'BGD',
        'philippines': 'PHL',
        'vietnam': 'VNM',
        'iran': 'IRN',
        'thailand': 'THA',
        'myanmar': 'MMR',
        'south korea': 'KOR',
        'iraq': 'IRQ',
        'afghanistan': 'AFG',
        'saudi arabia': 'SAU',
        'uzbekistan': 'UZB',
        'yemen': 'YEM',
        'nepal': 'NPL',
        'north korea': 'PRK',
        'sri lanka': 'LKA',
        'kazakhstan': 'KAZ',
        'syria': 'SYR',
        'cambodia': 'KHM',
        'jordan': 'JOR',
        'azerbaijan': 'AZE',
        'tajikistan': 'TJK',
        'laos': 'LAO',
        'israel': 'ISR',
        'lebanon': 'LBN',
        'kyrgyzstan': 'KGZ',
        'turkmenistan': 'TKM',
        'singapore': 'SGP',
        'palestine': 'PSE',
        'kuwait': 'KWT',
        'georgia': 'GEO',
        'mongolia': 'MNG',
        'armenia': 'ARM',
        'qatar': 'QAT',
        'bahrain': 'BHR',
        'timor-leste': 'TLS',
        'cyprus': 'CYP',
        'bhutan': 'BTN',
        'maldives': 'MDV',
        'brunei': 'BRN',
        'united arab emirates': 'ARE',
        'uae': 'ARE',
        'russia': 'RUS',
        'germany': 'DEU',
        'france': 'FRA',
        'italy': 'ITA',
        'spain': 'ESP',
        'ukraine': 'UKR',
        'poland': 'POL',
        'romania': 'ROU',
        'netherlands': 'NLD',
        'belgium': 'BEL',
        'greece': 'GRC',
        'czech republic': 'CZE',
        'portugal': 'PRT',
        'sweden': 'SWE',
        'hungary': 'HUN',
        'belarus': 'BLR',
        'austria': 'AUT',
        'switzerland': 'CHE',
        'bulgaria': 'BGR',
        'serbia': 'SRB',
        'denmark': 'DNK',
        'finland': 'FIN',
        'slovakia': 'SVK',
        'norway': 'NOR',
        'ireland': 'IRL',
        'croatia': 'HRV',
        'bosnia and herzegovina': 'BIH',
        'albania': 'ALB',
        'lithuania': 'LTU',
        'slovenia': 'SVN',
        'latvia': 'LVA',
        'estonia': 'EST',
        'north macedonia': 'MKD',
        'moldova': 'MDA',
        'luxembourg': 'LUX',
        'malta': 'MLT',
        'iceland': 'ISL',
        'montenegro': 'MNE',
        'liechtenstein': 'LIE',
        'monaco': 'MCO',
        'san marino': 'SMR',
        'andorra': 'AND',
        'vatican city': 'VAT',
        'mexico': 'MEX',
        'canada': 'CAN',
        'guatemala': 'GTM',
        'cuba': 'CUB',
        'haiti': 'HTI',
        'dominican republic': 'DOM',
        'honduras': 'HND',
        'nicaragua': 'NIC',
        'el salvador': 'SLV',
        'costa rica': 'CRI',
        'panama': 'PAN',
        'jamaica': 'JAM',
        'trinidad and tobago': 'TTO',
        'belize': 'BLZ',
        'bahamas': 'BHS',
        'barbados': 'BRB',
        'saint lucia': 'LCA',
        'grenada': 'GRD',
        'saint vincent and the grenadines': 'VCT',
        'antigua and barbuda': 'ATG',
        'dominica': 'DMA',
        'saint kitts and nevis': 'KNA',
        'brazil': 'BRA',
        'argentina': 'ARG',
        'colombia': 'COL',
        'peru': 'PER',
        'venezuela': 'VEN',
        'chile': 'CHL',
        'ecuador': 'ECU',
        'bolivia': 'BOL',
        'paraguay': 'PRY',
        'uruguay': 'URY',
        'guyana': 'GUY',
        'suriname': 'SUR',
        'french guiana': 'GUF',
        'australia': 'AUS',
        'new zealand': 'NZL',
        'papua new guinea': 'PNG',
        'fiji': 'FJI',
        'solomon islands': 'SLB',
        'vanuatu': 'VUT',
        'samoa': 'WSM',
        'kiribati': 'KIR',
        'tonga': 'TON',
        'micronesia': 'FSM',
        'palau': 'PLW',
        'marshall islands': 'MHL',
        'tuvalu': 'TUV',
        'nauru': 'NRU'
      };
      
      const countryCode3 = countryCodeMap[location.toLowerCase()] || location.toUpperCase().substring(0, 3);
      const mode = isInclude ? 'inc' : 'exc';
      const mainFilter = `${countryCode3}_${mode}`;
      
      availableFilters = ["glo_bal", mainFilter];
      defaultFilter = mainFilter;
      filterKeys = ["glo_bal", mainFilter];
      filterInfo = `${locationFilterType}: ${locationFilterLocations.join(', ')}`;
    }

    // Normalize incoming selectors to canonical LocationSelector objects
    // Shape: { type: 'country'|'admin1'|'admin2'|'city'|'geohash', countryCode3?, admin1Code?, admin2Code?, cityName?, geoHashPrefix?, label }
    if (Array.isArray(locationSelectors) && locationSelectors.length > 0) {
      const results: any[] = [];
      for (const raw of locationSelectors) {
        try {
          const t = (raw?.type || '').toString();
          if (t === 'geohash' && raw?.geoHashPrefix) {
            results.push({ type: 'geohash', geoHashPrefix: String(raw.geoHashPrefix), label: String(raw.label || raw.geoHashPrefix) });
            continue;
          }

          // If coordinates provided, reverse geocode to codes/names
          if (raw?.latitude && raw?.longitude) {
            const geo = await UnifiedGeocodingService.getLocationFromCoordinates(Number(raw.latitude), Number(raw.longitude), { useMapbox: true, cacheResults: true });
            const countryCode3 = toAlpha3(geo?.countryCode);
            const admin1Code = geo?.admin1Code;
            const admin2Code = geo?.admin2Code;
            const cityName = geo?.city;

            if (t === 'city' && cityName) {
              results.push({ type: 'city', cityName, label: String(raw.label || cityName) });
              continue;
            }
            if (t === 'admin2' && countryCode3 && admin1Code && admin2Code) {
              results.push({ type: 'admin2', countryCode3, admin1Code, admin2Code, label: String(raw.label || `${admin2Code}`) });
              continue;
            }
            if (t === 'admin1' && countryCode3 && admin1Code) {
              results.push({ type: 'admin1', countryCode3, admin1Code, label: String(raw.label || `${admin1Code}`) });
              continue;
            }
            if (countryCode3) {
              results.push({ type: 'country', countryCode3, label: String(raw.label || geo?.country || countryCode3) });
              continue;
            }
          }

          // If codes/names provided without coords, try to normalize by codes
          if (t === 'country' && raw?.countryCode3) {
            results.push({ type: 'country', countryCode3: String(raw.countryCode3).toUpperCase(), label: String(raw.label || raw.countryCode3) });
            continue;
          }
          if (t === 'admin1' && raw?.countryCode3 && raw?.admin1Code) {
            results.push({ type: 'admin1', countryCode3: String(raw.countryCode3).toUpperCase(), admin1Code: String(raw.admin1Code), label: String(raw.label || raw.admin1Code) });
            continue;
          }
          if (t === 'admin2' && raw?.countryCode3 && raw?.admin1Code && raw?.admin2Code) {
            results.push({ type: 'admin2', countryCode3: String(raw.countryCode3).toUpperCase(), admin1Code: String(raw.admin1Code), admin2Code: String(raw.admin2Code), label: String(raw.label || raw.admin2Code) });
            continue;
          }
          if (t === 'city' && raw?.cityName) {
            results.push({ type: 'city', cityName: String(raw.cityName), label: String(raw.label || raw.cityName) });
            continue;
          }
        } catch (e) {
          console.warn('Location selector normalization failed for', raw, e);
        }
      }
      if (results.length > 0) {
        normalizedFilters = results;
      }
    }
    // Create Poll Created marker
    const pollCreatedMarker = {
      type: 'poll_creation',
      label: 'Poll Created',
      date: new Date().toISOString(),
      priority: 0,
      data: {
        totalVotes: 0,
        uniqueVoters: 0,
        sentimentChanges: 0,
        volatility: 0,
        options: [],
        lastCalculated: new Date().toISOString()
      },
      filterInfo: filterInfo,
      tooltip: 'Poll Created: ' + new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) + (filterInfo ? '\nResults filtered to ' + filterInfo : '')
    };
    
    // Build markers object - ensure it's valid JSON
    const markers: Record<string, any> = {};
    filterKeys.forEach(filterKey => {
      markers[filterKey] = { milestones: [pollCreatedMarker] };
    });
    // Attach normalized filters metadata if present
    if (!markers.metadata) markers.metadata = {};
    if (normalizedFilters && normalizedFilters.length > 0) {
      markers.metadata.normalizedFilters = normalizedFilters;
    }

    // Create poll with options and categories
    const poll = await prisma.$transaction(async (tx) => {
      try {
        console.log('Creating poll with data:', {
          title: title.trim(),
          description: description.trim(),
          userId: session.user.id,
          status: 'draft',
          endDate: endDate ? new Date(endDate) : null,
          youtubeUrl: youtubeVideoUrl || null,
          isAnonymous: isAnonymous ?? false,
          allowComments: allowComments ?? true,
          allowMultipleVotes: allowMultipleVotes ?? false,
          visibility: visibility || 'public',
          imageUrl: imageUrl || null,
          secureHash,
          availableFilters,
          defaultFilter,
          markers: typeof markers
        });
        
        // Create the poll first - only send fields that exist in the schema
        const newPoll = await tx.poll.create({
          data: {
            title: title.trim(),
            description: description.trim(),
            userId: session.user.id,
            status: 'draft',
            endDate: endDate ? new Date(endDate) : null,
            youtubeUrl: youtubeVideoUrl || null,
            isAnonymous: isAnonymous ?? false,
            allowComments: allowComments ?? true,
            allowMultipleVotes: allowMultipleVotes ?? false,
            visibility: visibility || 'public',
            imageUrl: imageUrl || null,
            secureHash,
            availableFilters,
            defaultFilter,
            markers,
            createdAt: new Date(),
            updatedAt: new Date()
          }
        });
        // Create options
        const createdOptions = await tx.option.createMany({
          data: options.map((opt: any) => ({
            text: opt.text.trim(),
            color: opt.color,
            pollNumber: newPoll.secureHash
          }))
        });
        // Create category relationships if categories are provided
        if (finalCategoryIds && finalCategoryIds.length > 0) {
          await tx.pollCategory.createMany({
            data: finalCategoryIds.map(categoryId => ({
              pollId: newPoll.id,
              categoryId: categoryId
            }))
          });
        } else {
        }

        // Note: Poll Creation marker and KeyDate markers are created when poll goes live (in activate route)
        // to ensure the correct date is used (live date vs draft creation date)
        // Verify options were created
        const pollWithOptions = await tx.poll.findUnique({
          where: { id: newPoll.id },
          include: {
            options: true,
            categories: {
              include: {
                category: true
              }
            },
            user: {
              select: {
                username: true
              }
            }
          }
        });

        if (!pollWithOptions || !pollWithOptions.options || pollWithOptions.options.length === 0) {
          console.error('Poll verification failed:', pollWithOptions);
          throw new Error('Failed to create poll options');
        }

        console.log('Poll verification successful:', {
          pollId: pollWithOptions.id,
          optionsCount: pollWithOptions.options.length,
          categoriesCount: pollWithOptions.categories.length
        });

        return pollWithOptions;
      } catch (txError) {
        console.error('Transaction error:', txError);
        throw txError;
      }
    });

    // Ensure anonymous polls always return "Anonymous" as username
    const responsePoll = {
      ...poll,
      user: poll.isAnonymous ? { username: "Anonymous" } : poll.user
    };

    return NextResponse.json(responsePoll);
  } catch (error: any) {
    console.error('Error creating poll:', {
      message: error.message,
      code: error.code,
      meta: error.meta,
      stack: error.stack,
      name: error.name
    });
    
    // Handle specific Prisma errors
    if (error.code === 'P2002') {
      // Check which unique constraint was violated
      if (error.meta?.target?.includes('title')) {
        return NextResponse.json(
          { error: 'A poll with this title already exists' },
          { status: 400 }
        );
      } else if (error.meta?.target?.includes('secureHash')) {
        return NextResponse.json(
          { error: 'Failed to generate unique poll hash. Please try again.' },
          { status: 400 }
        );
      } else {
        return NextResponse.json(
          { error: 'A poll with this information already exists' },
          { status: 400 }
        );
      }
    }

    // Handle other specific errors
    if (error.message?.includes('prisma')) {
      return NextResponse.json(
        { error: 'Database error occurred. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Failed to create poll' },
      { status: 500 }
    );
  }
} 