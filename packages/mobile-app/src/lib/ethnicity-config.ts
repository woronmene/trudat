export interface EthnicityOption {
  value: string;
  label: string;
  category: string;
  description?: string;
  region?: string;
}

export interface EthnicityCategory {
  id: string;
  name: string;
  description: string;
  options: EthnicityOption[];
}

export const ETHNICITY_CATEGORIES: EthnicityCategory[] = [
  {
    id: 'african',
    name: 'African & African Diaspora',
    description: 'People of African descent from the continent and diaspora',
    options: [
      { value: 'african_black', label: 'Black African', category: 'african', description: 'People of Black African descent', region: 'Africa, Americas, Europe' },
      { value: 'white_african', label: 'White African', category: 'african', description: 'White people of European descent living in Africa', region: 'Africa' },
      { value: 'afrikaner', label: 'Afrikaner', category: 'african', description: 'White South Africans of Dutch, German, and French descent', region: 'South Africa' },
      { value: 'african_american', label: 'African American', category: 'african', description: 'Black Americans with African ancestry', region: 'United States' },
      { value: 'caribbean_black', label: 'Caribbean Black', category: 'african', description: 'People of African descent from Caribbean nations', region: 'Caribbean' },
      { value: 'african_canadian', label: 'African Canadian', category: 'african', description: 'Black Canadians with African ancestry', region: 'Canada' },
      { value: 'african_british', label: 'African British', category: 'african', description: 'Black British people with African ancestry', region: 'United Kingdom' },
      { value: 'african_australian', label: 'African Australian', category: 'african', description: 'Black Australians with African ancestry', region: 'Australia' },
      { value: 'african_other', label: 'Other African', category: 'african', description: 'Other African ethnicities not listed above', region: 'Various' }
    ]
  },
  {
    id: 'asian',
    name: 'Asian & Pacific Islander',
    description: 'People of Asian and Pacific Islander descent',
    options: [
      { value: 'east_asian', label: 'East Asian', category: 'asian', description: 'Chinese, Japanese, Korean, Mongolian', region: 'East Asia' },
      { value: 'southeast_asian', label: 'Southeast Asian', category: 'asian', description: 'Vietnamese, Thai, Filipino, Indonesian, Malaysian', region: 'Southeast Asia' },
      { value: 'south_asian', label: 'South Asian', category: 'asian', description: 'Indian, Pakistani, Bangladeshi, Sri Lankan, Nepali', region: 'South Asia' },
      { value: 'central_asian', label: 'Central Asian', category: 'asian', description: 'Kazakh, Uzbek, Kyrgyz, Tajik, Turkmen', region: 'Central Asia' },
      { value: 'pacific_islander', label: 'Pacific Islander', category: 'asian', description: 'Polynesian, Melanesian, Micronesian', region: 'Pacific Islands' },
      { value: 'asian_american', label: 'Asian American', category: 'asian', description: 'Americans of Asian descent', region: 'United States' },
      { value: 'asian_canadian', label: 'Asian Canadian', category: 'asian', description: 'Canadians of Asian descent', region: 'Canada' },
      { value: 'asian_british', label: 'Asian British', category: 'asian', description: 'British people of Asian descent', region: 'United Kingdom' },
      { value: 'asian_australian', label: 'Asian Australian', category: 'asian', description: 'Australians of Asian descent', region: 'Australia' },
      { value: 'asian_other', label: 'Other Asian', category: 'asian', description: 'Other Asian ethnicities not listed above', region: 'Various' }
    ]
  },
  {
    id: 'european',
    name: 'European & White',
    description: 'People of European descent',
    options: [
      { value: 'white_caucasian', label: 'White/Caucasian', category: 'european', description: 'People of European descent', region: 'Europe, Americas, Oceania' },
      { value: 'white_american', label: 'White American', category: 'european', description: 'Americans of European descent', region: 'United States' },
      { value: 'white_canadian', label: 'White Canadian', category: 'european', description: 'Canadians of European descent', region: 'Canada' },
      { value: 'white_british', label: 'White British', category: 'european', description: 'British people of European descent', region: 'United Kingdom' },
      { value: 'white_australian', label: 'White Australian', category: 'european', description: 'Australians of European descent', region: 'Australia' },
      { value: 'eastern_european', label: 'Eastern European', category: 'european', description: 'Polish, Russian, Ukrainian, Czech, Slovak', region: 'Eastern Europe' },
      { value: 'southern_european', label: 'Southern European', category: 'european', description: 'Italian, Spanish, Portuguese, Greek', region: 'Southern Europe' },
      { value: 'northern_european', label: 'Northern European', category: 'european', description: 'German, Dutch, Scandinavian, Baltic', region: 'Northern Europe' },
      { value: 'western_european', label: 'Western European', category: 'european', description: 'French, Belgian, Swiss, Austrian', region: 'Western Europe' },
      { value: 'european_other', label: 'Other European', category: 'european', description: 'Other European ethnicities not listed above', region: 'Various' }
    ]
  },
  {
    id: 'hispanic_latino',
    name: 'Hispanic & Latino',
    description: 'People of Hispanic and Latino descent',
    options: [
      { value: 'hispanic_latino', label: 'Hispanic/Latino', category: 'hispanic_latino', description: 'People of Hispanic or Latino descent', region: 'Americas' },
      { value: 'mexican', label: 'Mexican', category: 'hispanic_latino', description: 'People of Mexican descent', region: 'Mexico, United States' },
      { value: 'puerto_rican', label: 'Puerto Rican', category: 'hispanic_latino', description: 'People of Puerto Rican descent', region: 'Puerto Rico, United States' },
      { value: 'cuban', label: 'Cuban', category: 'hispanic_latino', description: 'People of Cuban descent', region: 'Cuba, United States' },
      { value: 'dominican', label: 'Dominican', category: 'hispanic_latino', description: 'People of Dominican descent', region: 'Dominican Republic, United States' },
      { value: 'central_american', label: 'Central American', category: 'hispanic_latino', description: 'Guatemalan, Salvadoran, Honduran, Nicaraguan', region: 'Central America' },
      { value: 'south_american', label: 'South American', category: 'hispanic_latino', description: 'Colombian, Venezuelan, Peruvian, Ecuadorian', region: 'South America' },
      { value: 'spanish', label: 'Spanish', category: 'hispanic_latino', description: 'People of Spanish descent', region: 'Spain, Americas' },
      { value: 'hispanic_other', label: 'Other Hispanic/Latino', category: 'hispanic_latino', description: 'Other Hispanic/Latino ethnicities not listed above', region: 'Various' }
    ]
  },
  {
    id: 'middle_eastern',
    name: 'Middle Eastern & North African',
    description: 'People of Middle Eastern and North African descent',
    options: [
      { value: 'middle_eastern', label: 'Middle Eastern', category: 'middle_eastern', description: 'Arab, Persian, Turkish, Kurdish', region: 'Middle East' },
      { value: 'arab', label: 'Arab', category: 'middle_eastern', description: 'People of Arab descent', region: 'Middle East, North Africa' },
      { value: 'persian', label: 'Persian/Iranian', category: 'middle_eastern', description: 'People of Persian/Iranian descent', region: 'Iran, Central Asia' },
      { value: 'turkish', label: 'Turkish', category: 'middle_eastern', description: 'People of Turkish descent', region: 'Turkey, Central Asia' },
      { value: 'kurdish', label: 'Kurdish', category: 'middle_eastern', description: 'People of Kurdish descent', region: 'Middle East' },
      { value: 'north_african', label: 'North African', category: 'middle_eastern', description: 'Moroccan, Algerian, Tunisian, Libyan, Egyptian', region: 'North Africa' },
      { value: 'middle_eastern_other', label: 'Other Middle Eastern', category: 'middle_eastern', description: 'Other Middle Eastern ethnicities not listed above', region: 'Various' }
    ]
  },
  {
    id: 'indigenous',
    name: 'Indigenous & Native',
    description: 'Indigenous and Native peoples',
    options: [
      { value: 'native_american', label: 'Native American', category: 'indigenous', description: 'Indigenous peoples of the Americas', region: 'Americas' },
      { value: 'first_nations', label: 'First Nations', category: 'indigenous', description: 'Indigenous peoples of Canada', region: 'Canada' },
      { value: 'aboriginal', label: 'Aboriginal Australian', category: 'indigenous', description: 'Indigenous peoples of Australia', region: 'Australia' },
      { value: 'maori', label: 'Māori', category: 'indigenous', description: 'Indigenous peoples of New Zealand', region: 'New Zealand' },
      { value: 'indigenous_other', label: 'Other Indigenous', category: 'indigenous', description: 'Other indigenous peoples not listed above', region: 'Various' }
    ]
  },
  {
    id: 'mixed',
    name: 'Mixed Race & Multi-Ethnic',
    description: 'People of mixed racial and ethnic backgrounds',
    options: [
      { value: 'mixed_race', label: 'Mixed Race', category: 'mixed', description: 'People of multiple racial backgrounds', region: 'Global' },
      { value: 'biracial', label: 'Biracial', category: 'mixed', description: 'People of two racial backgrounds', region: 'Global' },
      { value: 'multi_ethnic', label: 'Multi-Ethnic', category: 'mixed', description: 'People of multiple ethnic backgrounds', region: 'Global' },
      { value: 'mixed_other', label: 'Other Mixed', category: 'mixed', description: 'Other mixed backgrounds not listed above', region: 'Global' }
    ]
  },
  {
    id: 'other',
    name: 'Other & Prefer Not to Say',
    description: 'Other options and privacy choices',
    options: [
      { value: 'other', label: 'Other', category: 'other', description: 'Other ethnicity not listed above', region: 'Various' },
      { value: 'prefer_not_to_say', label: 'Prefer not to say', category: 'other', description: 'Choose not to disclose ethnicity', region: 'Global' },
      { value: 'unknown', label: 'Unknown', category: 'other', description: 'Ethnicity unknown or not specified', region: 'Global' }
    ]
  }
];

