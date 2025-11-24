import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { UnifiedGeocodingService, getCountryName } from '@trudat/shared';

// Helper function to convert ISO alpha-3 codes to country names
function getCountryNameFromCode(countryCode: string): string {
  const countryMap: Record<string, string> = {
    'NGA': 'Nigeria',
    'USA': 'United States',
    'GBR': 'United Kingdom',
    'ZAF': 'South Africa',
    'TUR': 'Turkey',
    'DEU': 'Germany',
    'UKR': 'Ukraine',
    'JPN': 'Japan',
    'TCD': 'Chad',
    'NER': 'Niger',
    'MLI': 'Mali',
    'BFA': 'Burkina Faso',
    'SEN': 'Senegal',
    'SLE': 'Sierra Leone',
    'LBR': 'Liberia',
    'CAF': 'Central African Republic',
    'MRT': 'Mauritania',
    'GMB': 'Gambia',
    'GAB': 'Gabon',
    'LSO': 'Lesotho',
    'GNB': 'Guinea-Bissau',
    'GNQ': 'Equatorial Guinea',
    'CMR': 'Cameroon',
    'AGO': 'Angola',
    'SWZ': 'Eswatini',
    'DJI': 'Djibouti',
    'COM': 'Comoros',
    'CPV': 'Cape Verde',
    'STP': 'São Tomé and Príncipe',
    'SYC': 'Seychelles',
    'ZWE': 'Zimbabwe',
    'NAM': 'Namibia',
    'RWA': 'Rwanda',
    'BDI': 'Burundi',
    'TUN': 'Tunisia',
    'MMR': 'Myanmar',
    'PRK': 'North Korea',
    'UZB': 'Uzbekistan',
    'KHM': 'Cambodia',
    'KGZ': 'Kyrgyzstan',
    'TKM': 'Turkmenistan',
    'GEO': 'Georgia',
    'MNG': 'Mongolia',
    'ARM': 'Armenia',
    'TLS': 'Timor-Leste',
    'BRN': 'Brunei',
    'LIE': 'Liechtenstein',
    'MCO': 'Monaco',
    'SMR': 'San Marino',
    'AND': 'Andorra',
    'VAT': 'Vatican City',
    'MEX': 'Mexico',
    'GTM': 'Guatemala',
    'CUB': 'Cuba',
    'HTI': 'Haiti',
    'DOM': 'Dominican Republic',
    'HND': 'Honduras',
    'NIC': 'Nicaragua',
    'SLV': 'El Salvador',
    'CRI': 'Costa Rica',
    'PAN': 'Panama',
    'JAM': 'Jamaica',
    'TTO': 'Trinidad and Tobago',
    'BLZ': 'Belize',
    'BHS': 'Bahamas',
    'BRB': 'Barbados',
    'LCA': 'Saint Lucia',
    'GRD': 'Grenada',
    'VCT': 'Saint Vincent and the Grenadines',
    'ATG': 'Antigua and Barbuda',
    'DMA': 'Dominica',
    'KNA': 'Saint Kitts and Nevis',
    'ECU': 'Ecuador',
    'BOL': 'Bolivia',
    'PRY': 'Paraguay',
    'URY': 'Uruguay',
    'GUY': 'Guyana',
    'SUR': 'Suriname',
    'GUF': 'French Guiana',
    'NZL': 'New Zealand',
    'PNG': 'Papua New Guinea',
    'FJI': 'Fiji',
    'SLB': 'Solomon Islands',
    'VUT': 'Vanuatu',
    'WSM': 'Samoa',
    'KIR': 'Kiribati',
    'TON': 'Tonga',
    'FSM': 'Micronesia',
    'PLW': 'Palau',
    'MHL': 'Marshall Islands',
    'TUV': 'Tuvalu',
    'NRU': 'Nauru',
    'GRC': 'Greece',
    'SGP': 'Singapore',
    'AUS': 'Australia',
    'CAN': 'Canada',
    'FRA': 'France',
    'ITA': 'Italy',
    'ESP': 'Spain',
    'NLD': 'Netherlands',
    'BEL': 'Belgium',
    'CHE': 'Switzerland',
    'AUT': 'Austria',
    'SWE': 'Sweden',
    'NOR': 'Norway',
    'DNK': 'Denmark',
    'FIN': 'Finland',
    'POL': 'Poland',
    'CZE': 'Czech Republic',
    'HUN': 'Hungary',
    'RUS': 'Russia',
    'CHN': 'China',
    'KOR': 'South Korea',
    'IND': 'India',
    'THA': 'Thailand',
    'MYS': 'Malaysia',
    'IDN': 'Indonesia',
    'PHL': 'Philippines',
    'VNM': 'Vietnam',
    'BRA': 'Brazil',
    'ARG': 'Argentina',
    'CHL': 'Chile',
    'COL': 'Colombia',
    'PER': 'Peru',
    'VEN': 'Venezuela',
    'KEN': 'Kenya',
    'GHA': 'Ghana',
    'EGY': 'Egypt',
    'MAR': 'Morocco',
    'DZA': 'Algeria',
    'TUN': 'Tunisia',
    'LBY': 'Libya',
    'SDN': 'Sudan',
    'ETH': 'Ethiopia',
    'UGA': 'Uganda',
    'TZA': 'Tanzania',
    'RWA': 'Rwanda',
    'BDI': 'Burundi',
    'MWI': 'Malawi',
    'ZMB': 'Zambia',
    'ZWE': 'Zimbabwe',
    'BWA': 'Botswana',
    'NAM': 'Namibia',
    'MOZ': 'Mozambique',
    'MDG': 'Madagascar',
    'MUS': 'Mauritius',
    'SYC': 'Seychelles',
    'COM': 'Comoros',
    'DJI': 'Djibouti',
    'ERI': 'Eritrea',
    'SOM': 'Somalia',
    'PAK': 'Pakistan',
    'BGD': 'Bangladesh',
    'LKA': 'Sri Lanka',
    'NPL': 'Nepal',
    'BTN': 'Bhutan',
    'MDV': 'Maldives',
    'AFG': 'Afghanistan',
    'IRN': 'Iran',
    'IRQ': 'Iraq',
    'SYR': 'Syria',
    'LBN': 'Lebanon',
    'JOR': 'Jordan',
    'ISR': 'Israel',
    'PSE': 'Palestine',
    'CYP': 'Cyprus',
    'MLT': 'Malta',
    'ALB': 'Albania',
    'MKD': 'North Macedonia',
    'SRB': 'Serbia',
    'MNE': 'Montenegro',
    'BIH': 'Bosnia and Herzegovina',
    'HRV': 'Croatia',
    'SVN': 'Slovenia',
    'SVK': 'Slovakia',
    'UKR': 'Ukraine',
    'BLR': 'Belarus',
    'LTU': 'Lithuania',
    'LVA': 'Latvia',
    'EST': 'Estonia',
    'MDA': 'Moldova',
    'ROU': 'Romania',
    'BGR': 'Bulgaria'
  };
  
  return countryMap[countryCode] || countryCode;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { pollNumber } = await params;

    // Get poll first to check if it exists
    const poll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: { 
        id: true,
        title: true,
        defaultFilter: true
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Get votes with indexed location data for this poll (much more efficient)
    const votes = await prisma.vote.findMany({
      where: {
        pollNumber: pollNumber,
        countryCode3: { not: null }
      },
      select: {
        countryCode3: true
      }
    });

    // Process votes and group by country using indexed data
    const locationMap = new Map<string, number>();
    
    for (const vote of votes) {
      if (vote.countryCode3) {
        // Convert ISO alpha-3 to country name for display
        const countryName = getCountryName(vote.countryCode3);
        locationMap.set(countryName, (locationMap.get(countryName) || 0) + 1);
      }
    }

    // Convert to sorted array
    const locations = Array.from(locationMap.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10); // Limit to top 10 countries
    return NextResponse.json({ 
      success: true,
      pollTitle: poll.title,
      totalVotes: votes.length,
      locations 
    });
  } catch (error) {
    console.error('Public Geographic Distribution API: Error fetching poll locations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch geographic distribution' },
      { status: 500 }
    );
  }
} 