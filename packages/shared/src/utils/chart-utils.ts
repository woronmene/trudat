/**
 * Shared chart utility functions for consistent scaling across all platforms
 * 
 * CHART SCALING APPROACH (Following Manual Specification):
 * 
 * Each poll gets its own appropriate scale based on its participation levels.
 * The scale is calculated as: 105% of the largest unique voter count, then rounded off.
 * 
 * Key principles:
 * 1. Each poll has its own scale based on its maximum unique voter count
 * 2. The scale is 105% (1.05 × max unique voters) of the largest unique voter count
 * 3. The result is rounded to nearest 10, 100, 1000, etc. based on magnitude
 * 4. The scale remains consistent across all key dates and time periods for a given poll
 * 5. Different polls can have different scales based on their participation levels
 * 6. For filtered polls, use the maximum unique voters in the filtered data
 * 
 * This ensures:
 * - Visual comparison is possible within each poll across different dates
 * - Each poll's scale is appropriate for its participation level
 * - Follows the manual specification exactly
 * - No more one-size-fits-all scaling that doesn't work for different polls
 * - Filtered polls use appropriate scale based on filtered unique voter counts
 */

/**
 * Find V (highest option value) for a specific filter
 * V is the highest value across all markers for the current filter, accounting for new votes
 * 
 * @param poll - The poll data containing markers and current options
 * @param currentFilter - The filter currently being viewed (e.g., 'defaultFilter', 'NIG_inc', etc.)
 * @returns V (the highest option value for this filter)
 */
export const findVForFilter = (poll: any, currentFilter: string): number => {
  if (!poll || !poll.markers) {
    console.log('⚠️ findVForFilter: No poll or markers data');
    return 1; // Default fallback
  }

  // Get markers for the current filter
  const filterMarkers = poll.markers[currentFilter];
  if (!filterMarkers || !filterMarkers.milestones) {
    console.log(`⚠️ findVForFilter: No markers found for filter: ${currentFilter}`);
    return 1; // Default fallback
  }

  // Find the highest option value across all markers for this filter
  let maxValueFromMarkers = 0;
  
  filterMarkers.milestones.forEach((marker: any) => {
    if (marker.data && marker.data.options) {
      marker.data.options.forEach((option: any) => {
        const votes = option.votes || option.uniqueVotes || 0;
        if (votes > maxValueFromMarkers) {
          maxValueFromMarkers = votes;
        }
      });
    }
  });

  // Also check current poll options for any new votes that might have increased V
  let maxValueFromCurrentOptions = 0;
  if (poll.options && poll.options.length > 0) {
    poll.options.forEach((option: any) => {
      const votes = option.votes || option._count?.votes || 0;
      if (votes > maxValueFromCurrentOptions) {
        maxValueFromCurrentOptions = votes;
      }
    });
  }

  // V is the higher of the two values (markers vs current options)
  const V = Math.max(maxValueFromMarkers, maxValueFromCurrentOptions, 1);

  console.log('🔍 findVForFilter Debug:', {
    pollId: poll.id,
    pollTitle: poll.title,
    currentFilter,
    maxValueFromMarkers,
    maxValueFromCurrentOptions,
    V,
    markersCount: filterMarkers.milestones.length
  });

  return V;
};

/**
 * Find V (highest option value) from the current page data being rendered
 * This is the correct approach since the page data already has the correct filter applied
 * 
 * @param currentData - The data currently being displayed on the page (already filtered)
 * @returns V (the highest option value in the current filtered data)
 */
export const findVFromCurrentData = (currentData: any): number => {
  if (!currentData || !currentData.options || !Array.isArray(currentData.options)) {
    console.log('⚠️ findVFromCurrentData: No valid options data');
    return 1; // Default fallback
  }

  // Find the highest vote count from the current filtered data
  const maxVotes = Math.max(...currentData.options.map((option: any) => {
    const votes = option.votes || option.uniqueVotes || option._count?.votes || 0;
    return votes;
  }), 1);

  console.log('🔍 findVFromCurrentData Debug:', {
    optionsCount: currentData.options.length,
    optionVotes: currentData.options.map((opt: any) => ({
      text: opt.text,
      votes: opt.votes || opt.uniqueVotes || opt._count?.votes || 0
    })),
    V: maxVotes
  });

  return maxVotes;
};

