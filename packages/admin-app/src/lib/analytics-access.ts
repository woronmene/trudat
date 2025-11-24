export interface AnalyticsAccess {
  standard: boolean;      // Standard Analytics (bar chart + TimeBar) - accessible to ALL users for ALL polls
  basic: boolean;         // Basic Analytics (Standard + HeatMap) - limited to poll creators (Silver+)
  advanced: boolean;      // Advanced Analytics (Basic + AA page) - limited to poll creators (Gold+)
  thirdParty: boolean;    // 3rd party anonymous polls - Platinum only
  keyDates: number;       // Number of key dates accessible on TimeBar
  maxDaysBack: number;    // How far back key dates can go
}

export const getAnalyticsAccess = (userLevel: string): AnalyticsAccess => {
  switch(userLevel.toLowerCase()) {
    case 'bronze':
      return {
        standard: true,      // Standard Analytics accessible to ALL users for ALL polls
        basic: false,        // No HeatMap access
        advanced: false,     // NO Advanced Analytics page access
        thirdParty: false,   // No 3rd party access
        keyDates: 1,         // Only 1 key date on TimeBar
        maxDaysBack: 7       // Only 7 days back
      };
    case 'silver':
      return {
        standard: true,      // Standard Analytics accessible to ALL users for ALL polls
        basic: true,         // Can access HeatMap of their own polls ONLY
        advanced: false,     // NO Advanced Analytics page access
        thirdParty: false,   // No 3rd party access
        keyDates: 5,         // 5 key dates on TimeBar
        maxDaysBack: 30      // 30 days back
      };
    case 'gold':
      return {
        standard: true,      // Standard Analytics accessible to ALL users for ALL polls
        basic: true,         // Can access HeatMap of their own polls ONLY
        advanced: true,      // Can access Advanced Analytics of their own polls ONLY
        thirdParty: false,   // No 3rd party access
        keyDates: 15,        // 15 key dates on TimeBar
        maxDaysBack: 90      // 90 days back
      };
    case 'platinum':
      return {
        standard: true,      // Standard Analytics accessible to ALL users for ALL polls
        basic: true,         // Can access HeatMap of their own polls + anonymous polls
        advanced: true,      // Can access Advanced Analytics of their own polls + anonymous polls
        thirdParty: true,    // Can access 3rd party anonymous polls
        keyDates: 50,        // 50 key dates on TimeBar
        maxDaysBack: 365     // 365 days back
      };
    default:
      // Default for non-logged in users
      return {
        standard: true,      // Standard Analytics accessible to ALL users for ALL polls
        basic: false,        // No HeatMap access
        advanced: false,     // NO Advanced Analytics page access
        thirdParty: false,   // No 3rd party access
        keyDates: 1,         // Only 1 key date on TimeBar
        maxDaysBack: 7       // Only 7 days back
      };
  }
};

export const canAccessStandardAnalytics = (userLevel?: string): boolean => {
  // Standard Analytics (poll details page) is accessible to ALL users for ALL polls
  return true;
};

export const canAccessBasicAnalytics = (userLevel: string, isPollCreator: boolean = false, isAnonymousPoll: boolean = false): boolean => {
  const access = getAnalyticsAccess(userLevel);
  
  // Bronze users cannot access HeatMap at all
  if (userLevel.toLowerCase() === 'bronze') return false;
  
  // Silver users can only access HeatMap of their own polls
  if (userLevel.toLowerCase() === 'silver') {
    return access.basic && isPollCreator;
  }
  
  // Gold users can only access HeatMap of their own polls
  if (userLevel.toLowerCase() === 'gold') {
  return access.basic && isPollCreator;
  }
  
  // Platinum users can access HeatMap of their own polls AND any anonymous polls
  // BUT NOT other users' non-anonymous polls
  if (userLevel.toLowerCase() === 'platinum') {
    return access.basic && (isPollCreator || isAnonymousPoll);
  }
  
  return false;
};

export const canAccessAdvancedAnalytics = (userLevel: string, isPollCreator: boolean = false, isAnonymousPoll: boolean = false): boolean => {
  const access = getAnalyticsAccess(userLevel);
  
  // Bronze and Silver users cannot access Advanced Analytics
  if (['bronze', 'silver'].includes(userLevel.toLowerCase())) {
    return false;
  }
  
  // Gold users can only access Advanced Analytics of their own polls
  if (userLevel.toLowerCase() === 'gold') {
  return access.advanced && isPollCreator;
  }
  
  // Platinum users can access Advanced Analytics of their own polls AND any anonymous polls
  // BUT NOT other users' non-anonymous polls
  if (userLevel.toLowerCase() === 'platinum') {
    return access.advanced && (isPollCreator || isAnonymousPoll);
  }
  
  return false;
};

export const canAccessThirdPartyAnalytics = (userLevel: string): boolean => {
  return getAnalyticsAccess(userLevel).thirdParty;
};

export const getKeyDatesAccess = (userLevel?: string): { keyDates: number; maxDaysBack: number } => {
  const access = getAnalyticsAccess(userLevel || 'default');
  return {
    keyDates: access.keyDates,
    maxDaysBack: access.maxDaysBack
  };
};

export const getAnalyticsAccessMessage = (userLevel: string, feature: 'basic' | 'advanced' | 'thirdParty'): string => {
  switch(feature) {
    case 'basic':
      if (userLevel.toLowerCase() === 'bronze') {
        return 'Upgrade to Silver to access HeatMap analytics';
      }
      if (userLevel.toLowerCase() === 'silver') {
        return 'HeatMap access is limited to your own polls. Upgrade to Platinum for anonymous poll access.';
      }
      if (userLevel.toLowerCase() === 'gold') {
      return 'HeatMap access is limited to your own polls. Upgrade to Platinum for anonymous poll access.';
      }
      return 'HeatMap access is available for your own polls and anonymous polls only.';
    case 'advanced':
      if (userLevel.toLowerCase() === 'bronze') {
        return 'Advanced Analytics access requires Gold subscription or higher.';
      }
      if (userLevel.toLowerCase() === 'silver') {
        return 'Advanced Analytics access requires Gold subscription or higher.';
      }
      if (userLevel.toLowerCase() === 'gold') {
        return 'Advanced Analytics access is limited to your own polls. Upgrade to Platinum for anonymous poll access.';
      }
      return 'Advanced Analytics access is available for your own polls and anonymous polls only.';
    case 'thirdParty':
      return '3rd party anonymous poll access requires Platinum subscription.';
    default:
      return 'Analytics access denied.';
  }
}; 