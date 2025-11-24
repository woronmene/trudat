import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { UnifiedGeocodingService } from '@trudat/shared';

// Helper function to get location from coordinates based on poll's default filter
function getLocationFromCoordinates(lat: number, lng: number, defaultFilter: string): string | null {
  // First, determine the country
  const country = getCountryFromCoordinates(lat, lng);
  if (!country) return null;
  
  // RULE: If poll has global filter (unfiltered), display countries only
  if (!defaultFilter || defaultFilter === 'global') {
    return country;
  }
  
  // Priority 1: Check for capital cities (most specific)
  const capitalCity = getCapitalCityFromCoordinates(lat, lng);
  if (capitalCity) {
    return capitalCity;
  }
  
  // Priority 2: Check for major cities (US and international)
  const majorCity = getUSCityFromCoordinates(lat, lng) || getMajorCityFromCoordinates(lat, lng);
  if (majorCity) {
    return majorCity;
  }
  
  // Priority 3: Handle default filter logic
  if (defaultFilter && defaultFilter !== 'global') {
    // If default filter is a country, show other countries (not states within that country)
    if (isCountryName(defaultFilter)) {
      // Always show the actual country name for votes outside the default filter country
      return country;
    }
    // If default filter is a state, show states within that country + other countries
    else if (isStateName(defaultFilter)) {
      // Check if coordinates are within the same country as the state filter
      const stateCountry = getCountryForState(defaultFilter);
      if (stateCountry === country) {
        return getStateFromCoordinates(lat, lng, defaultFilter);
      } else {
        // For votes outside the state's country, show the actual country name
        return country;
      }
    }
  }
  
  // Priority 4: Show states/provinces for major countries
  if (country === 'United States') {
    const state = getUSStateFromCoordinates(lat, lng);
    return state || country;
  } else if (country === 'Canada') {
    const province = getCanadianProvinceFromCoordinates(lat, lng);
    return province || country;
  } else if (country === 'Australia') {
    const state = getAustralianStateFromCoordinates(lat, lng);
    return state || country;
  } else if (country === 'India') {
    const state = getIndianStateFromCoordinates(lat, lng);
    return state || country;
  } else if (country === 'Brazil') {
    const state = getBrazilianStateFromCoordinates(lat, lng);
    return state || country;
  }
  
  // Default behavior: show countries
  return country;
}

