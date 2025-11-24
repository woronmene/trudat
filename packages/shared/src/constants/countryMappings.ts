// Single source of truth for country mappings across the entire platform
// This file contains comprehensive ISO 3-letter country code mappings

export interface CountryMapping {
  [key: string]: string;
}

// Comprehensive mapping from country names to ISO alpha-3 codes
export const COUNTRY_NAME_TO_CODE: CountryMapping = {
  // Africa
  'afghanistan': 'AFG', 'albania': 'ALB', 'algeria': 'DZA', 'andorra': 'AND',
  'angola': 'AGO', 'argentina': 'ARG', 'armenia': 'ARM', 'australia': 'AUS',
  'austria': 'AUT', 'azerbaijan': 'AZE', 'bahamas': 'BHS', 'bahrain': 'BHR',
  'bangladesh': 'BGD', 'barbados': 'BRB', 'belarus': 'BLR', 'belgium': 'BEL',
  'belize': 'BLZ', 'benin': 'BEN', 'bhutan': 'BTN', 'bolivia': 'BOL',
  'bosnia and herzegovina': 'BIH', 'botswana': 'BWA', 'brazil': 'BRA', 'brunei': 'BRN',
  'bulgaria': 'BGR', 'burkina faso': 'BFA', 'burundi': 'BDI', 'cambodia': 'KHM',
  'cameroon': 'CMR', 'canada': 'CAN', 'cape verde': 'CPV', 'central african republic': 'CAF',
  'chad': 'TCD', 'chile': 'CHL', 'china': 'CHN', 'colombia': 'COL',
  'comoros': 'COM', 'congo': 'COG', 'costa rica': 'CRI', 'croatia': 'HRV',
  'cuba': 'CUB', 'cyprus': 'CYP', 'czech republic': 'CZE', 'denmark': 'DNK',
  'djibouti': 'DJI', 'dominica': 'DMA', 'dominican republic': 'DOM', 'ecuador': 'ECU',
  'egypt': 'EGY', 'el salvador': 'SLV', 'equatorial guinea': 'GNQ', 'eritrea': 'ERI',
  'estonia': 'EST', 'ethiopia': 'ETH', 'fiji': 'FJI', 'finland': 'FIN',
  'france': 'FRA', 'gabon': 'GAB', 'gambia': 'GMB', 'georgia': 'GEO',
  'germany': 'DEU', 'ghana': 'GHA', 'greece': 'GRC', 'grenada': 'GRD',
  'guatemala': 'GTM', 'guinea': 'GIN', 'guinea-bissau': 'GNB', 'guyana': 'GUY',
  'haiti': 'HTI', 'honduras': 'HND', 'hungary': 'HUN', 'iceland': 'ISL',
  'india': 'IND', 'indonesia': 'IDN', 'iran': 'IRN', 'iraq': 'IRQ',
  'ireland': 'IRL', 'israel': 'ISR', 'italy': 'ITA', 'jamaica': 'JAM',
  'japan': 'JPN', 'jordan': 'JOR', 'kazakhstan': 'KAZ', 'kenya': 'KEN', 'kiribati': 'KIR',
  'kuwait': 'KWT', 'kyrgyzstan': 'KGZ', 'laos': 'LAO', 'latvia': 'LVA',
  'lebanon': 'LBN', 'lesotho': 'LSO', 'liberia': 'LBR', 'libya': 'LBY',
  'liechtenstein': 'LIE', 'lithuania': 'LTU', 'luxembourg': 'LUX', 'madagascar': 'MDG',
  'malawi': 'MWI', 'malaysia': 'MYS', 'maldives': 'MDV', 'mali': 'MLI',
  'malta': 'MLT', 'marshall islands': 'MHL', 'mauritania': 'MRT', 'mauritius': 'MUS',
  'mexico': 'MEX', 'micronesia': 'FSM', 'moldova': 'MDA', 'monaco': 'MCO',
  'mongolia': 'MNG', 'montenegro': 'MNE', 'morocco': 'MAR', 'mozambique': 'MOZ',
  'myanmar': 'MMR', 'namibia': 'NAM', 'nauru': 'NRU', 'nepal': 'NPL',
  'netherlands': 'NLD', 'new zealand': 'NZL', 'nicaragua': 'NIC', 'niger': 'NER',
  'nigeria': 'NGA', 'north korea': 'PRK', 'north macedonia': 'MKD', 'norway': 'NOR',
  'oman': 'OMN', 'pakistan': 'PAK', 'palau': 'PLW', 'panama': 'PAN',
  'papua new guinea': 'PNG', 'paraguay': 'PRY', 'peru': 'PER', 'philippines': 'PHL',
  'poland': 'POL', 'portugal': 'PRT', 'qatar': 'QAT', 'romania': 'ROU',
  'russia': 'RUS', 'rwanda': 'RWA', 'saint kitts and nevis': 'KNA', 'saint lucia': 'LCA',
  'saint vincent and the grenadines': 'VCT', 'samoa': 'WSM', 'san marino': 'SMR',
  'sao tome and principe': 'STP', 'saudi arabia': 'SAU', 'senegal': 'SEN',
  'serbia': 'SRB', 'seychelles': 'SYC', 'sierra leone': 'SLE', 'singapore': 'SGP',
  'slovakia': 'SVK', 'slovenia': 'SVN', 'solomon islands': 'SLB', 'somalia': 'SOM',
  'south africa': 'ZAF', 'south korea': 'KOR', 'south sudan': 'SSD', 'spain': 'ESP',
  'sri lanka': 'LKA', 'sudan': 'SDN', 'suriname': 'SUR', 'sweden': 'SWE',
  'switzerland': 'CHE', 'syria': 'SYR', 'taiwan': 'TWN', 'tajikistan': 'TJK',
  'tanzania': 'TZA', 'thailand': 'THA', 'togo': 'TGO', 'tonga': 'TON',
  'trinidad and tobago': 'TTO', 'tunisia': 'TUN', 'turkey': 'TUR', 'turkmenistan': 'TKM',
  'tuvalu': 'TUV', 'uganda': 'UGA', 'ukraine': 'UKR', 'united arab emirates': 'ARE',
  'united kingdom': 'GBR', 'united states': 'USA', 'united states of america': 'USA',
  'uruguay': 'URY', 'uzbekistan': 'UZB', 'vanuatu': 'VUT', 'vatican city': 'VAT',
  'venezuela': 'VEN', 'vietnam': 'VNM', 'yemen': 'YEM', 'zambia': 'ZMB', 'zimbabwe': 'ZWE'
};

