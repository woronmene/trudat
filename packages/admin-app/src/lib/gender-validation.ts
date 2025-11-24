export interface GenderBreakdown {
  male: number;
  female: number;
  other: number;
}

export interface OptionGenderBreakdown {
  id: string;
  text: string;
  color: string;
  votes: number;
  percentage: number;
  genderBreakdown: GenderBreakdown;
}

/**
 * Validate that gender breakdown totals are mathematically correct
 * This function is safe to use in frontend components
 */
export function validateGenderBreakdown(
  optionBreakdown: OptionGenderBreakdown[],
  genderSummary: GenderBreakdown & { total: number }
): { isValid: boolean; issues: string[] } {
  const issues: string[] = [];
  
  // Validate each option's gender breakdown
  optionBreakdown.forEach((option, index) => {
    const { male, female, other } = option.genderBreakdown;
    const optionTotal = male + female + other;
    
    if (optionTotal !== option.votes) {
      issues.push(`Option ${index + 1} (${option.text}): Gender breakdown (${male}+${female}+${other}=${optionTotal}) ≠ Total votes (${option.votes})`);
    }
  });
  
  // Validate overall gender summary
  const { male, female, other, total } = genderSummary;
  const summaryTotal = male + female + other;
  
  if (summaryTotal !== total) {
    issues.push(`Gender summary: (${male}+${female}+${other}=${summaryTotal}) ≠ Total votes (${total})`);
  }
  
  // Validate that option totals sum to overall total
  const calculatedTotal = optionBreakdown.reduce((sum, option) => sum + option.votes, 0);
  if (calculatedTotal !== total) {
    issues.push(`Option totals sum (${calculatedTotal}) ≠ Overall total (${total})`);
  }
  
  return {
    isValid: issues.length === 0,
    issues
  };
}

/**
 * Fix gender breakdown to ensure mathematical validity
 * This function is safe to use in frontend components
 */
export function fixGenderBreakdown(
  optionBreakdown: OptionGenderBreakdown[],
  genderSummary: GenderBreakdown & { total: number }
): { optionBreakdown: OptionGenderBreakdown[]; genderSummary: GenderBreakdown & { total: number } } {
  
  // First, recalculate totals from option breakdowns
  let recalculatedTotal = 0;
  let recalculatedMale = 0;
  let recalculatedFemale = 0;
  let recalculatedOther = 0;
  
  // Validate and fix each option
  const fixedOptions = optionBreakdown.map(option => {
    const { male, female, other } = option.genderBreakdown;
    const optionTotal = male + female + other;
    
    // If option total doesn't match votes, redistribute proportionally
    if (optionTotal !== option.votes && option.votes > 0) {
      const ratio = option.votes / optionTotal;
      const fixedMale = Math.round(male * ratio);
      const fixedFemale = Math.round(female * ratio);
      const fixedOther = option.votes - fixedMale - fixedFemale; // Ensure exact total
      
      const fixedGenderBreakdown = { male: fixedMale, female: fixedFemale, other: fixedOther };
      
      recalculatedTotal += option.votes;
      recalculatedMale += fixedMale;
      recalculatedFemale += fixedFemale;
      recalculatedOther += fixedOther;
      
      return {
        ...option,
        genderBreakdown: fixedGenderBreakdown
      };
    } else {
      // Option is already valid
      recalculatedTotal += option.votes;
      recalculatedMale += male;
      recalculatedFemale += female;
      recalculatedOther += other;
      
      return option;
    }
  });
  
  // Create fixed gender summary
  const fixedGenderSummary = {
    male: recalculatedMale,
    female: recalculatedFemale,
    other: recalculatedOther,
    total: recalculatedTotal
  };
  
  return {
    optionBreakdown: fixedOptions,
    genderSummary: fixedGenderSummary
  };
} 