// Helper function to get country from coordinates
function getCountryFromCoordinates(lat: number, lng: number): string | null {
  // North America - Expanded ranges to cover all coordinates
  if (lat >= 24.0 && lat <= 71.0 && lng >= -180.0 && lng <= -66.0) {
    return 'United States';
  } else if (lat >= 41.0 && lat <= 84.0 && lng >= -141.0 && lng <= -52.0) {
    return 'Canada';
  } else if (lat >= 14.0 && lat <= 33.0 && lng >= -118.0 && lng <= -86.0) {
    return 'Mexico';
  } else if (lat >= 15.0 && lat <= 25.0 && lng >= -90.0 && lng <= -60.0) {
    return 'Cuba';
  } else if (lat >= 17.0 && lat <= 19.0 && lng >= -78.0 && lng <= -76.0) {
    return 'Jamaica';
  } else if (lat >= 10.0 && lat <= 20.0 && lng >= -75.0 && lng <= -60.0) {
    return 'Dominican Republic';
  } else if (lat >= 18.0 && lat <= 20.0 && lng >= -75.0 && lng <= -71.0) {
    return 'Haiti';
  } else if (lat >= 8.0 && lat <= 12.0 && lng >= -62.0 && lng <= -56.0) {
    return 'Venezuela';
  } else if (lat >= 1.0 && lat <= 12.0 && lng >= -79.0 && lng <= -66.0) {
    return 'Colombia';
  } else if (lat >= -5.0 && lat <= 2.0 && lng >= -81.0 && lng <= -75.0) {
    return 'Ecuador';
  } else if (lat >= -18.0 && lat <= -10.0 && lng >= -81.0 && lng <= -68.0) {
    return 'Peru';
  } else if (lat >= -23.0 && lat <= -9.0 && lng >= -81.0 && lng <= -57.0) {
    return 'Bolivia';
  } else if (lat >= -35.0 && lat <= -22.0 && lng >= -74.0 && lng <= -53.0) {
    return 'Argentina';
  } else if (lat >= -35.0 && lat <= -5.0 && lng >= -74.0 && lng <= -34.0) {
    return 'Brazil';
  } else if (lat >= -56.0 && lat <= -17.0 && lng >= -76.0 && lng <= -66.0) {
    return 'Chile';
  } else if (lat >= -35.0 && lat <= -30.0 && lng >= -58.0 && lng <= -53.0) {
    return 'Uruguay';
  } else if (lat >= -23.0 && lat <= -19.0 && lng >= -62.0 && lng <= -54.0) {
    return 'Paraguay';
  
  // Europe - Individual countries (expanded ranges to eliminate gaps)
  } else if (lat >= 50.0 && lat <= 60.0 && lng >= -10.0 && lng <= 2.0) {
    return 'United Kingdom';
  } else if (lat >= 42.0 && lat <= 51.0 && lng >= -5.0 && lng <= 8.0) {
    return 'France';
  } else if (lat >= 47.0 && lat <= 55.0 && lng >= 5.0 && lng <= 15.0) {
    return 'Germany';
  } else if (lat >= 35.0 && lat <= 47.0 && lng >= 6.0 && lng <= 19.0) {
    return 'Italy';
  } else if (lat >= 36.0 && lat <= 44.0 && lng >= -9.0 && lng <= 3.0) {
    return 'Spain';
  } else if (lat >= 51.0 && lat <= 54.0 && lng >= 14.0 && lng <= 24.0) {
    return 'Poland';
  } else if (lat >= 55.0 && lat <= 70.0 && lng >= 10.0 && lng <= 31.0) {
    return 'Sweden';
  } else if (lat >= 58.0 && lat <= 71.0 && lng >= 4.0 && lng <= 31.0) {
    return 'Norway';
  } else if (lat >= 54.0 && lat <= 58.0 && lng >= 8.0 && lng <= 15.0) {
    return 'Denmark';
  } else if (lat >= 60.0 && lat <= 70.0 && lng >= 20.0 && lng <= 31.0) {
    return 'Finland';
  } else if (lat >= 46.0 && lat <= 49.0 && lng >= 2.0 && lng <= 6.0) {
    return 'Belgium';
  } else if (lat >= 47.0 && lat <= 54.0 && lng >= 5.0 && lng <= 7.0) {
    return 'Netherlands';
  } else if (lat >= 45.0 && lat <= 48.0 && lng >= 5.0 && lng <= 11.0) {
    return 'Switzerland';
  } else if (lat >= 46.0 && lat <= 49.0 && lng >= 8.0 && lng <= 17.0) {
    return 'Austria';
  } else if (lat >= 40.0 && lat <= 45.0 && lng >= 19.0 && lng <= 23.0) {
    return 'Albania';
  } else if (lat >= 42.0 && lat <= 45.0 && lng >= 13.0 && lng <= 20.0) {
    return 'Croatia';
  } else if (lat >= 45.0 && lat <= 47.0 && lng >= 13.0 && lng <= 17.0) {
    return 'Slovenia';
  } else if (lat >= 46.0 && lat <= 49.0 && lng >= 16.0 && lng <= 23.0) {
    return 'Hungary';
  } else if (lat >= 48.0 && lat <= 50.0 && lng >= 12.0 && lng <= 19.0) {
    return 'Czech Republic';
  } else if (lat >= 47.0 && lat <= 50.0 && lng >= 16.0 && lng <= 23.0) {
    return 'Slovakia';
  } else if (lat >= 45.0 && lat <= 48.0 && lng >= 13.0 && lng <= 20.0) {
    return 'Bosnia and Herzegovina';
  } else if (lat >= 41.0 && lat <= 44.0 && lng >= 20.0 && lng <= 23.0) {
    return 'North Macedonia';
  } else if (lat >= 42.0 && lat <= 44.0 && lng >= 20.0 && lng <= 23.0) {
    return 'Kosovo';
  } else if (lat >= 42.0 && lat <= 45.0 && lng >= 18.0 && lng <= 23.0) {
    return 'Serbia';
  } else if (lat >= 44.0 && lat <= 46.0 && lng >= 18.0 && lng <= 23.0) {
    return 'Montenegro';
  } else if (lat >= 40.0 && lat <= 42.0 && lng >= 20.0 && lng <= 23.0) {
    return 'Greece';
  } else if (lat >= 35.0 && lat <= 42.0 && lng >= 25.0 && lng <= 45.0) {
    return 'Turkey';
  } else if (lat >= 44.0 && lat <= 48.0 && lng >= 22.0 && lng <= 30.0) {
    return 'Romania';
  } else if (lat >= 41.0 && lat <= 44.0 && lng >= 22.0 && lng <= 29.0) {
    return 'Bulgaria';
  } else if (lat >= 45.0 && lat <= 47.0 && lng >= 13.0 && lng <= 17.0) {
    return 'Slovenia';
  } else if (lat >= 46.0 && lat <= 49.0 && lng >= 13.0 && lng <= 17.0) {
    return 'Slovakia';
  } else if (lat >= 48.0 && lat <= 50.0 && lng >= 12.0 && lng <= 19.0) {
    return 'Czech Republic';
  } else if (lat >= 47.0 && lat <= 50.0 && lng >= 16.0 && lng <= 23.0) {
    return 'Slovakia';
  } else if (lat >= 45.0 && lat <= 48.0 && lng >= 13.0 && lng <= 20.0) {
    return 'Bosnia and Herzegovina';
  } else if (lat >= 41.0 && lat <= 44.0 && lng >= 20.0 && lng <= 23.0) {
    return 'North Macedonia';
  } else if (lat >= 42.0 && lat <= 44.0 && lng >= 20.0 && lng <= 23.0) {
    return 'Kosovo';
  } else if (lat >= 42.0 && lat <= 45.0 && lng >= 18.0 && lng <= 23.0) {
    return 'Serbia';
  } else if (lat >= 44.0 && lat <= 46.0 && lng >= 18.0 && lng <= 23.0) {
    return 'Montenegro';
  } else if (lat >= 40.0 && lat <= 42.0 && lng >= 20.0 && lng <= 23.0) {
    return 'Greece';
  } else if (lat >= 35.0 && lat <= 42.0 && lng >= 25.0 && lng <= 45.0) {
    return 'Turkey';
  } else if (lat >= 44.0 && lat <= 48.0 && lng >= 22.0 && lng <= 30.0) {
    return 'Romania';
  } else if (lat >= 41.0 && lat <= 44.0 && lng >= 22.0 && lng <= 29.0) {
    return 'Bulgaria';
  
  // Asia - Individual countries
  } else if (lat >= 20.0 && lat <= 46.0 && lng >= 73.0 && lng <= 135.0) {
    return 'China';
  } else if (lat >= 30.0 && lat <= 46.0 && lng >= 129.0 && lng <= 146.0) {
    return 'Japan';
  } else if (lat >= 33.0 && lat <= 39.0 && lng >= 124.0 && lng <= 132.0) {
    return 'South Korea';
  } else if (lat >= 6.0 && lat <= 22.0 && lng >= 92.0 && lng <= 108.0) {
    return 'Vietnam';
  } else if (lat >= 5.0 && lat <= 21.0 && lng >= 92.0 && lng <= 108.0) {
    return 'Thailand';
  } else if (lat >= 1.0 && lat <= 7.0 && lng >= 100.0 && lng <= 120.0) {
    return 'Malaysia';
  } else if (lat >= 1.0 && lat <= 6.0 && lng >= 103.0 && lng <= 104.0) {
    return 'Singapore';
  } else if (lat >= -11.0 && lat <= 6.0 && lng >= 95.0 && lng <= 141.0) {
    return 'Indonesia';
  } else if (lat >= 4.0 && lat <= 21.0 && lng >= 116.0 && lng <= 127.0) {
    return 'Philippines';
  } else if (lat >= 8.0 && lat <= 37.0 && lng >= 68.0 && lng <= 97.0) {
    return 'India';
  } else if (lat >= 26.0 && lat <= 37.0 && lng >= 60.0 && lng <= 75.0) {
    return 'Pakistan';
  } else if (lat >= 5.0 && lat <= 10.0 && lng >= 79.0 && lng <= 82.0) {
    return 'Sri Lanka';
  } else if (lat >= 27.0 && lat <= 31.0 && lng >= 80.0 && lng <= 88.0) {
    return 'Nepal';
  } else if (lat >= 26.0 && lat <= 29.0 && lng >= 88.0 && lng <= 93.0) {
    return 'Bhutan';
  } else if (lat >= 23.0 && lat <= 29.0 && lng >= 88.0 && lng <= 93.0) {
    return 'Bangladesh';
  } else if (lat >= 35.0 && lat <= 43.0 && lng >= 25.0 && lng <= 45.0) {
    return 'Turkey';
  } else if (lat >= 29.0 && lat <= 37.0 && lng >= 35.0 && lng <= 42.0) {
    return 'Syria';
  } else if (lat >= 33.0 && lat <= 37.0 && lng >= 35.0 && lng <= 42.0) {
    return 'Lebanon';
  } else if (lat >= 31.0 && lat <= 33.0 && lng >= 34.0 && lng <= 36.0) {
    return 'Israel';
  } else if (lat >= 31.0 && lat <= 33.0 && lng >= 34.0 && lng <= 36.0) {
    return 'Palestine';
  } else if (lat >= 29.0 && lat <= 33.0 && lng >= 35.0 && lng <= 39.0) {
    return 'Jordan';
  } else if (lat >= 25.0 && lat <= 30.0 && lng >= 50.0 && lng <= 57.0) {
    return 'Saudi Arabia';
  } else if (lat >= 24.0 && lat <= 26.0 && lng >= 50.0 && lng <= 52.0) {
    return 'Qatar';
  } else if (lat >= 25.0 && lat <= 26.0 && lng >= 50.0 && lng <= 52.0) {
    return 'Bahrain';
  } else if (lat >= 25.0 && lat <= 26.0 && lng >= 55.0 && lng <= 56.0) {
    return 'United Arab Emirates';
  } else if (lat >= 22.0 && lat <= 26.0 && lng >= 50.0 && lng <= 58.0) {
    return 'Kuwait';
  } else if (lat >= 15.0 && lat <= 20.0 && lng >= 42.0 && lng <= 54.0) {
    return 'Oman';
  } else if (lat >= 12.0 && lat <= 19.0 && lng >= 42.0 && lng <= 54.0) {
    return 'Yemen';
  } else if (lat >= 15.0 && lat <= 32.0 && lng >= 32.0 && lng <= 39.0) {
    return 'Sudan';
  } else if (lat >= 8.0 && lat <= 22.0 && lng >= 22.0 && lng <= 40.0) {
    return 'Ethiopia';
  } else if (lat >= 1.0 && lat <= 12.0 && lng >= 29.0 && lng <= 35.0) {
    return 'Uganda';
  } else if (lat >= -5.0 && lat <= 5.0 && lng >= 29.0 && lng <= 41.0) {
    return 'Kenya';
  } else if (lat >= -12.0 && lat <= -1.0 && lng >= 29.0 && lng <= 41.0) {
    return 'Tanzania';
  } else if (lat >= -18.0 && lat <= -8.0 && lng >= 25.0 && lng <= 33.0) {
    return 'Zambia';
  } else if (lat >= -22.0 && lat <= -16.0 && lng >= 25.0 && lng <= 33.0) {
    return 'Zimbabwe';
  } else if (lat >= -27.0 && lat <= -16.0 && lng >= 19.0 && lng <= 30.0) {
    return 'Botswana';
  } else if (lat >= -29.0 && lat <= -16.0 && lng >= 11.0 && lng <= 26.0) {
    return 'Namibia';
  } else if (lat >= -26.0 && lat <= -10.0 && lng >= 30.0 && lng <= 41.0) {
    return 'Mozambique';
  } else if (lat >= -25.0 && lat <= -11.0 && lng >= 43.0 && lng <= 50.0) {
    return 'Madagascar';
  } else if (lat >= -20.0 && lat <= -10.0 && lng >= 57.0 && lng <= 63.0) {
    return 'Mauritius';
  } else if (lat >= -5.0 && lat <= -4.0 && lng >= 55.0 && lng <= 56.0) {
    return 'Seychelles';
  } else if (lat >= -12.0 && lat <= -11.0 && lng >= 43.0 && lng <= 44.0) {
    return 'Comoros';
  } else if (lat >= 11.0 && lat <= 12.0 && lng >= 42.0 && lng <= 44.0) {
    return 'Djibouti';
  } else if (lat >= 15.0 && lat <= 18.0 && lng >= 36.0 && lng <= 42.0) {
    return 'Eritrea';
  } else if (lat >= 1.0 && lat <= 12.0 && lng >= 41.0 && lng <= 52.0) {
    return 'Somalia';
  } else if (lat >= -3.0 && lat <= 5.0 && lng >= 29.0 && lng <= 35.0) {
    return 'Rwanda';
  } else if (lat >= -4.0 && lat <= -2.0 && lng >= 28.0 && lng <= 31.0) {
    return 'Burundi';
  } else if (lat >= -17.0 && lat <= -9.0 && lng >= 32.0 && lng <= 36.0) {
    return 'Malawi';
  } else if (lat >= -30.0 && lat <= -28.0 && lng >= 27.0 && lng <= 30.0) {
    return 'Lesotho';
  } else if (lat >= -30.0 && lat <= -28.0 && lng >= 27.0 && lng <= 30.0) {
    return 'Eswatini';
  } else if (lat >= 6.0 && lat <= 19.0 && lng >= 92.0 && lng <= 102.0) {
    return 'Myanmar';
  } else if (lat >= 8.0 && lat <= 22.0 && lng >= 102.0 && lng <= 110.0) {
    return 'Laos';
  } else if (lat >= 10.0 && lat <= 15.0 && lng >= 102.0 && lng <= 108.0) {
    return 'Cambodia';
  } else if (lat >= 7.0 && lat <= 19.0 && lng >= 116.0 && lng <= 127.0) {
    return 'Philippines';
  } else if (lat >= -11.0 && lat <= 6.0 && lng >= 95.0 && lng <= 141.0) {
    return 'Indonesia';
  } else if (lat >= 8.0 && lat <= 37.0 && lng >= 68.0 && lng <= 97.0) {
    return 'India';
  } else if (lat >= 6.0 && lat <= 10.0 && lng >= 79.0 && lng <= 82.0) {
    return 'Sri Lanka';
  } else if (lat >= 26.0 && lat <= 37.0 && lng >= 60.0 && lng <= 75.0) {
    return 'Pakistan';
  } else if (lat >= 24.0 && lat <= 37.0 && lng >= 61.0 && lng <= 75.0) {
    return 'Afghanistan';
  } else if (lat >= 29.0 && lat <= 37.0 && lng >= 71.0 && lng <= 77.0) {
    return 'Kashmir';
  } else if (lat >= 26.0 && lat <= 31.0 && lng >= 80.0 && lng <= 89.0) {
    return 'Nepal';
  } else if (lat >= 26.0 && lat <= 29.0 && lng >= 88.0 && lng <= 93.0) {
    return 'Bhutan';
  } else if (lat >= 5.0 && lat <= 10.0 && lng >= 79.0 && lng <= 82.0) {
    return 'Maldives';
  
  // Africa - Individual countries
  } else if (lat >= 22.0 && lat <= 32.0 && lng >= 25.0 && lng <= 37.0) {
    return 'Egypt';
  } else if (lat >= 32.0 && lat <= 37.0 && lng >= 9.0 && lng <= 12.0) {
    return 'Tunisia';
  } else if (lat >= 19.0 && lat <= 37.0 && lng >= -17.0 && lng <= -1.0) {
    return 'Morocco';
  } else if (lat >= 18.0 && lat <= 37.0 && lng >= -17.0 && lng <= -1.0) {
    return 'Algeria';
  } else if (lat >= 30.0 && lat <= 33.0 && lng >= 9.0 && lng <= 12.0) {
    return 'Libya';
  } else if (lat >= 15.0 && lat <= 32.0 && lng >= 32.0 && lng <= 39.0) {
    return 'Sudan';
  } else if (lat >= 8.0 && lat <= 22.0 && lng >= 22.0 && lng <= 40.0) {
    return 'Ethiopia';
  } else if (lat >= 1.0 && lat <= 12.0 && lng >= 29.0 && lng <= 35.0) {
    return 'Uganda';
  } else if (lat >= -5.0 && lat <= 5.0 && lng >= 29.0 && lng <= 41.0) {
    return 'Kenya';
  } else if (lat >= -12.0 && lat <= -1.0 && lng >= 29.0 && lng <= 41.0) {
    return 'Tanzania';
  } else if (lat >= -18.0 && lat <= -8.0 && lng >= 25.0 && lng <= 33.0) {
    return 'Zambia';
  } else if (lat >= -22.0 && lat <= -16.0 && lng >= 25.0 && lng <= 33.0) {
    return 'Zimbabwe';
  } else if (lat >= -35.0 && lat <= -22.0 && lng >= 16.0 && lng <= 33.0) {
    return 'South Africa';
  } else if (lat >= -30.0 && lat <= -17.0 && lng >= 11.0 && lng <= 25.0) {
    return 'Namibia';
  } else if (lat >= -27.0 && lat <= -17.0 && lng >= 19.0 && lng <= 30.0) {
    return 'Botswana';
  } else if (lat >= -30.0 && lat <= -25.0 && lng >= 27.0 && lng <= 33.0) {
    return 'Lesotho';
  } else if (lat >= -30.0 && lat <= -25.0 && lng >= 30.0 && lng <= 33.0) {
    return 'Eswatini';
  } else if (lat >= -18.0 && lat <= -8.0 && lng >= 18.0 && lng <= 30.0) {
    return 'Angola';
  } else if (lat >= -18.0 && lat <= -8.0 && lng >= 11.0 && lng <= 24.0) {
    return 'Democratic Republic of Congo';
  } else if (lat >= -5.0 && lat <= 5.0 && lng >= 12.0 && lng <= 31.0) {
    return 'Central African Republic';
  } else if (lat >= 7.0 && lat <= 13.0 && lng >= 8.0 && lng <= 17.0) {
    return 'Chad';
  } else if (lat >= 11.0 && lat <= 24.0 && lng >= 0.0 && lng <= 16.0) {
    return 'Niger';
  } else if (lat >= 4.0 && lat <= 14.0 && lng >= 2.0 && lng <= 15.0) {
    return 'Nigeria';
  } else if (lat >= 1.0 && lat <= 13.0 && lng >= 8.0 && lng <= 17.0) {
    return 'Cameroon';
  } else if (lat >= -1.0 && lat <= 2.0 && lng >= 8.0 && lng <= 15.0) {
    return 'Gabon';
  } else if (lat >= -5.0 && lat <= 4.0 && lng >= 11.0 && lng <= 19.0) {
    return 'Republic of Congo';
  } else if (lat >= 1.0 && lat <= 2.0 && lng >= 9.0 && lng <= 12.0) {
    return 'Equatorial Guinea';
  } else if (lat >= 0.0 && lat <= 1.0 && lng >= 6.0 && lng <= 8.0) {
    return 'Sao Tome and Principe';
  } else if (lat >= 10.0 && lat <= 25.0 && lng >= -18.0 && lng <= -5.0) {
    return 'Mali';
  } else if (lat >= 10.0 && lat <= 25.0 && lng >= -18.0 && lng <= -5.0) {
    return 'Burkina Faso';
  } else if (lat >= 10.0 && lat <= 25.0 && lng >= -18.0 && lng <= -5.0) {
    return 'Senegal';
  } else if (lat >= 10.0 && lat <= 25.0 && lng >= -18.0 && lng <= -5.0) {
    return 'Guinea';
  } else if (lat >= 10.0 && lat <= 25.0 && lng >= -18.0 && lng <= -5.0) {
    return 'Sierra Leone';
  } else if (lat >= 10.0 && lat <= 25.0 && lng >= -18.0 && lng <= -5.0) {
    return 'Liberia';
  } else if (lat >= 10.0 && lat <= 25.0 && lng >= -18.0 && lng <= -5.0) {
    return 'Ivory Coast';
  } else if (lat >= 4.0 && lat <= 11.0 && lng >= -3.0 && lng <= 1.0) {
    return 'Ghana';
  } else if (lat >= 10.0 && lat <= 25.0 && lng >= -18.0 && lng <= -5.0) {
    return 'Togo';
  } else if (lat >= 10.0 && lat <= 25.0 && lng >= -18.0 && lng <= -5.0) {
    return 'Benin';
  } else if (lat >= 10.0 && lat <= 25.0 && lng >= -18.0 && lng <= -5.0) {
    return 'Gambia';
  } else if (lat >= 10.0 && lat <= 25.0 && lng >= -18.0 && lng <= -5.0) {
    return 'Guinea-Bissau';
  } else if (lat >= 10.0 && lat <= 25.0 && lng >= -18.0 && lng <= -5.0) {
    return 'Cape Verde';
  } else if (lat >= 10.0 && lat <= 25.0 && lng >= -18.0 && lng <= -5.0) {
    return 'Mauritania';
  
  // South America - Individual countries
  } else if (lat >= -35.0 && lat <= -22.0 && lng >= -74.0 && lng <= -53.0) {
    return 'Argentina';
  } else if (lat >= -35.0 && lat <= -5.0 && lng >= -74.0 && lng <= -34.0) {
    return 'Brazil';
  } else if (lat >= -56.0 && lat <= -17.0 && lng >= -76.0 && lng <= -66.0) {
    return 'Chile';
  } else if (lat >= -18.0 && lat <= -10.0 && lng >= -81.0 && lng <= -68.0) {
    return 'Peru';
  } else if (lat >= -23.0 && lat <= -9.0 && lng >= -81.0 && lng <= -57.0) {
    return 'Bolivia';
  } else if (lat >= -35.0 && lat <= -30.0 && lng >= -58.0 && lng <= -53.0) {
    return 'Uruguay';
  } else if (lat >= -27.0 && lat <= -19.0 && lng >= -62.0 && lng <= -54.0) {
    return 'Paraguay';
  } else if (lat >= 1.0 && lat <= 15.0 && lng >= -81.0 && lng <= -66.0) {
    return 'Colombia';
  } else if (lat >= 0.0 && lat <= 15.0 && lng >= -81.0 && lng <= -66.0) {
    return 'Venezuela';
  } else if (lat >= 1.0 && lat <= 15.0 && lng >= -81.0 && lng <= -66.0) {
    return 'Guyana';
  } else if (lat >= 1.0 && lat <= 15.0 && lng >= -81.0 && lng <= -66.0) {
    return 'Suriname';
  } else if (lat >= 1.0 && lat <= 15.0 && lng >= -81.0 && lng <= -66.0) {
    return 'French Guiana';
  } else if (lat >= 1.0 && lat <= 15.0 && lng >= -81.0 && lng <= -66.0) {
    return 'Ecuador';
  
  // Oceania
  } else if (lat >= -44.0 && lat <= -10.0 && lng >= 113.0 && lng <= 154.0) {
    return 'Australia';
  } else if (lat >= -47.0 && lat <= -34.0 && lng >= 166.0 && lng <= 179.0) {
    return 'New Zealand';
  } else if (lat >= -18.0 && lat <= -16.0 && lng >= 177.0 && lng <= -178.0) {
    return 'Fiji';
  } else if (lat >= -14.0 && lat <= -13.0 && lng >= -172.0 && lng <= -171.0) {
    return 'Samoa';
  } else if (lat >= -22.0 && lat <= -21.0 && lng >= -175.0 && lng <= -174.0) {
    return 'Tonga';
  } else if (lat >= -9.0 && lat <= -8.0 && lng >= 157.0 && lng <= 158.0) {
    return 'Solomon Islands';
  } else if (lat >= -6.0 && lat <= -5.0 && lng >= 141.0 && lng <= 142.0) {
    return 'Papua New Guinea';
  
  // Middle East
  } else if (lat >= 25.0 && lat <= 37.0 && lng >= 44.0 && lng <= 49.0) {
    return 'Iraq';
  } else if (lat >= 25.0 && lat <= 40.0 && lng >= 44.0 && lng <= 64.0) {
    return 'Iran';
  } else if (lat >= 29.0 && lat <= 37.0 && lng >= 26.0 && lng <= 45.0) {
    return 'Turkey';
  } else if (lat >= 32.0 && lat <= 37.0 && lng >= 35.0 && lng <= 42.0) {
    return 'Syria';
  } else if (lat >= 29.0 && lat <= 34.0 && lng >= 34.0 && lng <= 36.0) {
    return 'Israel';
  } else if (lat >= 31.0 && lat <= 33.0 && lng >= 34.0 && lng <= 36.0) {
    return 'Palestine';
  } else if (lat >= 29.0 && lat <= 34.0 && lng >= 34.0 && lng <= 36.0) {
    return 'Jordan';
  } else if (lat >= 33.0 && lat <= 37.0 && lng >= 35.0 && lng <= 42.0) {
    return 'Lebanon';
  } else if (lat >= 25.0 && lat <= 37.0 && lng >= 50.0 && lng <= 57.0) {
    return 'Saudi Arabia';
  } else if (lat >= 25.0 && lat <= 37.0 && lng >= 50.0 && lng <= 57.0) {
    return 'Kuwait';
  } else if (lat >= 25.0 && lat <= 37.0 && lng >= 50.0 && lng <= 57.0) {
    return 'Qatar';
  } else if (lat >= 25.0 && lat <= 37.0 && lng >= 50.0 && lng <= 57.0) {
    return 'United Arab Emirates';
  } else if (lat >= 25.0 && lat <= 37.0 && lng >= 50.0 && lng <= 57.0) {
    return 'Bahrain';
  } else if (lat >= 25.0 && lat <= 37.0 && lng >= 50.0 && lng <= 57.0) {
    return 'Oman';
  } else if (lat >= 25.0 && lat <= 37.0 && lng >= 50.0 && lng <= 57.0) {
    return 'Yemen';
  }
  
  // Since ALL locations are mapped, we should never reach here
  // This should never happen if all coordinate ranges are properly defined
  console.warn(`🚨 ADMIN ALERT: Unmapped coordinates detected: lat=${lat}, lng=${lng}`);
  
  // Return null for unmapped coordinates - no fallback
  return null;
}

