import { MongoClient } from 'mongodb';

// Comprehensive country boundaries data
const COUNTRY_BOUNDARIES = {
  // Africa
  'Nigeria': { lat: [4.27, 13.89], lng: [2.69, 14.68], code: 'NG', continent: 'Africa' },
  'Ghana': { lat: [4.74, 11.17], lng: [-3.26, 1.20], code: 'GH', continent: 'Africa' },
  'Kenya': { lat: [-4.68, 5.51], lng: [33.91, 41.91], code: 'KE', continent: 'Africa' },
  'South Africa': { lat: [-34.84, -22.13], lng: [16.34, 32.89], code: 'ZA', continent: 'Africa' },
  'Egypt': { lat: [22.0, 31.67], lng: [24.70, 37.0], code: 'EG', continent: 'Africa' },
  'Morocco': { lat: [27.66, 35.92], lng: [-17.02, -1.12], code: 'MA', continent: 'Africa' },
  'Algeria': { lat: [19.0, 37.0], lng: [-8.67, 12.0], code: 'DZ', continent: 'Africa' },
  'Ethiopia': { lat: [3.0, 15.0], lng: [33.0, 48.0], code: 'ET', continent: 'Africa' },
  'Tanzania': { lat: [-12.0, -1.0], lng: [29.0, 41.0], code: 'TZ', continent: 'Africa' },
  'Uganda': { lat: [-1.0, 4.0], lng: [29.0, 35.0], code: 'UG', continent: 'Africa' },
  'Rwanda': { lat: [-3.0, -1.0], lng: [28.0, 31.0], code: 'RW', continent: 'Africa' },
  'Sierra Leone': { lat: [6.0, 10.0], lng: [-13.0, -10.0], code: 'SL', continent: 'Africa' },
  'Liberia': { lat: [4.0, 8.5], lng: [-11.5, -7.5], code: 'LR', continent: 'Africa' },
  'Togo': { lat: [6.0, 11.0], lng: [0.5, 2.0], code: 'TG', continent: 'Africa' },
  'Senegal': { lat: [12.0, 17.0], lng: [-18.0, -11.0], code: 'SN', continent: 'Africa' },
  'Ivory Coast': { lat: [7.0, 12.0], lng: [-6.0, -2.0], code: 'CI', continent: 'Africa' },
  'Burkina Faso': { lat: [9.0, 15.0], lng: [-5.0, 2.0], code: 'BF', continent: 'Africa' },
  'Mali': { lat: [10.0, 15.0], lng: [-4.0, 2.0], code: 'ML', continent: 'Africa' },
  'Niger': { lat: [11.0, 16.0], lng: [-4.0, 2.0], code: 'NE', continent: 'Africa' },
  'Cameroon': { lat: [6.0, 14.0], lng: [2.0, 15.0], code: 'CM', continent: 'Africa' },
  'Chad': { lat: [1.0, 13.0], lng: [8.0, 17.0], code: 'TD', continent: 'Africa' },
  'Benin': { lat: [1.5, 3.5], lng: [1.0, 3.0], code: 'BJ', continent: 'Africa' },

  // Europe
  'United Kingdom': { lat: [49.9, 60.85], lng: [-8.65, 1.77], code: 'GB', continent: 'Europe' },
  'Germany': { lat: [47.0, 55.0], lng: [5.0, 15.0], code: 'DE', continent: 'Europe' },
  'France': { lat: [41.0, 51.0], lng: [-5.0, 10.0], code: 'FR', continent: 'Europe' },
  'Ukraine': { lat: [44.0, 53.0], lng: [22.0, 40.0], code: 'UA', continent: 'Europe' },
  'Turkey': { lat: [35.0, 43.0], lng: [26.0, 45.0], code: 'TR', continent: 'Europe' },
  'Greece': { lat: [35.0, 42.0], lng: [19.0, 28.0], code: 'GR', continent: 'Europe' },
  'Spain': { lat: [36.0, 44.0], lng: [-9.0, 4.0], code: 'ES', continent: 'Europe' },
  'Italy': { lat: [35.0, 47.0], lng: [6.0, 19.0], code: 'IT', continent: 'Europe' },
  'Poland': { lat: [49.0, 55.0], lng: [14.0, 24.0], code: 'PL', continent: 'Europe' },
  'Netherlands': { lat: [50.0, 54.0], lng: [3.0, 8.0], code: 'NL', continent: 'Europe' },
  'Belgium': { lat: [49.0, 51.0], lng: [2.0, 6.0], code: 'BE', continent: 'Europe' },
  'Switzerland': { lat: [45.0, 48.0], lng: [5.0, 11.0], code: 'CH', continent: 'Europe' },
  'Austria': { lat: [46.0, 49.0], lng: [9.0, 18.0], code: 'AT', continent: 'Europe' },
  'Sweden': { lat: [55.0, 69.0], lng: [11.0, 24.0], code: 'SE', continent: 'Europe' },
  'Norway': { lat: [58.0, 71.0], lng: [4.0, 31.0], code: 'NO', continent: 'Europe' },
  'Denmark': { lat: [54.0, 58.0], lng: [8.0, 15.0], code: 'DK', continent: 'Europe' },
  'Finland': { lat: [60.0, 70.0], lng: [20.0, 31.0], code: 'FI', continent: 'Europe' },
  'Ireland': { lat: [51.0, 55.0], lng: [-11.0, -5.0], code: 'IE', continent: 'Europe' },
  'Portugal': { lat: [37.0, 42.0], lng: [-9.0, -6.0], code: 'PT', continent: 'Europe' },
  'Czech Republic': { lat: [48.0, 51.0], lng: [12.0, 19.0], code: 'CZ', continent: 'Europe' },
  'Hungary': { lat: [45.0, 49.0], lng: [16.0, 23.0], code: 'HU', continent: 'Europe' },
  'Romania': { lat: [43.0, 48.0], lng: [20.0, 30.0], code: 'RO', continent: 'Europe' },
  'Bulgaria': { lat: [41.0, 44.0], lng: [22.0, 29.0], code: 'BG', continent: 'Europe' },
  'Croatia': { lat: [42.0, 47.0], lng: [13.0, 20.0], code: 'HR', continent: 'Europe' },
  'Serbia': { lat: [42.0, 46.0], lng: [18.0, 23.0], code: 'RS', continent: 'Europe' },
  'Slovenia': { lat: [45.0, 47.0], lng: [13.0, 17.0], code: 'SI', continent: 'Europe' },
  'Slovakia': { lat: [47.0, 50.0], lng: [16.0, 23.0], code: 'SK', continent: 'Europe' },
  'Lithuania': { lat: [53.0, 57.0], lng: [20.0, 27.0], code: 'LT', continent: 'Europe' },
  'Latvia': { lat: [55.0, 58.0], lng: [20.0, 28.0], code: 'LV', continent: 'Europe' },
  'Estonia': { lat: [57.0, 60.0], lng: [22.0, 28.0], code: 'EE', continent: 'Europe' },
  'Luxembourg': { lat: [49.0, 50.0], lng: [5.0, 7.0], code: 'LU', continent: 'Europe' },
  'Malta': { lat: [35.0, 36.0], lng: [14.0, 15.0], code: 'MT', continent: 'Europe' },
  'Cyprus': { lat: [34.0, 36.0], lng: [32.0, 35.0], code: 'CY', continent: 'Europe' },
  'Iceland': { lat: [63.0, 67.0], lng: [-25.0, -13.0], code: 'IS', continent: 'Europe' },

  // Asia
  'Japan': { lat: [30.0, 46.0], lng: [129.0, 146.0], code: 'JP', continent: 'Asia' },
  'China': { lat: [18.0, 54.0], lng: [73.0, 135.0], code: 'CN', continent: 'Asia' },
  'India': { lat: [8.0, 37.0], lng: [68.0, 97.0], code: 'IN', continent: 'Asia' },
  'Singapore': { lat: [1.0, 2.0], lng: [103.0, 105.0], code: 'SG', continent: 'Asia' },
  'United Arab Emirates': { lat: [22.0, 26.0], lng: [51.0, 57.0], code: 'AE', continent: 'Asia' },
  'South Korea': { lat: [33.0, 39.0], lng: [124.0, 132.0], code: 'KR', continent: 'Asia' },
  'North Korea': { lat: [37.0, 43.0], lng: [124.0, 131.0], code: 'KP', continent: 'Asia' },
  'Thailand': { lat: [5.0, 21.0], lng: [97.0, 106.0], code: 'TH', continent: 'Asia' },
  'Vietnam': { lat: [8.0, 23.0], lng: [102.0, 110.0], code: 'VN', continent: 'Asia' },
  'Malaysia': { lat: [1.0, 7.0], lng: [100.0, 119.0], code: 'MY', continent: 'Asia' },
  'Indonesia': { lat: [-11.0, 6.0], lng: [95.0, 141.0], code: 'ID', continent: 'Asia' },
  'Philippines': { lat: [5.0, 21.0], lng: [116.0, 127.0], code: 'PH', continent: 'Asia' },
  'Pakistan': { lat: [24.0, 37.0], lng: [61.0, 75.0], code: 'PK', continent: 'Asia' },
  'Bangladesh': { lat: [20.0, 27.0], lng: [88.0, 93.0], code: 'BD', continent: 'Asia' },
  'Sri Lanka': { lat: [6.0, 10.0], lng: [79.0, 82.0], code: 'LK', continent: 'Asia' },
  'Nepal': { lat: [26.0, 30.0], lng: [80.0, 88.0], code: 'NP', continent: 'Asia' },
  'Bhutan': { lat: [27.0, 29.0], lng: [88.0, 92.0], code: 'BT', continent: 'Asia' },
  'Myanmar': { lat: [10.0, 28.0], lng: [92.0, 101.0], code: 'MM', continent: 'Asia' },
  'Laos': { lat: [14.0, 23.0], lng: [100.0, 108.0], code: 'LA', continent: 'Asia' },
  'Cambodia': { lat: [10.0, 15.0], lng: [102.0, 108.0], code: 'KH', continent: 'Asia' },
  'Mongolia': { lat: [42.0, 52.0], lng: [87.0, 120.0], code: 'MN', continent: 'Asia' },
  'Kazakhstan': { lat: [40.0, 56.0], lng: [46.0, 87.0], code: 'KZ', continent: 'Asia' },
  'Uzbekistan': { lat: [37.0, 46.0], lng: [56.0, 74.0], code: 'UZ', continent: 'Asia' },
  'Kyrgyzstan': { lat: [39.0, 43.0], lng: [69.0, 81.0], code: 'KG', continent: 'Asia' },
  'Tajikistan': { lat: [36.0, 41.0], lng: [67.0, 75.0], code: 'TJ', continent: 'Asia' },
  'Turkmenistan': { lat: [35.0, 43.0], lng: [52.0, 67.0], code: 'TM', continent: 'Asia' },
  'Afghanistan': { lat: [29.0, 39.0], lng: [60.0, 75.0], code: 'AF', continent: 'Asia' },
  'Iran': { lat: [25.0, 40.0], lng: [44.0, 64.0], code: 'IR', continent: 'Asia' },
  'Iraq': { lat: [29.0, 37.0], lng: [38.0, 49.0], code: 'IQ', continent: 'Asia' },
  'Syria': { lat: [32.0, 37.0], lng: [35.0, 42.0], code: 'SY', continent: 'Asia' },
  'Lebanon': { lat: [33.0, 35.0], lng: [35.0, 37.0], code: 'LB', continent: 'Asia' },
  'Jordan': { lat: [29.0, 33.0], lng: [34.0, 39.0], code: 'JO', continent: 'Asia' },
  'Israel': { lat: [29.0, 33.0], lng: [34.0, 36.0], code: 'IL', continent: 'Asia' },
  'Palestine': { lat: [31.0, 32.0], lng: [34.0, 36.0], code: 'PS', continent: 'Asia' },
  'Saudi Arabia': { lat: [16.0, 33.0], lng: [34.0, 56.0], code: 'SA', continent: 'Asia' },
  'Yemen': { lat: [12.0, 19.0], lng: [42.0, 55.0], code: 'YE', continent: 'Asia' },
  'Oman': { lat: [16.0, 26.0], lng: [52.0, 60.0], code: 'OM', continent: 'Asia' },
  'Qatar': { lat: [24.0, 26.0], lng: [50.0, 52.0], code: 'QA', continent: 'Asia' },
  'Kuwait': { lat: [28.0, 31.0], lng: [46.0, 49.0], code: 'KW', continent: 'Asia' },
  'Bahrain': { lat: [26.0, 27.0], lng: [50.0, 51.0], code: 'BH', continent: 'Asia' },
  'Georgia': { lat: [41.0, 44.0], lng: [40.0, 47.0], code: 'GE', continent: 'Asia' },
  'Armenia': { lat: [38.0, 41.0], lng: [43.0, 47.0], code: 'AM', continent: 'Asia' },
  'Azerbaijan': { lat: [38.0, 42.0], lng: [44.0, 51.0], code: 'AZ', continent: 'Asia' },
  'Taiwan': { lat: [21.0, 26.0], lng: [119.0, 125.0], code: 'TW', continent: 'Asia' },
  'Hong Kong': { lat: [22.0, 23.0], lng: [113.0, 115.0], code: 'HK', continent: 'Asia' },
  'Macau': { lat: [22.0, 23.0], lng: [113.0, 114.0], code: 'MO', continent: 'Asia' },

  // North America
  'United States': { lat: [24.52, 49.38], lng: [-124.73, -66.95], code: 'US', continent: 'North America' },
  'Canada': { lat: [41.0, 84.0], lng: [-141.0, -52.0], code: 'CA', continent: 'North America' },
  'Mexico': { lat: [14.0, 33.0], lng: [-118.0, -86.0], code: 'MX', continent: 'North America' },
  'Cuba': { lat: [19.0, 24.0], lng: [-85.0, -74.0], code: 'CU', continent: 'North America' },
  'Jamaica': { lat: [17.0, 19.0], lng: [-79.0, -76.0], code: 'JM', continent: 'North America' },
  'Haiti': { lat: [18.0, 20.0], lng: [-75.0, -71.0], code: 'HT', continent: 'North America' },
  'Dominican Republic': { lat: [17.0, 20.0], lng: [-72.0, -68.0], code: 'DO', continent: 'North America' },
  'Puerto Rico': { lat: [17.0, 19.0], lng: [-68.0, -65.0], code: 'PR', continent: 'North America' },
  'Bahamas': { lat: [20.0, 27.0], lng: [-81.0, -72.0], code: 'BS', continent: 'North America' },
  'Barbados': { lat: [13.0, 14.0], lng: [-60.0, -59.0], code: 'BB', continent: 'North America' },
  'Trinidad and Tobago': { lat: [10.0, 11.0], lng: [-62.0, -60.0], code: 'TT', continent: 'North America' },
  'Grenada': { lat: [12.0, 13.0], lng: [-62.0, -61.0], code: 'GD', continent: 'North America' },
  'Saint Lucia': { lat: [13.0, 14.0], lng: [-61.0, -60.0], code: 'LC', continent: 'North America' },
  'Saint Vincent and the Grenadines': { lat: [12.0, 14.0], lng: [-62.0, -60.0], code: 'VC', continent: 'North America' },
  'Antigua and Barbuda': { lat: [16.0, 18.0], lng: [-62.0, -61.0], code: 'AG', continent: 'North America' },
  'Saint Kitts and Nevis': { lat: [17.0, 18.0], lng: [-63.0, -62.0], code: 'KN', continent: 'North America' },
  'Dominica': { lat: [15.0, 16.0], lng: [-61.0, -61.0], code: 'DM', continent: 'North America' },
  'Belize': { lat: [15.0, 18.0], lng: [-89.0, -87.0], code: 'BZ', continent: 'North America' },
  'Guatemala': { lat: [13.0, 18.0], lng: [-92.0, -88.0], code: 'GT', continent: 'North America' },
  'Honduras': { lat: [13.0, 17.0], lng: [-89.0, -83.0], code: 'HN', continent: 'North America' },
  'El Salvador': { lat: [13.0, 15.0], lng: [-90.0, -87.0], code: 'SV', continent: 'North America' },
  'Nicaragua': { lat: [11.0, 15.0], lng: [-88.0, -83.0], code: 'NI', continent: 'North America' },
  'Costa Rica': { lat: [8.0, 11.0], lng: [-86.0, -82.0], code: 'CR', continent: 'North America' },
  'Panama': { lat: [7.0, 10.0], lng: [-83.0, -77.0], code: 'PA', continent: 'North America' },

  // South America
  'Brazil': { lat: [-34.0, 6.0], lng: [-74.0, -34.0], code: 'BR', continent: 'South America' },
  'Argentina': { lat: [-55.0, -21.0], lng: [-74.0, -53.0], code: 'AR', continent: 'South America' },
  'Chile': { lat: [-56.0, -17.0], lng: [-75.0, -66.0], code: 'CL', continent: 'South America' },
  'Peru': { lat: [-20.0, 0.0], lng: [-84.0, -68.0], code: 'PE', continent: 'South America' },
  'Colombia': { lat: [-5.0, 13.0], lng: [-82.0, -66.0], code: 'CO', continent: 'South America' },
  'Venezuela': { lat: [0.0, 13.0], lng: [-74.0, -59.0], code: 'VE', continent: 'South America' },
  'Ecuador': { lat: [-5.0, 2.0], lng: [-82.0, -75.0], code: 'EC', continent: 'South America' },
  'Bolivia': { lat: [-23.0, -9.0], lng: [-70.0, -57.0], code: 'BO', continent: 'South America' },
  'Paraguay': { lat: [-28.0, -19.0], lng: [-63.0, -54.0], code: 'PY', continent: 'South America' },
  'Uruguay': { lat: [-35.0, -30.0], lng: [-59.0, -53.0], code: 'UY', continent: 'South America' },
  'Guyana': { lat: [1.0, 9.0], lng: [-62.0, -56.0], code: 'GY', continent: 'South America' },
  'Suriname': { lat: [2.0, 6.0], lng: [-58.0, -53.0], code: 'SR', continent: 'South America' },
  'French Guiana': { lat: [2.0, 6.0], lng: [-54.0, -51.0], code: 'GF', continent: 'South America' },

  // Oceania
  'Australia': { lat: [-44.0, -10.0], lng: [113.0, 154.0], code: 'AU', continent: 'Oceania' },
  'New Zealand': { lat: [-47.0, -34.0], lng: [166.0, 179.0], code: 'NZ', continent: 'Oceania' },
  'Papua New Guinea': { lat: [-12.0, -1.0], lng: [140.0, 156.0], code: 'PG', continent: 'Oceania' },
  'Fiji': { lat: [-21.0, -12.0], lng: [177.0, -178.0], code: 'FJ', continent: 'Oceania' },
  'Solomon Islands': { lat: [-13.0, -5.0], lng: [155.0, 170.0], code: 'SB', continent: 'Oceania' },
  'Vanuatu': { lat: [-21.0, -13.0], lng: [166.0, 170.0], code: 'VU', continent: 'Oceania' },
  'New Caledonia': { lat: [-23.0, -19.0], lng: [163.0, 168.0], code: 'NC', continent: 'Oceania' },
  'Samoa': { lat: [-15.0, -13.0], lng: [-173.0, -171.0], code: 'WS', continent: 'Oceania' },
  'Tonga': { lat: [-24.0, -15.0], lng: [-176.0, -173.0], code: 'TO', continent: 'Oceania' },
  'Micronesia': { lat: [1.0, 10.0], lng: [137.0, 163.0], code: 'FM', continent: 'Oceania' },
  'Palau': { lat: [2.0, 8.0], lng: [131.0, 135.0], code: 'PW', continent: 'Oceania' },
  'Marshall Islands': { lat: [4.0, 15.0], lng: [160.0, 173.0], code: 'MH', continent: 'Oceania' },
  'Kiribati': { lat: [-12.0, 5.0], lng: [-175.0, 175.0], code: 'KI', continent: 'Oceania' },
  'Tuvalu': { lat: [-11.0, -5.0], lng: [176.0, 180.0], code: 'TV', continent: 'Oceania' },
  'Nauru': { lat: [-1.0, 0.0], lng: [166.0, 167.0], code: 'NR', continent: 'Oceania' }
};

