// Minimal ISO country code converter
// Converts ISO 3166-1 alpha-2 or alpha-3 to alpha-3

const ALPHA2_TO_ALPHA3: Record<string, string> = {
  US: 'USA', NG: 'NGA', GB: 'GBR', UK: 'GBR', CA: 'CAN', ZA: 'ZAF', SS: 'SSD',
  FR: 'FRA', DE: 'DEU', NL: 'NLD', ES: 'ESP', IT: 'ITA', PT: 'PRT', BR: 'BRA',
  IN: 'IND', CN: 'CHN', JP: 'JPN', KR: 'KOR', GH: 'GHA', KE: 'KEN', EG: 'EGY',
  AE: 'ARE', SA: 'SAU', RU: 'RUS', UA: 'UKR', PL: 'POL', TR: 'TUR', MX: 'MEX',
  AU: 'AUS', NZ: 'NZL', IE: 'IRL', BE: 'BEL', CH: 'CHE', AT: 'AUT', SE: 'SWE',
  NO: 'NOR', DK: 'DNK', FI: 'FIN', CZ: 'CZE', SK: 'SVK', HU: 'HUN', RO: 'ROU',
  BG: 'BGR', GR: 'GRC', AR: 'ARG', CO: 'COL', CL: 'CHL', PE: 'PER', VE: 'VEN',
  MA: 'MAR', DZ: 'DZA', TN: 'TUN', LY: 'LBY', SD: 'SDN', SS: 'SSD', ET: 'ETH',
  UG: 'UGA', TZ: 'TZA', CM: 'CMR', CI: 'CIV', SN: 'SEN', MZ: 'MOZ', MW: 'MWI',
  NE: 'NER', ML: 'MLI', MY: 'MYS', ZA: 'ZAF'
};

export function toAlpha3(countryCode: string | undefined | null): string | undefined {
  if (!countryCode) return undefined;
  const code = countryCode.trim().toUpperCase();
  if (code.length === 3) return code;
  return ALPHA2_TO_ALPHA3[code] || undefined;
}