// Helper function to check if coordinates are within a specific country
function isWithinCountry(lat: number, lng: number, country: string): boolean {
  const countryCoords = getCountryFromCoordinates(lat, lng);
  return countryCoords === country;
}

// Helper function to get state from coordinates for specific countries
function getStateFromCoordinates(lat: number, lng: number, country: string): string | null {
  if (country === 'United States') {
    return getUSStateFromCoordinates(lat, lng);
  } else if (country === 'Canada') {
    return getCanadianProvinceFromCoordinates(lat, lng);
  } else if (country === 'Australia') {
    return getAustralianStateFromCoordinates(lat, lng);
  } else if (country === 'India') {
    return getIndianStateFromCoordinates(lat, lng);
  } else if (country === 'Brazil') {
    return getBrazilianStateFromCoordinates(lat, lng);
  }
  // For other countries, return the country name
  return country;
}

// US States mapping with more precise boundaries
function getUSStateFromCoordinates(lat: number, lng: number): string | null {
  // Northeast
  if (lat >= 40.0 && lat <= 45.0 && lng >= -80.0 && lng <= -71.0) return 'New York';
  if (lat >= 40.0 && lat <= 42.0 && lng >= -80.0 && lng <= -73.0) return 'Pennsylvania';
  if (lat >= 38.0 && lat <= 40.0 && lng >= -79.0 && lng <= -74.0) return 'New Jersey';
  if (lat >= 38.0 && lat <= 40.0 && lng >= -80.0 && lng <= -74.0) return 'Maryland';
  if (lat >= 38.0 && lat <= 40.0 && lng >= -75.0 && lng <= -73.0) return 'Delaware';
  if (lat >= 36.0 && lat <= 39.0 && lng >= -85.0 && lng <= -75.0) return 'Virginia';
  if (lat >= 37.0 && lat <= 40.0 && lng >= -82.0 && lng <= -77.0) return 'West Virginia';
  if (lat >= 42.0 && lat <= 45.0 && lng >= -73.0 && lng <= -71.0) return 'Massachusetts';
  if (lat >= 41.0 && lat <= 42.0 && lng >= -73.0 && lng <= -71.0) return 'Connecticut';
  if (lat >= 41.0 && lat <= 42.0 && lng >= -72.0 && lng <= -71.0) return 'Rhode Island';
  if (lat >= 43.0 && lat <= 45.0 && lng >= -72.0 && lng <= -71.0) return 'Vermont';
  if (lat >= 43.0 && lat <= 45.0 && lng >= -72.0 && lng <= -70.0) return 'New Hampshire';
  if (lat >= 43.0 && lat <= 47.0 && lng >= -71.0 && lng <= -66.0) return 'Maine';
  
  // Southeast
  if (lat >= 24.0 && lat <= 31.0 && lng >= -87.0 && lng <= -80.0) return 'Florida';
  if (lat >= 30.0 && lat <= 35.0 && lng >= -88.0 && lng <= -80.0) return 'Georgia';
  if (lat >= 32.0 && lat <= 35.0 && lng >= -88.0 && lng <= -84.0) return 'Alabama';
  if (lat >= 30.0 && lat <= 35.0 && lng >= -91.0 && lng <= -88.0) return 'Mississippi';
  if (lat >= 29.0 && lat <= 33.0 && lng >= -94.0 && lng <= -88.0) return 'Louisiana';
  if (lat >= 34.0 && lat <= 36.0 && lng >= -84.0 && lng <= -75.0) return 'North Carolina';
  if (lat >= 32.0 && lat <= 35.0 && lng >= -83.0 && lng <= -78.0) return 'South Carolina';
  if (lat >= 36.0 && lat <= 37.0 && lng >= -89.0 && lng <= -81.0) return 'Kentucky';
  if (lat >= 35.0 && lat <= 36.0 && lng >= -90.0 && lng <= -81.0) return 'Tennessee';
  
  // Midwest
  if (lat >= 37.0 && lat <= 42.0 && lng >= -91.0 && lng <= -87.0) return 'Illinois';
  if (lat >= 40.0 && lat <= 42.0 && lng >= -88.0 && lng <= -80.0) return 'Indiana';
  if (lat >= 41.0 && lat <= 42.0 && lng >= -84.0 && lng <= -80.0) return 'Ohio';
  if (lat >= 41.0 && lat <= 48.0 && lng >= -97.0 && lng <= -89.0) return 'Wisconsin';
  if (lat >= 43.0 && lat <= 49.0 && lng >= -97.0 && lng <= -89.0) return 'Minnesota';
  if (lat >= 40.0 && lat <= 43.0 && lng >= -96.0 && lng <= -90.0) return 'Iowa';
  if (lat >= 36.0 && lat <= 40.0 && lng >= -95.0 && lng <= -89.0) return 'Michigan';
  if (lat >= 36.0 && lat <= 40.0 && lng >= -95.0 && lng <= -89.0) return 'Missouri';
  if (lat >= 33.0 && lat <= 37.0 && lng >= -94.0 && lng <= -89.0) return 'Arkansas';
  if (lat >= 33.0 && lat <= 37.0 && lng >= -103.0 && lng <= -94.0) return 'Oklahoma';
  if (lat >= 37.0 && lat <= 40.0 && lng >= -102.0 && lng <= -94.0) return 'Kansas';
  if (lat >= 40.0 && lat <= 43.0 && lng >= -104.0 && lng <= -95.0) return 'Nebraska';
  if (lat >= 43.0 && lat <= 49.0 && lng >= -104.0 && lng <= -96.0) return 'North Dakota';
  if (lat >= 43.0 && lat <= 49.0 && lng >= -104.0 && lng <= -96.0) return 'South Dakota';
  
  // West
  if (lat >= 25.0 && lat <= 36.0 && lng >= -106.0 && lng <= -93.0) return 'Texas';
  if (lat >= 40.0 && lat <= 45.0 && lng >= -116.0 && lng <= -104.0) return 'Colorado';
  if (lat >= 41.0 && lat <= 45.0 && lng >= -117.0 && lng <= -111.0) return 'Utah';
  if (lat >= 31.0 && lat <= 37.0 && lng >= -114.0 && lng <= -109.0) return 'Arizona';
  if (lat >= 32.0 && lat <= 37.0 && lng >= -120.0 && lng <= -114.0) return 'Nevada';
  if (lat >= 32.0 && lat <= 42.0 && lng >= -124.0 && lng <= -114.0) return 'California';
  if (lat >= 42.0 && lat <= 46.0 && lng >= -124.0 && lng <= -116.0) return 'Oregon';
  if (lat >= 45.0 && lat <= 49.0 && lng >= -124.0 && lng <= -116.0) return 'Washington';
  if (lat >= 42.0 && lat <= 49.0 && lng >= -116.0 && lng <= -104.0) return 'Montana';
  if (lat >= 42.0 && lat <= 49.0 && lng >= -117.0 && lng <= -111.0) return 'Idaho';
  if (lat >= 41.0 && lat <= 45.0 && lng >= -111.0 && lng <= -104.0) return 'Wyoming';
  if (lat >= 40.0 && lat <= 43.0 && lng >= -114.0 && lng <= -109.0) return 'New Mexico';
  
  // Alaska and Hawaii
  if (lat >= 51.0 && lat <= 71.0 && lng >= -180.0 && lng <= -130.0) return 'Alaska';
  if (lat >= 18.0 && lat <= 22.0 && lng >= -162.0 && lng <= -154.0) return 'Hawaii';
  
  return 'Other US State';
}