export interface GeocodingResult {
  country: string;
  countryCode: string;
  continent: string;
  city?: string;
  confidence: 'high' | 'medium' | 'low';
  method: 'boundaries' | 'api' | 'fallback';
}

export class GeocodingService {
  private static mongoClient: MongoClient | null = null;

  /**
   * Get country from coordinates using multiple methods
   */
  static async getCountryFromCoordinates(latitude: number, longitude: number): Promise<GeocodingResult> {
    if (!latitude || !longitude) {
      return {
        country: 'Unknown',
        countryCode: 'UNK',
        continent: 'Unknown',
        confidence: 'low',
        method: 'fallback'
      };
    }

    // Method 1: Check against known country boundaries
    const boundaryResult = this.checkCountryBoundaries(latitude, longitude);
    if (boundaryResult) {
      return {
        ...boundaryResult,
        confidence: 'high',
        method: 'boundaries'
      };
    }

    // Method 2: Try geocoding API (if available)
    try {
      const apiResult = await this.geocodeWithAPI(latitude, longitude);
      if (apiResult) {
        return {
          ...apiResult,
          confidence: 'high',
          method: 'api'
        };
      }
    } catch (error) {
      console.warn('Geocoding API failed, using fallback:', error);
    }

    // Method 3: Fallback to continent-based mapping
    const fallbackResult = this.getContinentFallback(latitude, longitude);
    return {
      ...fallbackResult,
      confidence: 'low',
      method: 'fallback'
    };
  }