// Flattened list of all ethnicity options for easy access
export const ALL_ETHNICITY_OPTIONS: EthnicityOption[] = ETHNICITY_CATEGORIES.flatMap(category => category.options);

// Get ethnicity option by value
export function getEthnicityOption(value: string): EthnicityOption | undefined {
  return ALL_ETHNICITY_OPTIONS.find(option => option.value === value);
}

// Get ethnicity category by value
export function getEthnicityCategory(value: string): EthnicityCategory | undefined {
  return ETHNICITY_CATEGORIES.find(category => 
    category.options.some(option => option.value === value)
  );
}

// Get ethnicity options by category
export function getEthnicityOptionsByCategory(categoryId: string): EthnicityOption[] {
  const category = ETHNICITY_CATEGORIES.find(cat => cat.id === categoryId);
  return category ? category.options : [];
}

// Legacy compatibility - map old values to new ones
export const LEGACY_ETHNICITY_MAPPING: Record<string, string> = {
  'ASIAN': 'east_asian',
  'BLACK': 'african_black',
  'HISPANIC': 'hispanic_latino',
  'WHITE': 'white_caucasian',
  'OTHER': 'other',
  // Mobile app legacy mappings
  'african_black': 'african_black',
  'asian': 'east_asian',
  'caucasian_white': 'white_caucasian',
  'hispanic_latino': 'hispanic_latino',
  'middle_eastern': 'middle_eastern',
  'mixed_race': 'mixed_race',
  'native_american': 'native_american',
  'pacific_islander': 'pacific_islander'
};

// Convert legacy ethnicity value to new value
export function convertLegacyEthnicity(legacyValue: string): string {
  return LEGACY_ETHNICITY_MAPPING[legacyValue] || legacyValue;
}

// Get display label for ethnicity value
export function getEthnicityLabel(value: string): string {
  const option = getEthnicityOption(value);
  return option ? option.label : value;
}

// Get ethnicity description
export function getEthnicityDescription(value: string): string | undefined {
  const option = getEthnicityOption(value);
  return option?.description;
}

// Get ethnicity region
export function getEthnicityRegion(value: string): string | undefined {
  const option = getEthnicityOption(value);
  return option?.region;
} 