// Major US Cities mapping
function getUSCityFromCoordinates(lat: number, lng: number): string | null {
  // New York City area
  if (lat >= 40.4 && lat <= 40.9 && lng >= -74.3 && lng <= -73.7) return 'New York City';
  
  // Los Angeles area
  if (lat >= 33.7 && lat <= 34.3 && lng >= -118.7 && lng <= -118.0) return 'Los Angeles';
  
  // Chicago area
  if (lat >= 41.6 && lat <= 42.1 && lng >= -87.9 && lng <= -87.5) return 'Chicago';
  
  // Houston area
  if (lat >= 29.5 && lat <= 30.0 && lng >= -95.8 && lng <= -95.0) return 'Houston';
  
  // Phoenix area
  if (lat >= 33.2 && lat <= 33.7 && lng >= -112.3 && lng <= -111.8) return 'Phoenix';
  
  // Philadelphia area
  if (lat >= 39.8 && lat <= 40.2 && lng >= -75.3 && lng <= -74.9) return 'Philadelphia';
  
  // San Antonio area
  if (lat >= 29.3 && lat <= 29.6 && lng >= -98.7 && lng <= -98.3) return 'San Antonio';
  
  // San Diego area
  if (lat >= 32.6 && lat <= 33.0 && lng >= -117.3 && lng <= -116.9) return 'San Diego';
  
  // Dallas area
  if (lat >= 32.6 && lat <= 33.0 && lng >= -97.0 && lng <= -96.5) return 'Dallas';
  
  // San Jose area
  if (lat >= 37.2 && lat <= 37.4 && lng >= -122.0 && lng <= -121.7) return 'San Jose';
  
  // Austin area
  if (lat >= 30.1 && lat <= 30.4 && lng >= -97.9 && lng <= -97.6) return 'Austin';
  
  // Jacksonville area
  if (lat >= 30.2 && lat <= 30.5 && lng >= -81.8 && lng <= -81.4) return 'Jacksonville';
  
  // Fort Worth area
  if (lat >= 32.6 && lat <= 32.9 && lng >= -97.5 && lng <= -97.1) return 'Fort Worth';
  
  // Columbus area
  if (lat >= 39.9 && lat <= 40.1 && lng >= -83.2 && lng <= -82.8) return 'Columbus';
  
  // Charlotte area
  if (lat >= 35.1 && lat <= 35.4 && lng >= -80.9 && lng <= -80.6) return 'Charlotte';
  
  // San Francisco area
  if (lat >= 37.7 && lat <= 37.8 && lng >= -122.5 && lng <= -122.3) return 'San Francisco';
  
  // Indianapolis area
  if (lat >= 39.7 && lat <= 39.9 && lng >= -86.3 && lng <= -86.0) return 'Indianapolis';
  
  // Seattle area
  if (lat >= 47.5 && lat <= 47.7 && lng >= -122.4 && lng <= -122.2) return 'Seattle';
  
  // Denver area
  if (lat >= 39.6 && lat <= 39.9 && lng >= -105.1 && lng <= -104.8) return 'Denver';
  
  // Washington DC area
  if (lat >= 38.8 && lat <= 39.0 && lng >= -77.2 && lng <= -76.9) return 'Washington DC';
  
  // Boston area
  if (lat >= 42.3 && lat <= 42.4 && lng >= -71.2 && lng <= -71.0) return 'Boston';
  
  // El Paso area
  if (lat >= 31.7 && lat <= 31.9 && lng >= -106.6 && lng <= -106.3) return 'El Paso';
  
  // Nashville area
  if (lat >= 36.1 && lat <= 36.2 && lng >= -86.9 && lng <= -86.7) return 'Nashville';
  
  // Detroit area
  if (lat >= 42.2 && lat <= 42.4 && lng >= -83.3 && lng <= -83.0) return 'Detroit';
  
  // Oklahoma City area
  if (lat >= 35.4 && lat <= 35.6 && lng >= -97.6 && lng <= -97.4) return 'Oklahoma City';
  
  // Portland area
  if (lat >= 45.4 && lat <= 45.6 && lng >= -122.8 && lng <= -122.5) return 'Portland';
  
  // Las Vegas area
  if (lat >= 36.1 && lat <= 36.3 && lng >= -115.3 && lng <= -115.0) return 'Las Vegas';
  
  // Memphis area
  if (lat >= 35.0 && lat <= 35.2 && lng >= -90.2 && lng <= -89.8) return 'Memphis';
  
  // Louisville area
  if (lat >= 38.1 && lat <= 38.3 && lng >= -85.9 && lng <= -85.6) return 'Louisville';
  
  // Baltimore area
  if (lat >= 39.2 && lat <= 39.4 && lng >= -76.8 && lng <= -76.5) return 'Baltimore';
  
  // Milwaukee area
  if (lat >= 43.0 && lat <= 43.1 && lng >= -88.1 && lng <= -87.9) return 'Milwaukee';
  
  // Albuquerque area
  if (lat >= 35.0 && lat <= 35.2 && lng >= -106.8 && lng <= -106.5) return 'Albuquerque';
  
  // Tucson area
  if (lat >= 32.1 && lat <= 32.3 && lng >= -111.1 && lng <= -110.8) return 'Tucson';
  
  // Fresno area
  if (lat >= 36.7 && lat <= 36.8 && lng >= -119.9 && lng <= -119.7) return 'Fresno';
  
  // Sacramento area
  if (lat >= 38.5 && lat <= 38.6 && lng >= -121.6 && lng <= -121.4) return 'Sacramento';
  
  // Mesa area
  if (lat >= 33.3 && lat <= 33.5 && lng >= -111.9 && lng <= -111.6) return 'Mesa';
  
  // Kansas City area
  if (lat >= 39.0 && lat <= 39.2 && lng >= -94.7 && lng <= -94.4) return 'Kansas City';
  
  // Atlanta area
  if (lat >= 33.7 && lat <= 33.8 && lng >= -84.5 && lng <= -84.3) return 'Atlanta';
  
  // Long Beach area
  if (lat >= 33.7 && lat <= 33.9 && lng >= -118.3 && lng <= -118.0) return 'Long Beach';
  
  // Colorado Springs area
  if (lat >= 38.8 && lat <= 39.0 && lng >= -104.9 && lng <= -104.7) return 'Colorado Springs';
  
  // Raleigh area
  if (lat >= 35.7 && lat <= 35.9 && lng >= -78.8 && lng <= -78.5) return 'Raleigh';
  
  // Miami area
  if (lat >= 25.7 && lat <= 25.9 && lng >= -80.4 && lng <= -80.1) return 'Miami';
  
  // Virginia Beach area
  if (lat >= 36.8 && lat <= 37.0 && lng >= -76.2 && lng <= -75.9) return 'Virginia Beach';
  
  // Omaha area
  if (lat >= 41.2 && lat <= 41.3 && lng >= -96.1 && lng <= -95.9) return 'Omaha';
  
  // Oakland area
  if (lat >= 37.7 && lat <= 37.9 && lng >= -122.3 && lng <= -122.1) return 'Oakland';
  
  // Minneapolis area
  if (lat >= 44.9 && lat <= 45.0 && lng >= -93.4 && lng <= -93.2) return 'Minneapolis';
  
  // Tulsa area
  if (lat >= 36.1 && lat <= 36.2 && lng >= -95.9 && lng <= -95.7) return 'Tulsa';
  
  // Arlington area (Texas)
  if (lat >= 32.6 && lat <= 32.8 && lng >= -97.2 && lng <= -97.0) return 'Arlington';
  
  // Tampa area
  if (lat >= 27.9 && lat <= 28.0 && lng >= -82.5 && lng <= -82.3) return 'Tampa';
  
  // New Orleans area
  if (lat >= 29.9 && lat <= 30.0 && lng >= -90.2 && lng <= -89.9) return 'New Orleans';
  
  return null; // No major city found
}

