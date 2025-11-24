import { UserLevel } from '@prisma/client';

export interface FeatureAccess {
  name: string;
  description: string;
  requiredLevel: UserLevel;
  platform: 'web' | 'app' | 'both';
}

export const sentimentFeatures: Record<string, FeatureAccess> = {
  // Basic Features (bronze)
  basicSentimentTracking: {
    name: 'Basic Sentiment Tracking',
    description: 'View basic sentiment evolution and counts',
    requiredLevel: 'bronze',
    platform: 'both'
  },
  basicTimeFilter: {
    name: 'Basic Time Filtering',
    description: 'Filter sentiments by basic time ranges',
    requiredLevel: 'bronze',
    platform: 'both'
  },
  basicLocationView: {
    name: 'Basic Location View',
    description: 'View basic location information for votes',
    requiredLevel: 'bronze',
    platform: 'both'
  },

  // Advanced Features (silver)
  advancedTimeFilter: {
    name: 'Advanced Time Filtering',
    description: 'Use custom date ranges and time periods',
    requiredLevel: 'silver',
    platform: 'both'
  },
  sentimentHotspots: {
    name: 'Sentiment Hotspots',
    description: 'View geographic sentiment hotspots',
    requiredLevel: 'silver',
    platform: 'both'
  },
  basicTrends: {
    name: 'Basic Trends',
    description: 'View basic sentiment trends over time',
    requiredLevel: 'silver',
    platform: 'both'
  },

  // Premium Features (gold)
  sentimentClusters: {
    name: 'Sentiment Clusters',
    description: 'View and analyze sentiment clusters',
    requiredLevel: 'gold',
    platform: 'both'
  },
  advancedTrends: {
    name: 'Advanced Trends',
    description: 'View detailed sentiment trends and patterns',
    requiredLevel: 'gold',
    platform: 'both'
  },
  sentimentCorrelations: {
    name: 'Sentiment Correlations',
    description: 'View correlations between sentiments and factors',
    requiredLevel: 'gold',
    platform: 'both'
  },
  exportData: {
    name: 'Export Data',
    description: 'Export sentiment data in various formats',
    requiredLevel: 'gold',
    platform: 'both'
  },

  // Admin Features (platinum)
  sentimentPrediction: {
    name: 'Sentiment Prediction',
    description: 'Access predictive analytics for sentiments',
    requiredLevel: 'platinum',
    platform: 'both'
  },
  advancedAnalytics: {
    name: 'Advanced Analytics',
    description: 'Access all advanced analytics features',
    requiredLevel: 'platinum',
    platform: 'both'
  },
  userBehaviorAnalysis: {
    name: 'User Behavior Analysis',
    description: 'Analyze detailed user behavior patterns',
    requiredLevel: 'platinum',
    platform: 'both'
  },
  adminControls: {
    name: 'Admin Controls',
    description: 'Access all admin controls and settings',
    requiredLevel: 'platinum',
    platform: 'both'
  }
};

export function hasAccessToFeature(
  userLevel: UserLevel,
  featureName: string
): boolean {
  const feature = sentimentFeatures[featureName];
  if (!feature) return false;

  const levelOrder = {
    bronze: 0,
    silver: 1,
    gold: 2,
    platinum: 3
  };

  return levelOrder[userLevel] >= levelOrder[feature.requiredLevel];
}

export function getAvailableFeatures(userLevel: UserLevel): FeatureAccess[] {
  return Object.values(sentimentFeatures).filter(feature =>
    hasAccessToFeature(userLevel, feature.name)
  );
}

export function getFeatureGroups(userLevel: UserLevel): Record<string, FeatureAccess[]> {
  const availableFeatures = getAvailableFeatures(userLevel);
  
  return {
    basic: availableFeatures.filter(f => f.requiredLevel === 'bronze'),
    advanced: availableFeatures.filter(f => f.requiredLevel === 'silver'),
    premium: availableFeatures.filter(f => f.requiredLevel === 'gold'),
    admin: availableFeatures.filter(f => f.requiredLevel === 'platinum')
  };
} 