/**
 * Calculate optimal chart scale for a specific filter
 * Uses V (highest option value for the filter) to calculate 1.05 × V
 * 
 * @param poll - The poll data
 * @param currentFilter - The filter currently being viewed
 * @returns The optimal scale for this filter
 */
export const calculateOptimalScaleForFilter = (poll: any, currentFilter: string): number => {
  const V = findVForFilter(poll, currentFilter);
  return calculateOptimalScale(V);
};

/**
 * Calculate optimal chart scale from current page data
 * Uses V (highest option value in current filtered data) to calculate 1.05 × V
 * 
 * @param currentData - The data currently being displayed on the page
 * @returns The optimal scale for the current filtered data
 */
export const calculateOptimalScaleFromCurrentData = (currentData: any): number => {
  const V = findVFromCurrentData(currentData);
  return calculateOptimalScale(V);
};

/**
 * Calculate consistent chart scale from all TimeBar markers
 * This ensures the chart scale remains the same throughout the timeline
 * by using the highest option value across all markers
 * 
 * @param timeBarMarkers - Array of markers from the TimeBar
 * @param currentData - Current data being displayed (fallback if no markers)
 * @returns The consistent scale for all charts in the timeline
 */
export const calculateConsistentScaleFromTimeBarMarkers = (timeBarMarkers: any[], currentData: any): number => {
  let maxValueAcrossAllMarkers = 0;
  
  // Find the highest option value across all markers
  timeBarMarkers.forEach(marker => {
    if (marker.analytics && marker.analytics.options) {
      marker.analytics.options.forEach((option: any) => {
        const votes = option.votes || option.uniqueVotes || 0;
        if (votes > maxValueAcrossAllMarkers) {
          maxValueAcrossAllMarkers = votes;
        }
      });
    }
  });
  
  // Also check current data for any new votes that might have increased the max
  if (currentData && currentData.options) {
    currentData.options.forEach((option: any) => {
      const votes = option.votes || option.uniqueVotes || 0;
      if (votes > maxValueAcrossAllMarkers) {
        maxValueAcrossAllMarkers = votes;
      }
    });
  }
  
  // If no markers or current data, use a default value
  if (maxValueAcrossAllMarkers === 0) {
    maxValueAcrossAllMarkers = 1;
  }
  
  console.log('🔧 calculateConsistentScaleFromTimeBarMarkers:', {
    markersCount: timeBarMarkers.length,
    maxValueAcrossAllMarkers,
    scale: calculateOptimalScale(maxValueAcrossAllMarkers)
  });
  
  return calculateOptimalScale(maxValueAcrossAllMarkers);
};

/**
 * Test function to verify scale calculation
 * This helps debug issues with the rounding logic
 */
export const testScaleCalculation = (maxValue: number): void => {
  console.log('🧪 Testing scale calculation for:', maxValue);
  const result = calculateOptimalScale(maxValue);
  const scaleValue = maxValue * 1.05;
  
  let expectedRange, expectedResult;
  if (scaleValue < 100) {
    expectedRange = '< 100';
    expectedResult = Math.ceil(scaleValue / 10) * 10;
  } else if (scaleValue < 9900) {
    expectedRange = '100-9900';
    expectedResult = Math.ceil(scaleValue / 100) * 100;
  } else if (scaleValue < 999000) {
    expectedRange = '9900-999000';
    expectedResult = Math.ceil(scaleValue / 1000) * 1000;
  } else {
    expectedRange = '>= 999000';
    expectedResult = Math.ceil(scaleValue / 10000) * 10000;
  }
  
  console.log('🧪 Expected calculation:', {
    input: maxValue,
    times105Percent: scaleValue,
    expectedRange,
    expectedResult,
    actualResult: result
  });
};

/**
 * Calculate optimal chart scale using Option 2: 1.05 × max unique voters, then rounded
 * This ensures consistent scaling across all charts for a poll
 */