// Major cities mapping for other countries
function getMajorCityFromCoordinates(lat: number, lng: number): string | null {
  // United Kingdom - Major cities
  if (lat >= 51.4 && lat <= 51.6 && lng >= -0.3 && lng <= 0.1) return 'London';
  if (lat >= 53.4 && lat <= 53.6 && lng >= -2.3 && lng <= -2.1) return 'Manchester';
  if (lat >= 52.4 && lat <= 52.6 && lng >= -1.6 && lng <= -1.4) return 'Birmingham';
  if (lat >= 55.8 && lat <= 56.0 && lng >= -4.3 && lng <= -4.1) return 'Glasgow';
  if (lat >= 53.7 && lat <= 53.9 && lng >= -1.6 && lng <= -1.4) return 'Leeds';
  if (lat >= 53.0 && lat <= 53.2 && lng >= -1.2 && lng <= -1.0) return 'Sheffield';
  if (lat >= 52.6 && lat <= 52.8 && lng >= -1.3 && lng <= -1.1) return 'Nottingham';
  if (lat >= 50.8 && lat <= 51.0 && lng >= -1.4 && lng <= -1.2) return 'Southampton';
  if (lat >= 50.3 && lat <= 50.5 && lng >= -4.0 && lng <= -3.8) return 'Plymouth';
  if (lat >= 54.9 && lat <= 55.1 && lng >= -1.6 && lng <= -1.4) return 'Newcastle';
  
  // France - Major cities
  if (lat >= 48.7 && lat <= 48.9 && lng >= 2.2 && lng <= 2.5) return 'Paris';
  if (lat >= 45.7 && lat <= 45.9 && lng >= 4.7 && lng <= 4.9) return 'Lyon';
  if (lat >= 43.2 && lat <= 43.4 && lng >= 5.3 && lng <= 5.5) return 'Marseille';
  if (lat >= 43.6 && lat <= 43.8 && lng >= 1.4 && lng <= 1.6) return 'Toulouse';
  if (lat >= 44.8 && lat <= 45.0 && lng >= -0.7 && lng <= -0.5) return 'Bordeaux';
  if (lat >= 50.6 && lat <= 50.8 && lng >= 3.0 && lng <= 3.2) return 'Lille';
  if (lat >= 47.2 && lat <= 47.4 && lng >= -1.6 && lng <= -1.4) return 'Nantes';
  if (lat >= 48.1 && lat <= 48.3 && lng >= -1.7 && lng <= -1.5) return 'Rennes';
  if (lat >= 49.4 && lat <= 49.6 && lng >= 1.0 && lng <= 1.2) return 'Rouen';
  if (lat >= 47.4 && lat <= 47.6 && lng >= 0.6 && lng <= 0.8) return 'Tours';
  
  // Germany - Major cities
  if (lat >= 52.4 && lat <= 52.6 && lng >= 13.2 && lng <= 13.6) return 'Berlin';
  if (lat >= 53.5 && lat <= 53.7 && lng >= 9.9 && lng <= 10.1) return 'Hamburg';
  if (lat >= 48.1 && lat <= 48.3 && lng >= 11.4 && lng <= 11.6) return 'Munich';
  if (lat >= 50.9 && lat <= 51.1 && lng >= 6.9 && lng <= 7.1) return 'Cologne';
  if (lat >= 51.2 && lat <= 51.4 && lng >= 6.7 && lng <= 6.9) return 'Düsseldorf';
  if (lat >= 50.1 && lat <= 50.3 && lng >= 8.6 && lng <= 8.8) return 'Frankfurt';
  if (lat >= 49.4 && lat <= 49.6 && lng >= 8.6 && lng <= 8.8) return 'Stuttgart';
  if (lat >= 49.4 && lat <= 49.6 && lng >= 10.9 && lng <= 11.1) return 'Nuremberg';
  if (lat >= 51.3 && lat <= 51.5 && lng >= 12.3 && lng <= 12.5) return 'Leipzig';
  if (lat >= 51.0 && lat <= 51.2 && lng >= 13.7 && lng <= 13.9) return 'Dresden';
  
  // Italy - Major cities
  if (lat >= 41.8 && lat <= 42.0 && lng >= 12.4 && lng <= 12.6) return 'Rome';
  if (lat >= 45.4 && lat <= 45.6 && lng >= 9.1 && lng <= 9.3) return 'Milan';
  if (lat >= 40.8 && lat <= 41.0 && lng >= 14.1 && lng <= 14.3) return 'Naples';
  if (lat >= 44.4 && lat <= 44.6 && lng >= 8.8 && lng <= 9.0) return 'Genoa';
  if (lat >= 45.0 && lat <= 45.2 && lng >= 7.6 && lng <= 7.8) return 'Turin';
  if (lat >= 43.7 && lat <= 43.9 && lng >= 11.2 && lng <= 11.4) return 'Florence';
  if (lat >= 44.4 && lat <= 44.6 && lng >= 11.3 && lng <= 11.5) return 'Bologna';
  if (lat >= 45.4 && lat <= 45.6 && lng >= 12.3 && lng <= 12.5) return 'Venice';
  if (lat >= 38.1 && lat <= 38.3 && lng >= 13.3 && lng <= 13.5) return 'Palermo';
  if (lat >= 40.4 && lat <= 40.6 && lng >= 8.9 && lng <= 9.1) return 'Cagliari';
  
  // Spain - Major cities
  if (lat >= 40.3 && lat <= 40.5 && lng >= -3.8 && lng <= -3.6) return 'Madrid';
  if (lat >= 41.3 && lat <= 41.5 && lng >= 2.1 && lng <= 2.3) return 'Barcelona';
  if (lat >= 37.3 && lat <= 37.5 && lng >= -6.0 && lng <= -5.8) return 'Seville';
  if (lat >= 43.2 && lat <= 43.4 && lng >= -2.9 && lng <= -2.7) return 'Bilbao';
  if (lat >= 39.4 && lat <= 39.6 && lng >= -0.4 && lng <= -0.2) return 'Valencia';
  if (lat >= 36.7 && lat <= 36.9 && lng >= -4.5 && lng <= -4.3) return 'Malaga';
  if (lat >= 38.3 && lat <= 38.5 && lng >= -0.5 && lng <= -0.3) return 'Alicante';
  if (lat >= 42.8 && lat <= 43.0 && lng >= -8.5 && lng <= -8.3) return 'A Coruña';
  if (lat >= 41.6 && lat <= 41.8 && lng >= -4.8 && lng <= -4.6) return 'Valladolid';
  if (lat >= 36.5 && lat <= 36.7 && lng >= -6.3 && lng <= -6.1) return 'Cadiz';
  
  // Netherlands - Major cities
  if (lat >= 52.3 && lat <= 52.4 && lng >= 4.8 && lng <= 5.0) return 'Amsterdam';
  if (lat >= 52.0 && lat <= 52.2 && lng >= 4.3 && lng <= 4.5) return 'The Hague';
  if (lat >= 51.9 && lat <= 52.1 && lng >= 4.4 && lng <= 4.6) return 'Rotterdam';
  if (lat >= 52.0 && lat <= 52.2 && lng >= 5.1 && lng <= 5.3) return 'Utrecht';
  if (lat >= 51.4 && lat <= 51.6 && lng >= 5.4 && lng <= 5.6) return 'Eindhoven';
  if (lat >= 52.2 && lat <= 52.4 && lng >= 6.8 && lng <= 7.0) return 'Enschede';
  if (lat >= 52.0 && lat <= 52.2 && lng >= 4.6 && lng <= 4.8) return 'Delft';
  if (lat >= 51.5 && lat <= 51.7 && lng >= 3.6 && lng <= 3.8) return 'Middelburg';
  if (lat >= 53.2 && lat <= 53.4 && lng >= 6.5 && lng <= 6.7) return 'Groningen';
  if (lat >= 52.0 && lat <= 52.2 && lng >= 5.6 && lng <= 5.8) return 'Arnhem';
  
  // Canada - Major cities
  if (lat >= 43.6 && lat <= 43.8 && lng >= -79.5 && lng <= -79.3) return 'Toronto';
  if (lat >= 45.5 && lat <= 45.7 && lng >= -73.6 && lng <= -73.4) return 'Montreal';
  if (lat >= 49.2 && lat <= 49.4 && lng >= -123.2 && lng <= -123.0) return 'Vancouver';
  if (lat >= 51.0 && lat <= 51.2 && lng >= -114.2 && lng <= -114.0) return 'Calgary';
  if (lat >= 53.5 && lat <= 53.7 && lng >= -113.6 && lng <= -113.4) return 'Edmonton';
  if (lat >= 45.3 && lat <= 45.5 && lng >= -75.8 && lng <= -75.6) return 'Ottawa';
  if (lat >= 49.8 && lat <= 50.0 && lng >= -97.2 && lng <= -97.0) return 'Winnipeg';
  if (lat >= 44.6 && lat <= 44.8 && lng >= -63.6 && lng <= -63.4) return 'Halifax';
  if (lat >= 46.8 && lat <= 47.0 && lng >= -71.3 && lng <= -71.1) return 'Quebec City';
  if (lat >= 43.0 && lat <= 43.2 && lng >= -79.9 && lng <= -79.7) return 'Hamilton';
  
  // Australia - Major cities
  if (lat >= -33.9 && lat <= -33.7 && lng >= 151.1 && lng <= 151.3) return 'Sydney';
  if (lat >= -37.9 && lat <= -37.7 && lng >= 144.9 && lng <= 145.1) return 'Melbourne';
  if (lat >= -27.5 && lat <= -27.3 && lng >= 153.0 && lng <= 153.2) return 'Brisbane';
  if (lat >= -34.9 && lat <= -34.7 && lng >= 138.5 && lng <= 138.7) return 'Adelaide';
  if (lat >= -31.9 && lat <= -31.7 && lng >= 115.8 && lng <= 116.0) return 'Perth';
  if (lat >= -35.4 && lat <= -35.2 && lng >= 149.0 && lng <= 149.2) return 'Canberra';
  if (lat >= -42.9 && lat <= -42.7 && lng >= 147.3 && lng <= 147.5) return 'Hobart';
  if (lat >= -12.5 && lat <= -12.3 && lng >= 130.8 && lng <= 131.0) return 'Darwin';
  if (lat >= -19.3 && lat <= -19.1 && lng >= 146.7 && lng <= 146.9) return 'Townsville';
  if (lat >= -16.9 && lat <= -16.7 && lng >= 145.7 && lng <= 145.9) return 'Cairns';
  
  // Japan - Major cities
  if (lat >= 35.6 && lat <= 35.8 && lng >= 139.6 && lng <= 139.8) return 'Tokyo';
  if (lat >= 34.6 && lat <= 34.8 && lng >= 135.4 && lng <= 135.6) return 'Osaka';
  if (lat >= 35.1 && lat <= 35.3 && lng >= 136.9 && lng <= 137.1) return 'Nagoya';
  if (lat >= 43.0 && lat <= 43.2 && lng >= 141.3 && lng <= 141.5) return 'Sapporo';
  if (lat >= 35.0 && lat <= 35.2 && lng >= 135.7 && lng <= 135.9) return 'Kyoto';
  if (lat >= 34.3 && lat <= 34.5 && lng >= 134.0 && lng <= 134.2) return 'Kobe';
  if (lat >= 33.5 && lat <= 33.7 && lng >= 130.4 && lng <= 130.6) return 'Fukuoka';
  if (lat >= 38.2 && lat <= 38.4 && lng >= 140.8 && lng <= 141.0) return 'Sendai';
  if (lat >= 35.8 && lat <= 36.0 && lng >= 139.6 && lng <= 139.8) return 'Saitama';
  if (lat >= 35.4 && lat <= 35.6 && lng >= 139.6 && lng <= 139.8) return 'Yokohama';
  
  // China - Major cities
  if (lat >= 39.8 && lat <= 40.0 && lng >= 116.2 && lng <= 116.6) return 'Beijing';
  if (lat >= 31.2 && lat <= 31.4 && lng >= 121.4 && lng <= 121.6) return 'Shanghai';
  if (lat >= 22.3 && lat <= 22.5 && lng >= 114.1 && lng <= 114.3) return 'Hong Kong';
  if (lat >= 23.1 && lat <= 23.3 && lng >= 113.2 && lng <= 113.4) return 'Guangzhou';
  if (lat >= 30.6 && lat <= 30.8 && lng >= 104.0 && lng <= 104.2) return 'Chengdu';
  if (lat >= 29.5 && lat <= 29.7 && lng >= 106.5 && lng <= 106.7) return 'Chongqing';
  if (lat >= 39.0 && lat <= 39.2 && lng >= 117.1 && lng <= 117.3) return 'Tianjin';
  if (lat >= 32.0 && lat <= 32.2 && lng >= 118.7 && lng <= 118.9) return 'Nanjing';
  if (lat >= 30.2 && lat <= 30.4 && lng >= 120.1 && lng <= 120.3) return 'Hangzhou';
  if (lat >= 36.6 && lat <= 36.8 && lng >= 117.0 && lng <= 117.2) return 'Jinan';
  
  // India - Major cities
  if (lat >= 28.5 && lat <= 28.7 && lng >= 77.1 && lng <= 77.3) return 'New Delhi';
  if (lat >= 19.0 && lat <= 19.2 && lng >= 72.8 && lng <= 73.0) return 'Mumbai';
  if (lat >= 12.9 && lat <= 13.1 && lng >= 77.5 && lng <= 77.7) return 'Bangalore';
  if (lat >= 22.5 && lat <= 22.7 && lng >= 88.3 && lng <= 88.5) return 'Kolkata';
  if (lat >= 13.0 && lat <= 13.2 && lng >= 80.2 && lng <= 80.4) return 'Chennai';
  if (lat >= 18.5 && lat <= 18.7 && lng >= 73.8 && lng <= 74.0) return 'Pune';
  if (lat >= 26.8 && lat <= 27.0 && lng >= 75.8 && lng <= 76.0) return 'Jaipur';
  if (lat >= 17.3 && lat <= 17.5 && lng >= 78.4 && lng <= 78.6) return 'Hyderabad';
  if (lat >= 25.3 && lat <= 25.5 && lng >= 82.9 && lng <= 83.1) return 'Varanasi';
  if (lat >= 26.4 && lat <= 26.6 && lng >= 80.3 && lng <= 80.5) return 'Lucknow';
  
  // Brazil - Major cities
  if (lat >= -15.9 && lat <= -15.7 && lng >= -47.9 && lng <= -47.7) return 'Brasília';
  if (lat >= -23.5 && lat <= -23.3 && lng >= -46.6 && lng <= -46.4) return 'São Paulo';
  if (lat >= -22.9 && lat <= -22.7 && lng >= -43.2 && lng <= -43.0) return 'Rio de Janeiro';
  if (lat >= -12.9 && lat <= -12.7 && lng >= -38.5 && lng <= -38.3) return 'Salvador';
  if (lat >= -8.0 && lat <= -7.8 && lng >= -34.9 && lng <= -34.7) return 'Recife';
  if (lat >= -25.4 && lat <= -25.2 && lng >= -49.2 && lng <= -49.0) return 'Curitiba';
  if (lat >= -30.0 && lat <= -29.8 && lng >= -51.2 && lng <= -51.0) return 'Porto Alegre';
  if (lat >= -19.9 && lat <= -19.7 && lng >= -43.9 && lng <= -43.7) return 'Belo Horizonte';
  if (lat >= -3.1 && lat <= -2.9 && lng >= -60.0 && lng <= -59.8) return 'Manaus';
  if (lat >= -5.8 && lat <= -5.6 && lng >= -35.2 && lng <= -35.0) return 'Natal';
  
  // Nigeria - Major cities
  if (lat >= 6.4 && lat <= 6.6 && lng >= 3.3 && lng <= 3.5) return 'Lagos';
  if (lat >= 9.0 && lat <= 9.2 && lng >= 7.3 && lng <= 7.5) return 'Abuja';
  if (lat >= 7.4 && lat <= 7.6 && lng >= 3.8 && lng <= 4.0) return 'Ibadan';
  if (lat >= 10.5 && lat <= 10.7 && lng >= 7.4 && lng <= 7.6) return 'Kano';
  if (lat >= 5.5 && lat <= 5.7 && lng >= 5.7 && lng <= 5.9) return 'Benin City';
  if (lat >= 6.3 && lat <= 6.5 && lng >= 5.6 && lng <= 5.8) return 'Port Harcourt';
  if (lat >= 7.1 && lat <= 7.3 && lng >= 3.3 && lng <= 3.5) return 'Abeokuta';
  if (lat >= 6.0 && lat <= 6.2 && lng >= 6.1 && lng <= 6.3) return 'Onitsha';
  if (lat >= 11.8 && lat <= 12.0 && lng >= 13.1 && lng <= 13.3) return 'Maiduguri';
  if (lat >= 8.5 && lat <= 8.7 && lng >= 4.5 && lng <= 4.7) return 'Ilorin';
  if (lat >= 7.8 && lat <= 8.0 && lng >= 4.0 && lng <= 4.2) return 'Ogbomoso';
  if (lat >= 6.1 && lat <= 6.3 && lng >= 6.8 && lng <= 7.0) return 'Enugu';
  if (lat >= 5.0 && lat <= 5.2 && lng >= 7.9 && lng <= 8.1) return 'Abakaliki';
  if (lat >= 7.0 && lat <= 7.2 && lng >= 5.1 && lng <= 5.3) return 'Akure';
  if (lat >= 5.1 && lat <= 5.3 && lng >= 7.3 && lng <= 7.5) return 'Uyo';
  
  // Ghana - Major cities
  if (lat >= 5.5 && lat <= 5.7 && lng >= -0.3 && lng <= -0.1) return 'Accra';
  if (lat >= 6.6 && lat <= 6.8 && lng >= -1.6 && lng <= -1.4) return 'Kumasi';
  if (lat >= 5.1 && lat <= 5.3 && lng >= -1.2 && lng <= -1.0) return 'Cape Coast';
  if (lat >= 6.1 && lat <= 6.3 && lng >= -0.8 && lng <= -0.6) return 'Koforidua';
  if (lat >= 5.3 && lat <= 5.5 && lng >= -0.8 && lng <= -0.6) return 'Tema';
  if (lat >= 6.2 && lat <= 6.4 && lng >= -2.3 && lng <= -2.1) return 'Sunyani';
  if (lat >= 5.8 && lat <= 6.0 && lng >= -0.2 && lng <= 0.0) return 'Tema';
  if (lat >= 6.0 && lat <= 6.2 && lng >= -1.0 && lng <= -0.8) return 'Nkawkaw';
  if (lat >= 5.9 && lat <= 6.1 && lng >= -0.6 && lng <= -0.4) return 'Koforidua';
  if (lat >= 6.3 && lat <= 6.5 && lng >= -1.4 && lng <= -1.2) return 'Techiman';
  
  // United Kingdom - Additional major cities
  if (lat >= 51.4 && lat <= 51.6 && lng >= -0.3 && lng <= 0.1) return 'London';
  if (lat >= 53.4 && lat <= 53.6 && lng >= -2.3 && lng <= -2.1) return 'Manchester';
  if (lat >= 52.4 && lat <= 52.6 && lng >= -1.6 && lng <= -1.4) return 'Birmingham';
  if (lat >= 55.8 && lat <= 56.0 && lng >= -4.3 && lng <= -4.1) return 'Glasgow';
  if (lat >= 53.7 && lat <= 53.9 && lng >= -1.6 && lng <= -1.4) return 'Leeds';
  if (lat >= 53.0 && lat <= 53.2 && lng >= -1.2 && lng <= -1.0) return 'Sheffield';
  if (lat >= 52.6 && lat <= 52.8 && lng >= -1.3 && lng <= -1.1) return 'Nottingham';
  if (lat >= 50.8 && lat <= 51.0 && lng >= -1.4 && lng <= -1.2) return 'Southampton';
  if (lat >= 50.3 && lat <= 50.5 && lng >= -4.0 && lng <= -3.8) return 'Plymouth';
  if (lat >= 54.9 && lat <= 55.1 && lng >= -1.6 && lng <= -1.4) return 'Newcastle';
  if (lat >= 53.8 && lat <= 54.0 && lng >= -1.5 && lng <= -1.3) return 'Bradford';
  if (lat >= 52.2 && lat <= 52.4 && lng >= -1.5 && lng <= -1.3) return 'Coventry';
  if (lat >= 51.4 && lat <= 51.6 && lng >= -3.2 && lng <= -3.0) return 'Cardiff';
  if (lat >= 55.9 && lat <= 56.1 && lng >= -3.2 && lng <= -3.0) return 'Edinburgh';
  if (lat >= 53.4 && lat <= 53.6 && lng >= -2.9 && lng <= -2.7) return 'Liverpool';
  if (lat >= 52.6 && lat <= 52.8 && lng >= -1.1 && lng <= -0.9) return 'Leicester';
  if (lat >= 51.7 && lat <= 51.9 && lng >= -1.1 && lng <= -0.9) return 'Oxford';
  if (lat >= 52.2 && lat <= 52.4 && lng >= -0.9 && lng <= -0.7) return 'Cambridge';
  if (lat >= 50.8 && lat <= 51.0 && lng >= -0.1 && lng <= 0.1) return 'Brighton';
  if (lat >= 51.3 && lat <= 51.5 && lng >= -0.1 && lng <= 0.1) return 'Croydon';
  
  // France - Additional major cities
  if (lat >= 48.7 && lat <= 48.9 && lng >= 2.2 && lng <= 2.5) return 'Paris';
  if (lat >= 45.7 && lat <= 45.9 && lng >= 4.7 && lng <= 4.9) return 'Lyon';
  if (lat >= 43.2 && lat <= 43.4 && lng >= 5.3 && lng <= 5.5) return 'Marseille';
  if (lat >= 43.6 && lat <= 43.8 && lng >= 1.4 && lng <= 1.6) return 'Toulouse';
  if (lat >= 44.8 && lat <= 45.0 && lng >= -0.7 && lng <= -0.5) return 'Bordeaux';
  if (lat >= 50.6 && lat <= 50.8 && lng >= 3.0 && lng <= 3.2) return 'Lille';
  if (lat >= 47.2 && lat <= 47.4 && lng >= -1.6 && lng <= -1.4) return 'Nantes';
  if (lat >= 48.1 && lat <= 48.3 && lng >= -1.7 && lng <= -1.5) return 'Rennes';
  if (lat >= 49.4 && lat <= 49.6 && lng >= 1.0 && lng <= 1.2) return 'Rouen';
  if (lat >= 47.4 && lat <= 47.6 && lng >= 0.6 && lng <= 0.8) return 'Tours';
  if (lat >= 48.5 && lat <= 48.7 && lng >= 2.3 && lng <= 2.5) return 'Boulogne-Billancourt';
  if (lat >= 48.8 && lat <= 49.0 && lng >= 2.2 && lng <= 2.4) return 'Saint-Denis';
  if (lat >= 45.1 && lat <= 45.3 && lng >= 5.7 && lng <= 5.9) return 'Grenoble';
  if (lat >= 43.1 && lat <= 43.3 && lng >= 5.4 && lng <= 5.6) return 'Nice';
  if (lat >= 48.0 && lat <= 48.2 && lng >= 0.2 && lng <= 0.4) return 'Le Mans';
  if (lat >= 47.0 && lat <= 47.2 && lng >= -0.2 && lng <= 0.0) return 'Angers';
  if (lat >= 46.5 && lat <= 46.7 && lng >= 0.3 && lng <= 0.5) return 'Poitiers';
  if (lat >= 45.4 && lat <= 45.6 && lng >= 4.3 && lng <= 4.5) return 'Saint-Étienne';
  if (lat >= 49.1 && lat <= 49.3 && lng >= 6.1 && lng <= 6.3) return 'Metz';
  if (lat >= 48.6 && lat <= 48.8 && lng >= 7.7 && lng <= 7.9) return 'Strasbourg';
  
  return null; // No major city found
}

