import { DemographicsUpdate, PollDemographics } from '../types/poll';

/**
 * Calculate age group from birth date
 */
export function calculateAgeGroup(birthDate: Date): string {
  const today = new Date();
  const age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  // Adjust age if birthday hasn't occurred this year
  const actualAge = monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate()) 
    ? age - 1 
    : age;

  if (actualAge < 18) return 'under18';
  if (actualAge >= 18 && actualAge <= 24) return 'age18to24';
  if (actualAge >= 25 && actualAge <= 34) return 'age25to34';
  if (actualAge >= 35 && actualAge <= 44) return 'age35to44';
  if (actualAge >= 45 && actualAge <= 54) return 'age45to54';
  if (actualAge >= 55 && actualAge <= 64) return 'age55to64';
  return 'age65Plus';
}

/**
 * Get the field name for an age group in the demographics model
 */
export function getAgeGroupField(ageGroup: string): keyof PollDemographics {
  switch (ageGroup) {
    case 'under18': return 'under18Count';
    case 'age18to24': return 'age18to24Count';
    case 'age25to34': return 'age25to34Count';
    case 'age35to44': return 'age35to44Count';
    case 'age45to54': return 'age45to54Count';
    case 'age55to64': return 'age55to64Count';
    case 'age65Plus': return 'age65PlusCount';
    default: throw new Error(`Invalid age group: ${ageGroup}`);
  }
}

/**
 * Get the field name for a gender in the demographics model
 */
export function getGenderField(gender: string): keyof PollDemographics {
  switch (gender) {
    case 'male': return 'maleCount';
    case 'female': return 'femaleCount';
    case 'other': return 'otherCount';
    default: throw new Error(`Invalid gender: ${gender}`);
  }
}

/**
 * Create demographics update object for Prisma
 */
export function createDemographicsUpdate(update: DemographicsUpdate): Record<string, any> {
  const genderField = getGenderField(update.gender);
  const ageField = getAgeGroupField(update.ageGroup);
  
  const updateData: Record<string, any> = {};
  
  // Update gender count
  if (update.action === 'add') {
    updateData[genderField] = { increment: 1 };
  } else {
    updateData[genderField] = { decrement: 1 };
  }
  
  // Update age count
  if (update.action === 'add') {
    updateData[ageField] = { increment: 1 };
  } else {
    updateData[ageField] = { decrement: 1 };
  }
  
  return updateData;
}

/**
 * Calculate total voters from demographics data
 */
export function calculateTotalVoters(demographics: PollDemographics): number {
  return demographics.maleCount + demographics.femaleCount + demographics.otherCount;
}

/**
 * Calculate gender breakdown percentages
 */
export function calculateGenderPercentages(demographics: PollDemographics): {
  male: number;
  female: number;
  other: number;
} {
  const total = calculateTotalVoters(demographics);
  if (total === 0) return { male: 0, female: 0, other: 0 };
  
  return {
    male: Math.round((demographics.maleCount / total) * 100),
    female: Math.round((demographics.femaleCount / total) * 100),
    other: Math.round((demographics.otherCount / total) * 100)
  };
}

/**
 * Calculate age breakdown percentages
 */
export function calculateAgePercentages(demographics: PollDemographics): {
  under18: number;
  age18to24: number;
  age25to34: number;
  age35to44: number;
  age45to54: number;
  age55to64: number;
  age65Plus: number;
} {
  const total = calculateTotalVoters(demographics);
  if (total === 0) {
    return {
      under18: 0, age18to24: 0, age25to34: 0, age35to44: 0,
      age45to54: 0, age55to64: 0, age65Plus: 0
    };
  }
  
  return {
    under18: Math.round((demographics.under18Count / total) * 100),
    age18to24: Math.round((demographics.age18to24Count / total) * 100),
    age25to34: Math.round((demographics.age25to34Count / total) * 100),
    age35to44: Math.round((demographics.age35to44Count / total) * 100),
    age45to54: Math.round((demographics.age45to54Count / total) * 100),
    age55to64: Math.round((demographics.age55to64Count / total) * 100),
    age65Plus: Math.round((demographics.age65PlusCount / total) * 100)
  };
}

/**
 * Format age group for display
 */
export function formatAgeGroup(ageGroup: string): string {
  switch (ageGroup) {
    case 'under18': return 'Under 18';
    case 'age18to24': return '18-24';
    case 'age25to34': return '25-34';
    case 'age35to44': return '35-44';
    case 'age45to54': return '45-54';
    case 'age55to64': return '55-64';
    case 'age65Plus': return '65+';
    default: return ageGroup;
  }
}

/**
 * Get age group color for charts
 */
export function getAgeGroupColor(ageGroup: string): string {
  const colors = {
    under18: '#FF6B6B',
    age18to24: '#4ECDC4',
    age25to34: '#45B7D1',
    age35to44: '#96CEB4',
    age45to54: '#FFEAA7',
    age55to64: '#DDA0DD',
    age65Plus: '#98D8C8'
  };
  return colors[ageGroup as keyof typeof colors] || '#CCCCCC';
}

/**
 * Get gender color for charts
 */
export function getGenderColor(gender: string): string {
  const colors = {
    male: '#4ECDC4',
    female: '#FF6B6B',
    other: '#FFE66D'
  };
  return colors[gender as keyof typeof colors] || '#CCCCCC';
} 