export const calculateOptimalScale = (maxValue: number): number => {
  const scaleValue = maxValue * 1.05;
  
  // Debug: Log the calculation steps
  console.log('🔧 calculateOptimalScale Debug:', {
    input: maxValue,
    times105Percent: scaleValue,
    scaleValue,
    range: scaleValue < 100 ? '< 100' : 
           scaleValue < 9900 ? '100-9900' : 
           scaleValue < 999000 ? '9900-999000' : 
           '>= 999000'
  });
  
  // Round to nearest 10, 100, 1000, or 10,000 based on magnitude
  if (scaleValue < 100) {
    const result = Math.ceil(scaleValue / 10) * 10;
    console.log('🔧 Rounding to nearest 10:', { scaleValue, divided: scaleValue / 10, ceiled: Math.ceil(scaleValue / 10), result });
    return result;
  } else if (scaleValue < 9900) {
    const result = Math.ceil(scaleValue / 100) * 100;
    console.log('🔧 Rounding to nearest 100:', { scaleValue, divided: scaleValue / 100, ceiled: Math.ceil(scaleValue / 100), result });
    return result;
  } else if (scaleValue < 999000) {
    const result = Math.ceil(scaleValue / 1000) * 1000;
    console.log('🔧 Rounding to nearest 1000:', { scaleValue, divided: scaleValue / 1000, ceiled: Math.ceil(scaleValue / 1000), result });
    return result;
  } else {
    const result = Math.ceil(scaleValue / 10000) * 10000;
    console.log('🔧 Rounding to nearest 10000:', { scaleValue, divided: scaleValue / 10000, ceiled: Math.ceil(scaleValue / 10000), result });
    return result;
  }
};

/**
 * Get consistent chart scale for all charts of a poll
 * This ensures visual comparison is possible across different key dates
 */
export const getConsistentChartScale = (pollData: any, _selectedDate: Date | null): number => {
  if (!pollData || !pollData.options) {
    return 100; // Default fallback
  }

  // Get unique voter counts from poll options
  const uniqueVoterCounts = pollData.options.map((option: any) => 
    option.votes || (option as any)._count?.votes || 0
  );
  
  const maxUniqueVoters = Math.max(...uniqueVoterCounts, 1); // Ensure at least 1 to avoid division by zero
  return calculateOptimalScale(maxUniqueVoters);
};

/**
 * Get baseline scale for a poll that won't change between data updates
 * This is used to ensure all charts for a poll use the same scale
 * The scale is based on the option with the highest unique voters (current state)
 */
export const getBaselineChartScale = (pollData: any): number => {
  if (!pollData || !pollData.options) {
    console.log('⚠️ getBaselineChartScale: No poll data or options');
    return 100; // Default fallback
  }

  // Use the maximum unique voter count from the poll's current state
  // This ensures consistent scaling across all key dates and time periods
  const uniqueVoterCounts = pollData.options.map((option: any) => {
    // Try multiple possible unique voter count properties
    const uniqueVoterCount = option.votes || 
                            option.uniqueVotes || 
                            option.totalVotes ||
                            (option as any)._count?.votes || 
                            (option as any)._count?.uniqueVotes ||
                            (option as any)._count?.totalVotes ||
                            0;
    return uniqueVoterCount;
  });
  
  const maxUniqueVoters = Math.max(...uniqueVoterCounts, 1);
  const scale = calculateOptimalScale(maxUniqueVoters);
  
  // Only log if there are actual unique voters, otherwise it's expected for new polls
  if (maxUniqueVoters > 1) {
    console.log('🔧 getBaselineChartScale:', {
      pollId: pollData.id,
      pollTitle: pollData.title,
      maxUniqueVoters,
      scale,
      uniqueVoterCounts
    });
  } else {
    console.log('🔧 getBaselineChartScale: New poll or no unique voters yet', {
      pollId: pollData.id,
      pollTitle: pollData.title,
      maxUniqueVoters,
      scale
    });
  }
  
  return scale;
};

/**
 * Get the current poll's maximum unique voter count for consistent scaling
 * This function ensures that the scale is always based on the current state,
 * not historical data, so charts remain consistent across all key dates
 */
export const getCurrentPollMaxUniqueVoters = (pollData: any): number => {
  if (!pollData || !pollData.options) {
    return 1; // Default fallback
  }

  // Always use the current unique voter counts, not historical data
  const uniqueVoterCounts = pollData.options.map((option: any) => 
    option.votes || (option as any)._count?.votes || 0
  );
  
  return Math.max(...uniqueVoterCounts, 1);
}; 