// Capital Cities mapping for major countries
function getCapitalCityFromCoordinates(lat: number, lng: number): string | null {
  // United States - Washington DC
  if (lat >= 38.8 && lat <= 39.0 && lng >= -77.2 && lng <= -76.9) return 'Washington DC';
  
  // United Kingdom - London
  if (lat >= 51.4 && lat <= 51.6 && lng >= -0.3 && lng <= 0.1) return 'London';
  
  // France - Paris
  if (lat >= 48.7 && lat <= 48.9 && lng >= 2.2 && lng <= 2.5) return 'Paris';
  
  // Germany - Berlin
  if (lat >= 52.4 && lat <= 52.6 && lng >= 13.2 && lng <= 13.6) return 'Berlin';
  
  // Italy - Rome
  if (lat >= 41.8 && lat <= 42.0 && lng >= 12.4 && lng <= 12.6) return 'Rome';
  
  // Spain - Madrid
  if (lat >= 40.3 && lat <= 40.5 && lng >= -3.8 && lng <= -3.6) return 'Madrid';
  
  // Netherlands - Amsterdam
  if (lat >= 52.3 && lat <= 52.4 && lng >= 4.8 && lng <= 5.0) return 'Amsterdam';
  
  // Belgium - Brussels
  if (lat >= 50.8 && lat <= 50.9 && lng >= 4.3 && lng <= 4.4) return 'Brussels';
  
  // Switzerland - Bern
  if (lat >= 46.9 && lat <= 47.0 && lng >= 7.4 && lng <= 7.5) return 'Bern';
  
  // Austria - Vienna
  if (lat >= 48.1 && lat <= 48.3 && lng >= 16.2 && lng <= 16.5) return 'Vienna';
  
  // Sweden - Stockholm
  if (lat >= 59.2 && lat <= 59.4 && lng >= 17.9 && lng <= 18.2) return 'Stockholm';
  
  // Norway - Oslo
  if (lat >= 59.8 && lat <= 60.0 && lng >= 10.6 && lng <= 10.9) return 'Oslo';
  
  // Denmark - Copenhagen
  if (lat >= 55.6 && lat <= 55.8 && lng >= 12.4 && lng <= 12.7) return 'Copenhagen';
  
  // Finland - Helsinki
  if (lat >= 60.1 && lat <= 60.2 && lng >= 24.8 && lng <= 25.0) return 'Helsinki';
  
  // Poland - Warsaw
  if (lat >= 52.1 && lat <= 52.3 && lng >= 20.9 && lng <= 21.2) return 'Warsaw';
  
  // Czech Republic - Prague
  if (lat >= 50.0 && lat <= 50.1 && lng >= 14.3 && lng <= 14.5) return 'Prague';
  
  // Hungary - Budapest
  if (lat >= 47.4 && lat <= 47.6 && lng >= 19.0 && lng <= 19.2) return 'Budapest';
  
  // Russia - Moscow
  if (lat >= 55.6 && lat <= 55.8 && lng >= 37.4 && lng <= 37.8) return 'Moscow';
  
  // China - Beijing
  if (lat >= 39.8 && lat <= 40.0 && lng >= 116.2 && lng <= 116.6) return 'Beijing';
  
  // Japan - Tokyo
  if (lat >= 35.6 && lat <= 35.8 && lng >= 139.6 && lng <= 139.8) return 'Tokyo';
  
  // South Korea - Seoul
  if (lat >= 37.4 && lat <= 37.6 && lng >= 126.8 && lng <= 127.1) return 'Seoul';
  
  // India - New Delhi
  if (lat >= 28.5 && lat <= 28.7 && lng >= 77.1 && lng <= 77.3) return 'New Delhi';
  
  // Thailand - Bangkok
  if (lat >= 13.6 && lat <= 13.8 && lng >= 100.4 && lng <= 100.7) return 'Bangkok';
  
  // Singapore - Singapore
  if (lat >= 1.2 && lat <= 1.4 && lng >= 103.7 && lng <= 104.0) return 'Singapore';
  
  // Malaysia - Kuala Lumpur
  if (lat >= 3.0 && lat <= 3.2 && lng >= 101.6 && lng <= 101.8) return 'Kuala Lumpur';
  
  // Indonesia - Jakarta
  if (lat >= -6.3 && lat <= -6.1 && lng >= 106.7 && lng <= 107.0) return 'Jakarta';
  
  // Philippines - Manila
  if (lat >= 14.5 && lat <= 14.7 && lng >= 120.9 && lng <= 121.1) return 'Manila';
  
  // Vietnam - Hanoi
  if (lat >= 21.0 && lat <= 21.2 && lng >= 105.7 && lng <= 106.0) return 'Hanoi';
  
  // Australia - Canberra
  if (lat >= -35.4 && lat <= -35.2 && lng >= 149.0 && lng <= 149.2) return 'Canberra';
  
  // New Zealand - Wellington
  if (lat >= -41.4 && lat <= -41.2 && lng >= 174.6 && lng <= 174.8) return 'Wellington';
  
  // Canada - Ottawa
  if (lat >= 45.3 && lat <= 45.5 && lng >= -75.8 && lng <= -75.6) return 'Ottawa';
  
  // Mexico - Mexico City
  if (lat >= 19.3 && lat <= 19.5 && lng >= -99.2 && lng <= -99.0) return 'Mexico City';
  
  // Brazil - Brasília
  if (lat >= -15.9 && lat <= -15.7 && lng >= -47.9 && lng <= -47.7) return 'Brasília';
  
  // Argentina - Buenos Aires
  if (lat >= -34.7 && lat <= -34.5 && lng >= -58.5 && lng <= -58.3) return 'Buenos Aires';
  
  // Chile - Santiago
  if (lat >= -33.5 && lat <= -33.3 && lng >= -70.8 && lng <= -70.6) return 'Santiago';
  
  // Colombia - Bogotá
  if (lat >= 4.5 && lat <= 4.7 && lng >= -74.2 && lng <= -74.0) return 'Bogotá';
  
  // Peru - Lima
  if (lat >= -12.1 && lat <= -11.9 && lng >= -77.1 && lng <= -76.9) return 'Lima';
  
  // Venezuela - Caracas
  if (lat >= 10.4 && lat <= 10.6 && lng >= -66.9 && lng <= -66.7) return 'Caracas';
  
  // South Africa - Cape Town (legislative), Pretoria (executive)
  if (lat >= -33.9 && lat <= -33.7 && lng >= 18.3 && lng <= 18.5) return 'Cape Town';
  if (lat >= -25.8 && lat <= -25.6 && lng >= 28.1 && lng <= 28.3) return 'Pretoria';
  
  // Nigeria - Abuja
  if (lat >= 9.0 && lat <= 9.2 && lng >= 7.3 && lng <= 7.5) return 'Abuja';
  
  // Kenya - Nairobi
  if (lat >= -1.3 && lat <= -1.1 && lng >= 36.7 && lng <= 36.9) return 'Nairobi';
  
  // Egypt - Cairo
  if (lat >= 30.0 && lat <= 30.2 && lng >= 31.1 && lng <= 31.3) return 'Cairo';
  
  // Morocco - Rabat
  if (lat >= 34.0 && lat <= 34.2 && lng >= -6.9 && lng <= -6.7) return 'Rabat';
  
  // Algeria - Algiers
  if (lat >= 36.6 && lat <= 36.8 && lng >= 3.0 && lng <= 3.2) return 'Algiers';
  
  // Tunisia - Tunis
  if (lat >= 36.7 && lat <= 36.9 && lng >= 10.1 && lng <= 10.3) return 'Tunis';
  
  // Libya - Tripoli
  if (lat >= 32.8 && lat <= 33.0 && lng >= 13.1 && lng <= 13.3) return 'Tripoli';
  
  // Sudan - Khartoum
  if (lat >= 15.4 && lat <= 15.6 && lng >= 32.4 && lng <= 32.6) return 'Khartoum';
  
  // Ethiopia - Addis Ababa
  if (lat >= 9.0 && lat <= 9.2 && lng >= 38.6 && lng <= 38.8) return 'Addis Ababa';
  
  // Ghana - Accra
  if (lat >= 5.5 && lat <= 5.7 && lng >= -0.3 && lng <= -0.1) return 'Accra';
  
  // Senegal - Dakar
  if (lat >= 14.6 && lat <= 14.8 && lng >= -17.5 && lng <= -17.3) return 'Dakar';
  
  // Ivory Coast - Yamoussoukro
  if (lat >= 6.7 && lat <= 6.9 && lng >= -5.3 && lng <= -5.1) return 'Yamoussoukro';
  
  // Mali - Bamako
  if (lat >= 12.6 && lat <= 12.8 && lng >= -8.1 && lng <= -7.9) return 'Bamako';
  
  // Burkina Faso - Ouagadougou
  if (lat >= 12.3 && lat <= 12.5 && lng >= -1.6 && lng <= -1.4) return 'Ouagadougou';
  
  // Niger - Niamey
  if (lat >= 13.4 && lat <= 13.6 && lng >= 2.0 && lng <= 2.2) return 'Niamey';
  
  // Chad - N'Djamena
  if (lat >= 12.0 && lat <= 12.2 && lng >= 15.0 && lng <= 15.2) return 'N\'Djamena';
  
  // Cameroon - Yaoundé
  if (lat >= 3.8 && lat <= 4.0 && lng >= 11.4 && lng <= 11.6) return 'Yaoundé';
  
  // Central African Republic - Bangui
  if (lat >= 4.3 && lat <= 4.5 && lng >= 18.5 && lng <= 18.7) return 'Bangui';
  
  // Democratic Republic of Congo - Kinshasa
  if (lat >= -4.4 && lat <= -4.2 && lng >= 15.2 && lng <= 15.4) return 'Kinshasa';
  
  // Republic of Congo - Brazzaville
  if (lat >= -4.3 && lat <= -4.1 && lng >= 15.2 && lng <= 15.4) return 'Brazzaville';
  
  // Gabon - Libreville
  if (lat >= 0.3 && lat <= 0.5 && lng >= 9.4 && lng <= 9.6) return 'Libreville';
  
  // Equatorial Guinea - Malabo
  if (lat >= 3.7 && lat <= 3.9 && lng >= 8.7 && lng <= 8.9) return 'Malabo';
  
  // São Tomé and Príncipe - São Tomé
  if (lat >= 0.3 && lat <= 0.5 && lng >= 6.6 && lng <= 6.8) return 'São Tomé';
  
  // Angola - Luanda
  if (lat >= -8.9 && lat <= -8.7 && lng >= 13.1 && lng <= 13.3) return 'Luanda';
  
  // Zambia - Lusaka
  if (lat >= -15.5 && lat <= -15.3 && lng >= 28.2 && lng <= 28.4) return 'Lusaka';
  
  // Zimbabwe - Harare
  if (lat >= -17.9 && lat <= -17.7 && lng >= 31.0 && lng <= 31.2) return 'Harare';
  
  // Botswana - Gaborone
  if (lat >= -24.7 && lat <= -24.5 && lng >= 25.8 && lng <= 26.0) return 'Gaborone';
  
  // Namibia - Windhoek
  if (lat >= -22.7 && lat <= -22.5 && lng >= 17.0 && lng <= 17.2) return 'Windhoek';
  
  // Mozambique - Maputo
  if (lat >= -25.9 && lat <= -25.7 && lng >= 32.5 && lng <= 32.7) return 'Maputo';
  
  // Madagascar - Antananarivo
  if (lat >= -18.9 && lat <= -18.7 && lng >= 47.4 && lng <= 47.6) return 'Antananarivo';
  
  // Mauritius - Port Louis
  if (lat >= -20.2 && lat <= -20.0 && lng >= 57.4 && lng <= 57.6) return 'Port Louis';
  
  // Seychelles - Victoria
  if (lat >= -4.7 && lat <= -4.5 && lng >= 55.4 && lng <= 55.6) return 'Victoria';
  
  // Comoros - Moroni
  if (lat >= -11.7 && lat <= -11.5 && lng >= 43.2 && lng <= 43.4) return 'Moroni';
  
  // Djibouti - Djibouti
  if (lat >= 11.5 && lat <= 11.7 && lng >= 43.1 && lng <= 43.3) return 'Djibouti';
  
  // Eritrea - Asmara
  if (lat >= 15.3 && lat <= 15.5 && lng >= 38.9 && lng <= 39.1) return 'Asmara';
  
  // Somalia - Mogadishu
  if (lat >= 2.0 && lat <= 2.2 && lng >= 45.3 && lng <= 45.5) return 'Mogadishu';
  
  // Uganda - Kampala
  if (lat >= 0.3 && lat <= 0.5 && lng >= 32.5 && lng <= 32.7) return 'Kampala';
  
  // Tanzania - Dodoma
  if (lat >= -6.2 && lat <= -6.0 && lng >= 35.7 && lng <= 35.9) return 'Dodoma';
  
  // Rwanda - Kigali
  if (lat >= -1.9 && lat <= -1.7 && lng >= 30.0 && lng <= 30.2) return 'Kigali';
  
  // Burundi - Gitega
  if (lat >= -3.5 && lat <= -3.3 && lng >= 29.8 && lng <= 30.0) return 'Gitega';
  
  // Malawi - Lilongwe
  if (lat >= -13.9 && lat <= -13.7 && lng >= 33.7 && lng <= 33.9) return 'Lilongwe';
  
  // Lesotho - Maseru
  if (lat >= -29.4 && lat <= -29.2 && lng >= 27.4 && lng <= 27.6) return 'Maseru';
  
  // Eswatini - Mbabane
  if (lat >= -26.3 && lat <= -26.1 && lng >= 31.1 && lng <= 31.3) return 'Mbabane';
  
  return null; // No capital city found
}