// Comprehensive mapping from ISO alpha-3 codes to country names
export const COUNTRY_CODE_TO_NAME: CountryMapping = {
  'AFG': 'Afghanistan', 'ALB': 'Albania', 'DZA': 'Algeria', 'AND': 'Andorra',
  'AGO': 'Angola', 'ARG': 'Argentina', 'ARM': 'Armenia', 'AUS': 'Australia',
  'AUT': 'Austria', 'AZE': 'Azerbaijan', 'BHS': 'Bahamas', 'BHR': 'Bahrain',
  'BGD': 'Bangladesh', 'BRB': 'Barbados', 'BLR': 'Belarus', 'BEL': 'Belgium',
  'BLZ': 'Belize', 'BEN': 'Benin', 'BTN': 'Bhutan', 'BOL': 'Bolivia',
  'BIH': 'Bosnia and Herzegovina', 'BWA': 'Botswana', 'BRA': 'Brazil', 'BRN': 'Brunei',
  'BGR': 'Bulgaria', 'BFA': 'Burkina Faso', 'BDI': 'Burundi', 'KHM': 'Cambodia',
  'CMR': 'Cameroon', 'CAN': 'Canada', 'CPV': 'Cape Verde', 'CAF': 'Central African Republic',
  'TCD': 'Chad', 'CHL': 'Chile', 'CHN': 'China', 'COL': 'Colombia',
  'COM': 'Comoros', 'COG': 'Republic of the Congo', 'CRI': 'Costa Rica', 'HRV': 'Croatia',
  'CUB': 'Cuba', 'CYP': 'Cyprus', 'CZE': 'Czech Republic', 'DNK': 'Denmark',
  'DJI': 'Djibouti', 'DMA': 'Dominica', 'DOM': 'Dominican Republic', 'ECU': 'Ecuador',
  'EGY': 'Egypt', 'SLV': 'El Salvador', 'GNQ': 'Equatorial Guinea', 'ERI': 'Eritrea',
  'EST': 'Estonia', 'ETH': 'Ethiopia', 'FJI': 'Fiji', 'FIN': 'Finland',
  'FRA': 'France', 'GAB': 'Gabon', 'GMB': 'Gambia', 'GEO': 'Georgia',
  'DEU': 'Germany', 'GHA': 'Ghana', 'GRC': 'Greece', 'GRD': 'Grenada',
  'GTM': 'Guatemala', 'GIN': 'Guinea', 'GNB': 'Guinea-Bissau', 'GUY': 'Guyana',
  'HTI': 'Haiti', 'HND': 'Honduras', 'HUN': 'Hungary', 'ISL': 'Iceland',
  'IND': 'India', 'IDN': 'Indonesia', 'IRN': 'Iran', 'IRQ': 'Iraq',
  'IRL': 'Ireland', 'ISR': 'Israel', 'ITA': 'Italy', 'JAM': 'Jamaica',
  'JPN': 'Japan', 'JOR': 'Jordan', 'KAZ': 'Kazakhstan', 'KEN': 'Kenya', 'KIR': 'Kiribati',
  'KWT': 'Kuwait', 'KGZ': 'Kyrgyzstan', 'LAO': 'Laos', 'LVA': 'Latvia',
  'LBN': 'Lebanon', 'LSO': 'Lesotho', 'LBR': 'Liberia', 'LBY': 'Libya',
  'LIE': 'Liechtenstein', 'LTU': 'Lithuania', 'LUX': 'Luxembourg', 'MDG': 'Madagascar',
  'MWI': 'Malawi', 'MYS': 'Malaysia', 'MDV': 'Maldives', 'MLI': 'Mali',
  'MLT': 'Malta', 'MHL': 'Marshall Islands', 'MRT': 'Mauritania', 'MUS': 'Mauritius',
  'MEX': 'Mexico', 'FSM': 'Micronesia', 'MDA': 'Moldova', 'MCO': 'Monaco',
  'MNG': 'Mongolia', 'MNE': 'Montenegro', 'MAR': 'Morocco', 'MOZ': 'Mozambique',
  'MMR': 'Myanmar', 'NAM': 'Namibia', 'NRU': 'Nauru', 'NPL': 'Nepal',
  'NLD': 'Netherlands', 'NZL': 'New Zealand', 'NIC': 'Nicaragua', 'NER': 'Niger',
  'NGA': 'Nigeria', 'PRK': 'North Korea', 'MKD': 'North Macedonia', 'NOR': 'Norway',
  'OMN': 'Oman', 'PAK': 'Pakistan', 'PLW': 'Palau', 'PAN': 'Panama',
  'PNG': 'Papua New Guinea', 'PRY': 'Paraguay', 'PER': 'Peru', 'PHL': 'Philippines',
  'POL': 'Poland', 'PRT': 'Portugal', 'QAT': 'Qatar', 'ROU': 'Romania',
  'RUS': 'Russia', 'RWA': 'Rwanda', 'KNA': 'Saint Kitts and Nevis', 'LCA': 'Saint Lucia',
  'VCT': 'Saint Vincent and the Grenadines', 'WSM': 'Samoa', 'SMR': 'San Marino',
  'STP': 'São Tomé and Príncipe', 'SAU': 'Saudi Arabia', 'SEN': 'Senegal',
  'SRB': 'Serbia', 'SYC': 'Seychelles', 'SLE': 'Sierra Leone', 'SGP': 'Singapore',
  'SVK': 'Slovakia', 'SVN': 'Slovenia', 'SLB': 'Solomon Islands', 'SOM': 'Somalia',
  'ZAF': 'South Africa', 'KOR': 'South Korea', 'SSD': 'South Sudan', 'ESP': 'Spain',
  'LKA': 'Sri Lanka', 'SDN': 'Sudan', 'SUR': 'Suriname', 'SWE': 'Sweden',
  'CHE': 'Switzerland', 'SYR': 'Syria', 'TWN': 'Taiwan', 'TJK': 'Tajikistan',
  'TZA': 'Tanzania', 'THA': 'Thailand', 'TGO': 'Togo', 'TON': 'Tonga',
  'TTO': 'Trinidad and Tobago', 'TUN': 'Tunisia', 'TUR': 'Turkey', 'TKM': 'Turkmenistan',
  'TUV': 'Tuvalu', 'UGA': 'Uganda', 'UKR': 'Ukraine', 'ARE': 'United Arab Emirates',
  'GBR': 'United Kingdom', 'USA': 'United States', 'URY': 'Uruguay', 'UZB': 'Uzbekistan',
  'VUT': 'Vanuatu', 'VAT': 'Vatican City', 'VEN': 'Venezuela', 'VNM': 'Vietnam',
  'YEM': 'Yemen', 'ZMB': 'Zambia', 'ZWE': 'Zimbabwe'
};