  /**
   * Check coordinates against known country boundaries
   */
  private static checkCountryBoundaries(latitude: number, longitude: number): GeocodingResult | null {
    for (const [countryName, boundary] of Object.entries(COUNTRY_BOUNDARIES)) {
      const { lat, lng, code, continent } = boundary;
      
      if (latitude >= lat[0] && latitude <= lat[1] && 
          longitude >= lng[0] && longitude <= lng[1]) {
        return {
          country: countryName,
          countryCode: code,
          continent: continent,
          confidence: 'medium' as const,
          method: 'boundaries' as const
        };
      }
    }
    return null;
  }

  /**
   * Geocode using external API (placeholder for future implementation)
   */
  private static async geocodeWithAPI(latitude: number, longitude: number): Promise<GeocodingResult | null> {
    // TODO: Implement with a real geocoding service like:
    // - Google Geocoding API
    // - OpenStreetMap Nominatim
    // - MapBox Geocoding API
    // - Here Geocoding API
    
    // For now, return null to use fallback
    return null;
  }

  /**
   * Fallback to continent-based mapping
   */
  private static getContinentFallback(latitude: number, longitude: number): GeocodingResult {
    // Europe
    if (latitude >= 35.0 && latitude <= 70.0 && longitude >= -10.0 && longitude <= 40.0) {
      return {
        country: 'Europe',
        countryCode: 'EU',
        continent: 'Europe',
        confidence: 'low' as const,
        method: 'fallback' as const
      };
    }
    
    // Asia
    if (latitude >= 10.0 && latitude <= 55.0 && longitude >= 30.0 && longitude <= 180.0) {
      return {
        country: 'Asia',
        countryCode: 'AS',
        continent: 'Asia',
        confidence: 'low' as const,
        method: 'fallback' as const
      };
    }
    
    // Africa
    if (latitude >= -35.0 && latitude <= 35.0 && longitude >= -20.0 && longitude <= 50.0) {
      return {
        country: 'Africa',
        countryCode: 'AF',
        continent: 'Africa',
        confidence: 'low' as const,
        method: 'fallback' as const
      };
    }
    
    // North America
    if (latitude >= 10.0 && latitude <= 70.0 && longitude >= -170.0 && longitude <= -50.0) {
      return {
        country: 'North America',
        countryCode: 'NA',
        continent: 'North America',
        confidence: 'low' as const,
        method: 'fallback' as const
      };
    }
    
    // South America
    if (latitude >= -55.0 && latitude <= 15.0 && longitude >= -90.0 && longitude <= -30.0) {
      return {
        country: 'South America',
        countryCode: 'SA',
        continent: 'South America',
        confidence: 'low' as const,
        method: 'fallback' as const
      };
    }
    
    // Oceania
    if (latitude >= -50.0 && latitude <= 0.0 && longitude >= 110.0 && longitude <= 180.0) {
      return {
        country: 'Oceania',
        countryCode: 'OC',
        continent: 'Oceania',
        confidence: 'low' as const,
        method: 'fallback' as const
      };
    }
    
    // Antarctica
    if (latitude <= -60.0) {
      return {
        country: 'Antarctica',
        countryCode: 'AQ',
        continent: 'Antarctica',
        confidence: 'low' as const,
        method: 'fallback' as const
      };
    }
    
    // Default fallback
    return {
      country: 'Unknown',
      countryCode: 'UNK',
      continent: 'Unknown',
      confidence: 'low' as const,
      method: 'fallback' as const
    };
  }

  /**
   * Get all supported countries
   */
  static getSupportedCountries(): string[] {
    return Object.keys(COUNTRY_BOUNDARIES);
  }

  /**
   * Get country boundaries
   */
  static getCountryBoundaries(): typeof COUNTRY_BOUNDARIES {
    return COUNTRY_BOUNDARIES;
  }
} 