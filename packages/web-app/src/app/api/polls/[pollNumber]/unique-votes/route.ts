import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { passesLocationFilter } from '@/lib/utils/locationFilter';
import { getCountryName } from '@trudat/shared';

/**
 * Convert ISO 3-letter country code to full country name
 */
function getCountryNameFromCode(countryCode: string): string {
  const countryMap: Record<string, string> = {
    'NGA': 'Nigeria',
    'USA': 'United States',
    'GBR': 'United Kingdom',
    'JPN': 'Japan',
    'DEU': 'Germany',
    'FRA': 'France',
    'CAN': 'Canada',
    'AUS': 'Australia',
    'IND': 'India',
    'BRA': 'Brazil',
    'CHN': 'China',
    'RUS': 'Russia',
    'MEX': 'Mexico',
    'ITA': 'Italy',
    'ESP': 'Spain',
    'KOR': 'South Korea',
    'SAU': 'Saudi Arabia',
    'TUR': 'Turkey',
    'EGY': 'Egypt',
    'GHA': 'Ghana',
    'KEN': 'Kenya',
    'ZAF': 'South Africa',
    'MAR': 'Morocco',
    'DZA': 'Algeria',
    'TUN': 'Tunisia',
    'LBY': 'Libya',
    'SDN': 'Sudan',
    'ETH': 'Ethiopia',
    'UGA': 'Uganda',
    'TZA': 'Tanzania',
    'MOZ': 'Mozambique',
    'MDG': 'Madagascar',
    'CMR': 'Cameroon',
    'CIV': 'Ivory Coast',
    'BFA': 'Burkina Faso',
    'MLI': 'Mali',
    'NER': 'Niger',
    'TCD': 'Chad',
    'SEN': 'Senegal',
    'GIN': 'Guinea',
    'SLE': 'Sierra Leone',
    'LBR': 'Liberia',
    'GMB': 'Gambia',
    'GNB': 'Guinea-Bissau',
    'CPV': 'Cape Verde',
    'STP': 'São Tomé and Príncipe',
    'GNQ': 'Equatorial Guinea',
    'GAB': 'Gabon',
    'COG': 'Republic of the Congo',
    'COD': 'Democratic Republic of the Congo',
    'CAF': 'Central African Republic',
    'AGO': 'Angola',
    'ZMB': 'Zambia',
    'ZWE': 'Zimbabwe',
    'BWA': 'Botswana',
    'NAM': 'Namibia',
    'LSO': 'Lesotho',
    'SWZ': 'Eswatini',
    'MWI': 'Malawi',
    'RWA': 'Rwanda',
    'BDI': 'Burundi',
    'DJI': 'Djibouti',
    'SOM': 'Somalia',
    'ERI': 'Eritrea',
    'SSD': 'South Sudan',
    'SYC': 'Seychelles',
    'MUS': 'Mauritius',
    'COM': 'Comoros',
    'MYT': 'Mayotte',
    'REU': 'Réunion',
    'SHN': 'Saint Helena',
    'IOT': 'British Indian Ocean Territory',
    'ATF': 'French Southern Territories',
    'HMD': 'Heard Island and McDonald Islands',
    'BVT': 'Bouvet Island',
    'SGS': 'South Georgia and the South Sandwich Islands',
    'FLK': 'Falkland Islands',
    'ATA': 'Antarctica',
    'AIA': 'Anguilla',
    'ATG': 'Antigua and Barbuda',
    'ABW': 'Aruba',
    'BHS': 'Bahamas',
    'BRB': 'Barbados',
    'BLZ': 'Belize',
    'BMU': 'Bermuda',
    'VGB': 'British Virgin Islands',
    'CYM': 'Cayman Islands',
    'CRI': 'Costa Rica',
    'CUB': 'Cuba',
    'CUW': 'Curaçao',
    'DMA': 'Dominica',
    'DOM': 'Dominican Republic',
    'SLV': 'El Salvador',
    'GRD': 'Grenada',
    'GLP': 'Guadeloupe',
    'GTM': 'Guatemala',
    'HTI': 'Haiti',
    'HND': 'Honduras',
    'JAM': 'Jamaica',
    'MTQ': 'Martinique',
    'MSR': 'Montserrat',
    'NIC': 'Nicaragua',
    'PAN': 'Panama',
    'PRI': 'Puerto Rico',
    'BLM': 'Saint Barthélemy',
    'KNA': 'Saint Kitts and Nevis',
    'LCA': 'Saint Lucia',
    'MAF': 'Saint Martin',
    'SPM': 'Saint Pierre and Miquelon',
    'VCT': 'Saint Vincent and the Grenadines',
    'SXM': 'Sint Maarten',
    'TTO': 'Trinidad and Tobago',
    'TCA': 'Turks and Caicos Islands',
    'VIR': 'U.S. Virgin Islands',
    'ARG': 'Argentina',
    'BOL': 'Bolivia',
    'CHL': 'Chile',
    'COL': 'Colombia',
    'ECU': 'Ecuador',
    'GUY': 'Guyana',
    'PRY': 'Paraguay',
    'PER': 'Peru',
    'SUR': 'Suriname',
    'URY': 'Uruguay',
    'VEN': 'Venezuela',
    'AFG': 'Afghanistan',
    'ARM': 'Armenia',
    'AZE': 'Azerbaijan',
    'BHR': 'Bahrain',
    'BGD': 'Bangladesh',
    'BTN': 'Bhutan',
    'BRN': 'Brunei',
    'KHM': 'Cambodia',
    'LKA': 'Sri Lanka',
    'GEO': 'Georgia',
    'IDN': 'Indonesia',
    'IRN': 'Iran',
    'IRQ': 'Iraq',
    'ISR': 'Israel',
    'JOR': 'Jordan',
    'KAZ': 'Kazakhstan',
    'KWT': 'Kuwait',
    'KGZ': 'Kyrgyzstan',
    'LAO': 'Laos',
    'LBN': 'Lebanon',
    'MYS': 'Malaysia',
    'MDV': 'Maldives',
    'MNG': 'Mongolia',
    'MMR': 'Myanmar',
    'NPL': 'Nepal',
    'PRK': 'North Korea',
    'OMN': 'Oman',
    'PAK': 'Pakistan',
    'PSE': 'Palestine',
    'PHL': 'Philippines',
    'QAT': 'Qatar',
    'SGP': 'Singapore',
    'SYR': 'Syria',
    'TJK': 'Tajikistan',
    'THA': 'Thailand',
    'TKM': 'Turkmenistan',
    'ARE': 'United Arab Emirates',
    'UZB': 'Uzbekistan',
    'VNM': 'Vietnam',
    'YEM': 'Yemen',
    'TWN': 'Taiwan',
    'HKG': 'Hong Kong',
    'MAC': 'Macau',
    'MNP': 'Northern Mariana Islands',
    'GUM': 'Guam',
    'ASM': 'American Samoa',
    'COK': 'Cook Islands',
    'FJI': 'Fiji',
    'PYF': 'French Polynesia',
    'KIR': 'Kiribati',
    'MHL': 'Marshall Islands',
    'FSM': 'Micronesia',
    'NRU': 'Nauru',
    'NCL': 'New Caledonia',
    'NZL': 'New Zealand',
    'NIU': 'Niue',
    'NFK': 'Norfolk Island',
    'PLW': 'Palau',
    'PNG': 'Papua New Guinea',
    'PCN': 'Pitcairn Islands',
    'WSM': 'Samoa',
    'SLB': 'Solomon Islands',
    'TKL': 'Tokelau',
    'TON': 'Tonga',
    'TUV': 'Tuvalu',
    'VUT': 'Vanuatu',
    'WLF': 'Wallis and Futuna',
    'ALB': 'Albania',
    'AND': 'Andorra',
    'AUT': 'Austria',
    'BLR': 'Belarus',
    'BEL': 'Belgium',
    'BIH': 'Bosnia and Herzegovina',
    'BGR': 'Bulgaria',
    'HRV': 'Croatia',
    'CYP': 'Cyprus',
    'CZE': 'Czech Republic',
    'DNK': 'Denmark',
    'EST': 'Estonia',
    'FIN': 'Finland',
    'GRC': 'Greece',
    'HUN': 'Hungary',
    'ISL': 'Iceland',
    'IRL': 'Ireland',
    'LVA': 'Latvia',
    'LIE': 'Liechtenstein',
    'LTU': 'Lithuania',
    'LUX': 'Luxembourg',
    'MKD': 'North Macedonia',
    'MLT': 'Malta',
    'MDA': 'Moldova',
    'MCO': 'Monaco',
    'MNE': 'Montenegro',
    'NLD': 'Netherlands',
    'NOR': 'Norway',
    'POL': 'Poland',
    'PRT': 'Portugal',
    'ROU': 'Romania',
    'SMR': 'San Marino',
    'SRB': 'Serbia',
    'SVK': 'Slovakia',
    'SVN': 'Slovenia',
    'CHE': 'Switzerland',
    'UKR': 'Ukraine',
    'VAT': 'Vatican City'
  };
  
  return countryMap[countryCode] || countryCode; // Return original code if not found
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get('date');
    const showLocationFilter = searchParams.get('showLocationFilter') === 'true';
    const filterParam = searchParams.get('filter');
    
    // Parse adhoc filter if provided (format: COUNTRYCODE_mode, e.g., JPN_inc)
    let filterType = 'GLOBAL';
    let filterLocations: string[] = [];
    let needsLocationFilter = showLocationFilter;
    
    if (filterParam && filterParam !== 'glo_bal' && filterParam !== 'global') {
      const parts = filterParam.split('_');
      if (parts.length >= 2) {
        const countryCode = parts[0];
        const mode = parts[1];
        
        // Convert country code to country name using shared mapping
        const countryName = getCountryName(countryCode);
        if (countryName) {
          filterType = mode === 'inc' ? 'INCLUDE' : 'EXCLUDE';
          filterLocations = [countryName];
          needsLocationFilter = true;
        }
      }
    }
    
    // Fix invalid date parsing - handle cases like "2025-07-03T13:21:02.3NZ"
    let targetDate: Date;
    if (dateParam) {
      try {
        // Clean up the date string by removing invalid parts and ensuring proper format
        let cleanDateParam = dateParam;
        
        // Remove milliseconds and timezone issues
        if (cleanDateParam.includes('.')) {
          cleanDateParam = cleanDateParam.split('.')[0] + 'Z';
        }
        
        // Ensure it ends with Z for UTC
        if (!cleanDateParam.endsWith('Z')) {
          cleanDateParam += 'Z';
        }
        
        targetDate = new Date(cleanDateParam);
        
        // Validate the date
        if (isNaN(targetDate.getTime())) {
          targetDate = new Date();
        } else {
        }
      } catch (error) {
        targetDate = new Date();
      }
    } else {
      targetDate = new Date();
    }
    
    // Await params as required by Next.js 15
    const { pollNumber } = await params;
    // Get the poll by secureHash with error handling for malformed DateTime values
    let poll;
    try {
      poll = await prisma.poll.findFirst({
        where: {
          secureHash: pollNumber,
          status: {
            in: ['live', 'ended'] // Allow both live and ended polls
          }
        },
        select: {
          id: true,
          title: true,
          secureHash: true,
          status: true,
          createdAt: true,
          locationFilterType: true,
          locationFilterLocations: true,
          options: {
            select: {
              id: true,
              text: true,
              color: true
            }
          }
        },
      });
    } catch (error) {
      console.error('Error fetching poll:', error);
      return NextResponse.json(
        { error: 'Failed to fetch poll data' },
        { status: 500 }
      );
    }

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }
    // Check if target date is the poll creation date (Day 0)
    const pollCreationDate = new Date(poll.createdAt);
    const targetDateOnly = targetDate.toISOString().split('T')[0];
    const creationDateOnly = pollCreationDate.toISOString().split('T')[0];
    // Note: We no longer return 0 votes for creation date - votes can exist on creation date

    // Use parsed adhoc filter or fall back to poll's location filter settings
    if (!needsLocationFilter && showLocationFilter && poll.locationFilterType && poll.locationFilterType !== 'GLOBAL' && poll.locationFilterLocations && poll.locationFilterLocations.length > 0) {
      // Fall back to poll's location filter settings
      needsLocationFilter = true;
      filterType = poll.locationFilterType;
      filterLocations = poll.locationFilterLocations;
    }
    
    if (needsLocationFilter) {
      // For location-filtered polls, we need to use the fallback method since database aggregation
      // doesn't support complex location filtering
    } else {
    }
    
    try {
      if (!needsLocationFilter) {
        // OPTIMIZATION: Use database aggregation for non-location-filtered polls
      // Get total votes count up to target date
      const totalVotes = await prisma.vote.count({
        where: {
          pollNumber: pollNumber,
          createdAt: {
            lte: targetDate
          }
        }
      });

        // Get all votes up to target date to calculate unique votes properly
        const allVotes = await prisma.vote.findMany({
          where: {
            pollNumber: pollNumber,
            createdAt: {
              lte: targetDate
            }
          },
          select: {
            userId: true,
            optionId: true,
            createdAt: true,
            latitude: true,
            longitude: true
          },
          orderBy: {
            createdAt: 'asc'
          }
        });

        // Group votes by user and get their latest vote (unique votes logic)
        const userLatestVotes = new Map<string, any>();
        
        allVotes.forEach(vote => {
          const userId = vote.userId;
          if (!userLatestVotes.has(userId) || 
              vote.createdAt > userLatestVotes.get(userId).createdAt) {
            userLatestVotes.set(userId, vote);
          }
        });

        // Get unique votes (latest vote per user)
        const uniqueVotes = Array.from(userLatestVotes.values());
        const totalUniqueVotes = uniqueVotes.length;
        // Calculate vote counts for each option from unique votes
        const optionVoteCounts = new Map<string, number>();
        poll.options.forEach(option => {
          optionVoteCounts.set(option.id, 0);
        });

        uniqueVotes.forEach(vote => {
          const currentCount = optionVoteCounts.get(vote.optionId) || 0;
          optionVoteCounts.set(vote.optionId, currentCount + 1);
        });

      // Calculate percentages and prepare response
      const optionsWithVotes = poll.options.map(option => {
          const voteCount = optionVoteCounts.get(option.id) || 0;
        const percentage = totalUniqueVotes > 0 ? (voteCount / totalUniqueVotes) * 100 : 0;
        
        return {
          id: option.id,
          text: option.text,
          color: option.color || '#4F46E5',
          votes: voteCount,
          percentage: Math.round(percentage * 10) / 10
        };
      });
      // For debugging, get a sample of unique votes (limited to avoid performance issues)
        const sampleUniqueVotes = uniqueVotes.slice(0, 100); // Take first 100 for performance

      // Process sample votes to show distribution
      const uniqueVoteDates = sampleUniqueVotes.map(v => new Date(v.createdAt).toISOString().split('T')[0]);
      const uniqueVoteDateCounts = uniqueVoteDates.reduce((acc, date) => {
        acc[date] = (acc[date] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      return NextResponse.json({
        pollId: poll.id,
        pollNumber: poll.secureHash,
        title: poll.title,
        targetDate: targetDate.toISOString(),
        totalVotes: totalVotes,
        totalUniqueVotes,
        options: optionsWithVotes,
        uniqueVotes: sampleUniqueVotes.map(vote => ({
          userId: vote.userId,
          username: 'Unknown',
          optionId: vote.optionId,
          optionText: poll.options.find(opt => opt.id === vote.optionId)?.text || 'Unknown Option',
          optionColor: poll.options.find(opt => opt.id === vote.optionId)?.color || '#4F46E5',
          votedAt: new Date(vote.createdAt).toISOString(),
          latitude: vote.latitude,
          longitude: vote.longitude
        })),
      }, {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300', // Cache for 1 minute, stale for 5 minutes
          'CDN-Cache-Control': 'public, max-age=60',
          'Vercel-CDN-Cache-Control': 'public, max-age=60'
        }
      });
      } else {
        // For location-filtered polls, use the fallback method
        // Execute the fallback method directly for location-filtered polls
      // Get all votes for this poll up to the target date with robust error handling
      let allVotes: any[] = [];
      
      try {
        // Use findMany instead of $queryRaw to avoid MongoDB provider issues
        const votesResult = await prisma.vote.findMany({
          where: {
            pollNumber: pollNumber,
            createdAt: {
              lte: targetDate
            }
          },
          select: {
            id: true,
            userId: true,
            optionId: true,
            createdAt: true,
            latitude: true,
            longitude: true
          },
          orderBy: {
            createdAt: 'asc'
          }
        });

        allVotes = votesResult.map(vote => ({
          ...vote,
          user: {
            id: vote.userId,
            username: 'Unknown'
          },
          option: {
            id: vote.optionId,
            text: poll.options.find(opt => opt.id === vote.optionId)?.text || 'Unknown Option',
            color: poll.options.find(opt => opt.id === vote.optionId)?.color || '#4F46E5'
          }
        }));

        // Debug: Show vote distribution by date
        const voteDates = allVotes.map(v => new Date(v.createdAt).toISOString().split('T')[0]);
        const uniqueDates = Array.from(new Set(voteDates)).sort();
      } catch (error) {
        console.error('Error fetching votes for unique votes API:', error);
        return NextResponse.json(
          { error: 'Failed to fetch votes' },
          { status: 500 }
        );
      }
      // Apply location filter if needed
      let filteredVotes = allVotes;
      if (needsLocationFilter) {
          try {
            filteredVotes = allVotes.filter(vote => {
              try {
                return passesLocationFilter(
            vote.latitude,
            vote.longitude,
            filterType,
            filterLocations
                );
              } catch (filterError) {
                console.error('Error applying location filter to vote:', filterError);
                // If there's an error with a specific vote, exclude it from filtering
                return true;
              }
            });
          } catch (locationFilterError) {
            console.error('Error applying location filter:', locationFilterError);
            // If location filtering fails, use all votes
            filteredVotes = allVotes;
          }
      }

      // Group votes by user and get their latest vote at the target date
      const userLatestVotes = new Map<string, any>();
      
      filteredVotes.forEach(vote => {
        const userId = vote.userId;
        const voteDate = new Date(vote.createdAt);
        
        if (!userLatestVotes.has(userId) || 
            voteDate > new Date(userLatestVotes.get(userId).createdAt)) {
          userLatestVotes.set(userId, vote);
        }
      });

      // Convert to array of unique votes
      const uniqueVotes = Array.from(userLatestVotes.values());
      // Debug: Show unique vote distribution by date
      const uniqueVoteDates = uniqueVotes.map(v => new Date(v.createdAt).toISOString().split('T')[0]);
      const uniqueVoteDateCounts = uniqueVoteDates.reduce((acc, date) => {
        acc[date] = (acc[date] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      // Calculate vote counts for each option
      const optionVoteCounts = new Map<string, number>();
      poll.options.forEach(option => {
        optionVoteCounts.set(option.id, 0);
      });

      uniqueVotes.forEach(vote => {
        const currentCount = optionVoteCounts.get(vote.optionId) || 0;
        optionVoteCounts.set(vote.optionId, currentCount + 1);
      });

      // Calculate percentages
      const totalUniqueVotes = uniqueVotes.length;
      const optionsWithVotes = poll.options.map(option => {
        const voteCount = optionVoteCounts.get(option.id) || 0;
        const percentage = totalUniqueVotes > 0 ? (voteCount / totalUniqueVotes) * 100 : 0;
        
        return {
          id: option.id,
          text: option.text,
          color: option.color || '#4F46E5',
          votes: voteCount,
          percentage: Math.round(percentage * 10) / 10
        };
      });
        try {
             return NextResponse.json({
         pollId: poll.id,
         pollNumber: poll.secureHash,
         title: poll.title,
         targetDate: targetDate.toISOString(),
         totalVotes: filteredVotes.length,
         totalUniqueVotes,
         options: optionsWithVotes,
         uniqueVotes: uniqueVotes.map(vote => ({
           userId: vote.userId,
           username: vote.user.username,
           optionId: vote.optionId,
           optionText: vote.option.text,
           optionColor: vote.option.color,
           votedAt: new Date(vote.createdAt).toISOString(),
           latitude: vote.latitude,
           longitude: vote.longitude
         }))
       }, {
         headers: {
           'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300', // Cache for 1 minute, stale for 5 minutes
           'CDN-Cache-Control': 'public, max-age=60',
           'Vercel-CDN-Cache-Control': 'public, max-age=60'
         }
       });
        } catch (responseError) {
          console.error('Error generating API response:', responseError);
          return NextResponse.json(
            { error: 'Failed to generate response data' },
            { status: 500 }
          );
        }
      }
    } catch (error) {
      console.error('Error in unique votes API:', error);
      return NextResponse.json(
        { error: 'Internal Server Error' },
        { status: 500 }
      );
    }

    // Fallback return statement in case no other return is reached
    return NextResponse.json(
      { error: 'No data available' },
      { status: 404 }
    );

  } catch (error) {
    console.error('Error fetching unique votes:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
} 