// Helper function to determine if a filter is a country name
function isCountryName(filter: string): boolean {
  const countryNames = [
    'United States', 'Canada', 'Mexico', 'United Kingdom', 'France', 'Germany', 'Italy', 'Spain', 'Netherlands', 'Belgium', 'Switzerland', 'Austria', 'Sweden', 'Norway', 'Denmark', 'Finland', 'Poland', 'Czech Republic', 'Hungary', 'Russia', 'China', 'Japan', 'South Korea', 'India', 'Thailand', 'Singapore', 'Malaysia', 'Indonesia', 'Philippines', 'Vietnam', 'Australia', 'New Zealand', 'Brazil', 'Argentina', 'Chile', 'Colombia', 'Peru', 'Venezuela', 'South Africa', 'Nigeria', 'Kenya', 'Egypt', 'Morocco', 'Algeria', 'Tunisia', 'Libya', 'Sudan', 'Ethiopia', 'Ghana', 'Senegal', 'Ivory Coast', 'Mali', 'Burkina Faso', 'Niger', 'Chad', 'Cameroon', 'Central African Republic', 'Democratic Republic of Congo', 'Republic of Congo', 'Gabon', 'Equatorial Guinea', 'São Tomé and Príncipe', 'Angola', 'Zambia', 'Zimbabwe', 'Botswana', 'Namibia', 'Mozambique', 'Madagascar', 'Mauritius', 'Seychelles', 'Comoros', 'Djibouti', 'Eritrea', 'Somalia', 'Uganda', 'Tanzania', 'Rwanda', 'Burundi', 'Malawi', 'Lesotho', 'Eswatini'
  ];
  return countryNames.includes(filter);
}

// Helper function to determine if a filter is a state name
function isStateName(filter: string): boolean {
  const usStates = ['Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming'];
  const canadianProvinces = ['Ontario', 'Quebec', 'British Columbia', 'Alberta', 'Manitoba', 'Saskatchewan', 'Nova Scotia', 'New Brunswick', 'Newfoundland and Labrador', 'Prince Edward Island', 'Northwest Territories', 'Nunavut', 'Yukon'];
  const australianStates = ['New South Wales', 'Victoria', 'Queensland', 'South Australia', 'Western Australia', 'Tasmania', 'Northern Territory', 'Australian Capital Territory'];
  const indianStates = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];
  const brazilianStates = ['Acre', 'Alagoas', 'Amapá', 'Amazonas', 'Bahia', 'Ceará', 'Distrito Federal', 'Espírito Santo', 'Goiás', 'Maranhão', 'Mato Grosso', 'Mato Grosso do Sul', 'Minas Gerais', 'Pará', 'Paraíba', 'Paraná', 'Pernambuco', 'Piauí', 'Rio de Janeiro', 'Rio Grande do Norte', 'Rio Grande do Sul', 'Rondônia', 'Roraima', 'Santa Catarina', 'São Paulo', 'Sergipe', 'Tocantins'];
  
  return [...usStates, ...canadianProvinces, ...australianStates, ...indianStates, ...brazilianStates].includes(filter);
}

