// Robust filter display name conversion utility
// Handles any number of filters dynamically without hardcoding

import { getCountryName, normalizeCountryCode, COUNTRY_CODE_TO_NAME } from '@trudat/shared';

interface FilterConfig {
  code: string;
  displayName: string;
  tooltip: string;
  mode: 'include' | 'exclude' | 'global';
}

/**
 * Parse a filter code and return its configuration
 * @param filterCode - The filter code (e.g., "NGA_inc", "USA_exc", "glo_bal")
 * @returns FilterConfig object with display information
 */
export function parseFilterCode(filterCode: string): FilterConfig {
  // Handle global filter
  if (filterCode === 'glo_bal' || filterCode === 'GLO' || filterCode === 'GLOBAL') {
    return {
      code: filterCode,
      displayName: 'Global',
      tooltip: 'All locations worldwide',
      mode: 'global'
    };
  }

  // Parse country code and mode
  const parts = filterCode.split('_');
  if (parts.length !== 2) {
    // Fallback for unknown format
    return {
      code: filterCode,
      displayName: filterCode,
      tooltip: `Filter: ${filterCode}`,
      mode: 'include'
    };
  }

  const [countryCode, mode] = parts;
  const normalizedCode = normalizeCountryCode(countryCode);
  const countryName = getCountryName(normalizedCode);

  if (mode === 'inc') {
    return {
      code: filterCode,
      displayName: countryName,
      tooltip: `Include votes from ${countryName}`,
      mode: 'include'
    };
  } else if (mode === 'exc') {
    return {
      code: filterCode,
      displayName: `- ${countryName}`,
      tooltip: `Exclude votes from ${countryName}`,
      mode: 'exclude'
    };
  } else {
    // Fallback for unknown mode
    return {
      code: filterCode,
      displayName: `${countryName} (${mode})`,
      tooltip: `Filter: ${countryName} - ${mode}`,
      mode: 'include'
    };
  }
}

/**
 * Get display name for a filter code
 * @param filterCode - The filter code
 * @returns Human-readable display name
 */
export function getFilterDisplayName(filterCode: string): string {
  return parseFilterCode(filterCode).displayName;
}

/**
 * Get tooltip text for a filter code
 * @param filterCode - The filter code
 * @returns Tooltip text
 */
export function getFilterTooltip(filterCode: string): string {
  return parseFilterCode(filterCode).tooltip;
}

/**
 * Get available country codes (for debugging/testing)
 * @returns Array of available country codes
 */
export function getAvailableCountryCodes(): string[] {
  return Object.keys(COUNTRY_CODE_TO_NAME);
}

/**
 * Add a new country code mapping (for dynamic updates)
 * @param code - The country code
 * @param name - The country name
 */
export function addCountryCode(code: string, name: string): void {
  COUNTRY_CODE_TO_NAME[code.toUpperCase()] = name;
}

/**
 * Get all filter configurations for a list of filter codes
 * @param filterCodes - Array of filter codes
 * @returns Array of FilterConfig objects
 */
export function getFilterConfigs(filterCodes: string[]): FilterConfig[] {
  return filterCodes.map(parseFilterCode);
}

/**
 * Sort filters by display name
 * @param filterCodes - Array of filter codes
 * @returns Sorted array of filter codes
 */
export function sortFilters(filterCodes: string[]): string[] {
  return filterCodes.sort((a, b) => {
    const configA = parseFilterCode(a);
    const configB = parseFilterCode(b);
    return configA.displayName.localeCompare(configB.displayName);
  });
}