// Legacy incorrect code mappings (for backward compatibility)
export const LEGACY_CODE_MAPPINGS: CountryMapping = {
  'JAP': 'JPN', 'NIG': 'NGA', 'UK': 'GBR', 'GER': 'DEU', 'SA': 'ZAF'
};

// Helper function to get ISO 3-letter code from country name
export function getCountryCode(countryName: string): string {
  const normalized = countryName.toLowerCase().trim();
  return COUNTRY_NAME_TO_CODE[normalized] || countryName.toUpperCase().substring(0, 3);
}

// Helper function to get country name from ISO 3-letter code
export function getCountryName(countryCode: string): string {
  const normalized = countryCode.toUpperCase().trim();
  
  // Check legacy mappings first
  const legacyCode = LEGACY_CODE_MAPPINGS[normalized];
  if (legacyCode) {
    return COUNTRY_CODE_TO_NAME[legacyCode] || normalized;
  }
  
  return COUNTRY_CODE_TO_NAME[normalized] || normalized;
}

// Helper function to normalize any country code to proper ISO 3-letter format
export function normalizeCountryCode(input: string): string {
  const normalized = input.toUpperCase().trim();
  
  // Check if it's already a proper ISO code
  if (COUNTRY_CODE_TO_NAME[normalized]) {
    return normalized;
  }
  
  // Check legacy mappings
  if (LEGACY_CODE_MAPPINGS[normalized]) {
    return LEGACY_CODE_MAPPINGS[normalized];
  }
  
  // Try to find by country name
  const byName = COUNTRY_NAME_TO_CODE[input.toLowerCase().trim()];
  if (byName) {
    return byName;
  }
  
  // Fallback to input (should not happen with proper usage)
  return normalized;
}