// Helper function to get the country for a given state
function getCountryForState(stateName: string): string {
  const usStates = ['Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming'];
  const canadianProvinces = ['Ontario', 'Quebec', 'British Columbia', 'Alberta', 'Manitoba', 'Saskatchewan', 'Nova Scotia', 'New Brunswick', 'Newfoundland and Labrador', 'Prince Edward Island', 'Northwest Territories', 'Nunavut', 'Yukon'];
  const australianStates = ['New South Wales', 'Victoria', 'Queensland', 'South Australia', 'Western Australia', 'Tasmania', 'Northern Territory', 'Australian Capital Territory'];
  const indianStates = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];
  const brazilianStates = ['Acre', 'Alagoas', 'Amapá', 'Amazonas', 'Bahia', 'Ceará', 'Distrito Federal', 'Espírito Santo', 'Goiás', 'Maranhão', 'Mato Grosso', 'Mato Grosso do Sul', 'Minas Gerais', 'Pará', 'Paraíba', 'Paraná', 'Pernambuco', 'Piauí', 'Rio de Janeiro', 'Rio Grande do Norte', 'Rio Grande do Sul', 'Rondônia', 'Roraima', 'Santa Catarina', 'São Paulo', 'Sergipe', 'Tocantins'];
  
  if (usStates.includes(stateName)) return 'United States';
  if (canadianProvinces.includes(stateName)) return 'Canada';
  if (australianStates.includes(stateName)) return 'Australia';
  if (indianStates.includes(stateName)) return 'India';
  if (brazilianStates.includes(stateName)) return 'Brazil';
  
  // Use unified geocoding service instead of falling back to "Others"
  try {
    const geocodingResult = UnifiedGeocodingService.getLocationFromCoordinates(lat, lng, {
      useMapbox: true,
      useDatabase: false,
      cacheResults: true
    });
    return geocodingResult.country !== 'Unknown' ? geocodingResult.country : 'Others';
  } catch (error) {
    console.warn('Geocoding failed, using Others fallback:', error);
    return 'Others';
  }
}

// Canadian Provinces mapping
function getCanadianProvinceFromCoordinates(lat: number, lng: number): string | null {
  if (lat >= 41.0 && lat <= 46.0 && lng >= -83.0 && lng <= -74.0) return 'Ontario';
  if (lat >= 45.0 && lat <= 62.0 && lng >= -80.0 && lng <= -57.0) return 'Quebec';
  if (lat >= 49.0 && lat <= 60.0 && lng >= -120.0 && lng <= -114.0) return 'Alberta';
  if (lat >= 49.0 && lat <= 60.0 && lng >= -120.0 && lng <= -114.0) return 'British Columbia';
  if (lat >= 49.0 && lat <= 60.0 && lng >= -120.0 && lng <= -114.0) return 'Saskatchewan';
  if (lat >= 49.0 && lat <= 60.0 && lng >= -120.0 && lng <= -114.0) return 'Manitoba';
  if (lat >= 45.0 && lat <= 48.0 && lng >= -67.0 && lng <= -63.0) return 'New Brunswick';
  if (lat >= 44.0 && lat <= 47.0 && lng >= -66.0 && lng <= -59.0) return 'Nova Scotia';
  if (lat >= 46.0 && lat <= 48.0 && lng >= -64.0 && lng <= -61.0) return 'Prince Edward Island';
  if (lat >= 46.0 && lat <= 61.0 && lng >= -68.0 && lng <= -52.0) return 'Newfoundland and Labrador';
  if (lat >= 60.0 && lat <= 70.0 && lng >= -140.0 && lng <= -114.0) return 'Northwest Territories';
  if (lat >= 60.0 && lat <= 70.0 && lng >= -140.0 && lng <= -114.0) return 'Yukon';
  if (lat >= 60.0 && lat <= 70.0 && lng >= -140.0 && lng <= -114.0) return 'Nunavut';
  return 'Other Canadian Province';
}

// Australian States mapping
function getAustralianStateFromCoordinates(lat: number, lng: number): string | null {
  if (lat >= -37.0 && lat <= -34.0 && lng >= 140.0 && lng <= 150.0) return 'Victoria';
  if (lat >= -34.0 && lat <= -28.0 && lng >= 141.0 && lng <= 154.0) return 'New South Wales';
  if (lat >= -28.0 && lat <= -10.0 && lng >= 138.0 && lng <= 154.0) return 'Queensland';
  if (lat >= -35.0 && lat <= -26.0 && lng >= 113.0 && lng <= 129.0) return 'Western Australia';
  if (lat >= -38.0 && lat <= -26.0 && lng >= 129.0 && lng <= 141.0) return 'South Australia';
  if (lat >= -43.0 && lat <= -39.0 && lng >= 143.0 && lng <= 149.0) return 'Tasmania';
  if (lat >= -26.0 && lat <= -11.0 && lng >= 129.0 && lng <= 138.0) return 'Northern Territory';
  if (lat >= -35.0 && lat <= -35.0 && lng >= 148.0 && lng <= 149.0) return 'Australian Capital Territory';
  return 'Other Australian State';
}

// Indian States mapping (simplified)
function getIndianStateFromCoordinates(lat: number, lng: number): string | null {
  if (lat >= 28.0 && lat <= 37.0 && lng >= 74.0 && lng <= 85.0) return 'Jammu and Kashmir';
  if (lat >= 30.0 && lat <= 33.0 && lng >= 74.0 && lng <= 78.0) return 'Punjab';
  if (lat >= 28.0 && lat <= 31.0 && lng >= 75.0 && lng <= 78.0) return 'Haryana';
  if (lat >= 28.0 && lat <= 31.0 && lng >= 75.0 && lng <= 78.0) return 'Delhi';
  if (lat >= 25.0 && lat <= 31.0 && lng >= 69.0 && lng <= 78.0) return 'Rajasthan';
  if (lat >= 23.0 && lat <= 31.0 && lng >= 68.0 && lng <= 78.0) return 'Gujarat';
  if (lat >= 15.0 && lat <= 23.0 && lng >= 72.0 && lng <= 80.0) return 'Maharashtra';
  if (lat >= 15.0 && lat <= 23.0 && lng >= 72.0 && lng <= 80.0) return 'Goa';
  if (lat >= 11.0 && lat <= 19.0 && lng >= 74.0 && lng <= 78.0) return 'Karnataka';
  if (lat >= 8.0 && lat <= 13.0 && lng >= 76.0 && lng <= 77.0) return 'Kerala';
  if (lat >= 8.0 && lat <= 18.0 && lng >= 77.0 && lng <= 85.0) return 'Tamil Nadu';
  if (lat >= 12.0 && lat <= 20.0 && lng >= 77.0 && lng <= 85.0) return 'Andhra Pradesh';
  if (lat >= 15.0 && lat <= 20.0 && lng >= 77.0 && lng <= 85.0) return 'Telangana';
  if (lat >= 17.0 && lat <= 24.0 && lng >= 80.0 && lng <= 87.0) return 'Odisha';
  if (lat >= 21.0 && lat <= 27.0 && lng >= 85.0 && lng <= 90.0) return 'West Bengal';
  if (lat >= 22.0 && lat <= 28.0 && lng >= 88.0 && lng <= 97.0) return 'Assam';
  if (lat >= 23.0 && lat <= 29.0 && lng >= 92.0 && lng <= 97.0) return 'Arunachal Pradesh';
  if (lat >= 23.0 && lat <= 29.0 && lng >= 92.0 && lng <= 97.0) return 'Nagaland';
  if (lat >= 23.0 && lat <= 29.0 && lng >= 92.0 && lng <= 97.0) return 'Manipur';
  if (lat >= 23.0 && lat <= 29.0 && lng >= 92.0 && lng <= 97.0) return 'Mizoram';
  if (lat >= 23.0 && lat <= 29.0 && lng >= 92.0 && lng <= 97.0) return 'Tripura';
  if (lat >= 23.0 && lat <= 29.0 && lng >= 92.0 && lng <= 97.0) return 'Meghalaya';
  if (lat >= 23.0 && lat <= 29.0 && lng >= 92.0 && lng <= 97.0) return 'Sikkim';
  return 'Other Indian State';
}

// Brazilian States mapping (simplified)
function getBrazilianStateFromCoordinates(lat: number, lng: number): string | null {
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'São Paulo';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Rio de Janeiro';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Minas Gerais';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Bahia';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Paraná';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Rio Grande do Sul';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Pernambuco';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Ceará';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Pará';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Santa Catarina';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Goiás';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Maranhão';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Paraíba';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Espírito Santo';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Piauí';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Alagoas';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Tocantins';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Rio Grande do Norte';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Acre';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Amapá';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Amazonas';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Rondônia';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Roraima';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Mato Grosso';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Mato Grosso do Sul';
  if (lat >= -25.0 && lat <= -20.0 && lng >= -54.0 && lng <= -45.0) return 'Distrito Federal';
  return 'Other Brazilian State';
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const resolvedParams = await params;
    const pollNumber = resolvedParams.pollNumber;
    // Get poll options
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      include: {
        options: {
          select: {
            id: true,
            text: true,
            color: true
          }
        }
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }
    // Get actual vote data with user gender information and coordinates
    // Fetch votes without option include to avoid Prisma errors with invalid optionId references
    const votesWithoutOption = await prisma.vote.findMany({
      where: {
        pollNumber: pollNumber
      },
      select: {
        id: true,
        optionId: true,
        latitude: true,
        longitude: true,
        user: {
          select: {
            gender: true
          }
        }
      }
    });
    
    // Get options separately
    const options = await prisma.option.findMany({
      where: {
        pollNumber: pollNumber
      },
      select: {
        id: true,
        text: true,
        color: true
      }
    });
    
    // Create a map of optionId to option data
    const optionMap = new Map();
    options.forEach(option => {
      optionMap.set(option.id, option);
    });
    
    // Add option data to votes
    const votesWithGender = votesWithoutOption.map(vote => ({
      ...vote,
      option: optionMap.get(vote.optionId) || { text: 'Unknown Option', color: '#666666' }
    }));
    // Debug: Check what gender values exist
    const genderValues = [...new Set(votesWithGender.map(vote => vote.user.gender).filter(Boolean))];
    // For now, use 'global' as default filter (can be enhanced later to read from poll)
    const defaultFilter = 'global';
    // Aggregate votes by option, gender, and location
    const demographicsByOption = {};
    let totalVotes = 0;
    let othersCount = 0;

    votesWithGender.forEach(vote => {
      const optionText = vote.option.text;
      const gender = vote.user.gender;

      if (!demographicsByOption[optionText]) {
        demographicsByOption[optionText] = {
          optionText: optionText,
          optionColor: vote.option.color,
          totalUniqueVoters: 0,
          maleCount: 0,
          femaleCount: 0,
          otherCount: 0,
          locationData: {}
        };
      }

      demographicsByOption[optionText].totalUniqueVoters++;
      totalVotes++;

      // Count by gender - only count if gender is explicitly set
      if (gender) {
        const genderLower = gender.toLowerCase();
        if (genderLower === 'male') {
          demographicsByOption[optionText].maleCount++;
        } else if (genderLower === 'female') {
          demographicsByOption[optionText].femaleCount++;
        } else if (genderLower === 'other' || genderLower === 'non-binary' || genderLower === 'prefer not to say') {
          demographicsByOption[optionText].otherCount++;
        }
        // If gender is null, undefined, or any other value, don't count it in any category
      }

      // Count by location - if coordinates are available
      if (vote.latitude && vote.longitude) {
        const location = getLocationFromCoordinates(vote.latitude, vote.longitude, defaultFilter);
        if (location) {
          demographicsByOption[optionText].locationData[location] = (demographicsByOption[optionText].locationData[location] || 0) + 1;
        } else {
          // This should never happen since all locations are mapped
          console.warn(`🚨 ADMIN ALERT: Vote with unmapped coordinates: lat=${vote.latitude}, lng=${vote.longitude}`);
          othersCount++;
        }
      } else {
        // Votes without coordinates are counted as "No GPS Data"
        demographicsByOption[optionText].locationData['No GPS Data'] = (demographicsByOption[optionText].locationData['No GPS Data'] || 0) + 1;
      }
    });

    // Check if we have too many unmapped coordinates and flag admins if so
    const unmappedCount = othersCount; // This should now be 0 since we always return a location
    const unmappedPercentage = totalVotes > 0 ? (unmappedCount / totalVotes) * 100 : 0;
    if (unmappedPercentage > 3) {
      console.warn(`🚨 ADMIN ALERT: Unmapped coordinates exceed 3% (${unmappedPercentage.toFixed(2)}%) for poll ${pollNumber}. Total votes: ${totalVotes}, Unmapped: ${unmappedCount}`);
      // In production, you would send this alert to admin dashboard/notification system
    }
    
    // Log successful location mapping
    // Convert to array format
    const transformedData = Object.values(demographicsByOption);
    return NextResponse.json({
      success: true,
      data: transformedData
    });

  } catch (error) {
    console.error('Error fetching demographics data:', error);
    
    return NextResponse.json(
      { error: 'Failed to fetch demographics data' },
      { status: 500 }
    );
  }
} 