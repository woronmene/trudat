export enum userLevel {
  none = 0,
  bronze = 1,
  silver = 2,
  gold = 3,
  platinum = 4
}

export interface AccessLevelFeatures {
  timeRange: {
    days: number;
    description: string;
  };
  heatMapFeatures: {
    clustering: boolean;
    density: boolean;
    temporalAnalysis: boolean;
    aiAnalytics: boolean;
  };
  maxActivePolls: number;
  description: string;
}

export const ACCESS_LEVEL_FEATURES: Record<userLevel, AccessLevelFeatures> = {
  [userLevel.none]: {
    timeRange: {
      days: 0,
      description: 'Current data only'
    },
    heatMapFeatures: {
      clustering: false,
      density: false,
      temporalAnalysis: false,
      aiAnalytics: false
    },
    maxActivePolls: 0,
    description: 'Basic viewing access'
  },
  [userLevel.bronze]: {
    timeRange: {
      days: 1,
      description: 'Last 24 hours'
    },
    heatMapFeatures: {
      clustering: false,
      density: false,
      temporalAnalysis: false,
      aiAnalytics: false
    },
    maxActivePolls: 1,
    description: 'Basic access with essential features'
  },
  [userLevel.silver]: {
    timeRange: {
      days: 30,
      description: 'Last 30 days'
    },
    heatMapFeatures: {
      clustering: true,
      density: false,
      temporalAnalysis: false,
      aiAnalytics: false
    },
    maxActivePolls: 3,
    description: 'Enhanced access with basic clustering'
  },
  [userLevel.gold]: {
    timeRange: {
      days: 30,
      description: 'Last 30 days'
    },
    heatMapFeatures: {
      clustering: true,
      density: true,
      temporalAnalysis: true,
      aiAnalytics: false
    },
    maxActivePolls: 10,
    description: 'Premium access with advanced analytics'
  },
  [userLevel.platinum]: {
    timeRange: {
      days: 90,
      description: 'Last 90 days'
    },
    heatMapFeatures: {
      clustering: true,
      density: true,
      temporalAnalysis: true,
      aiAnalytics: true
    },
    maxActivePolls: 30,
    description: 'Ultimate access with AI-powered insights'
  }
};

export const getAccessLevelFeatures = (level: userLevel): AccessLevelFeatures => {
  return ACCESS_LEVEL_FEATURES[level] || ACCESS_LEVEL_FEATURES[userLevel.none];
};

export const hasFeatureAccess = (
  level: userLevel,
  feature: keyof AccessLevelFeatures['heatMapFeatures']
): boolean => {
  const features = getAccessLevelFeatures(level);
  return features.heatMapFeatures[feature];
};

export const getMaxActivePolls = (level: userLevel): number => {
  const features = getAccessLevelFeatures(level);
  return features.maxActivePolls;
};

export const getTimeRangeDays = (level: userLevel): number => {
  const features = getAccessLevelFeatures(level);
  return features.timeRange.days;
};

export const getTimeRangeDescription = (level: userLevel): string => {
  const features = getAccessLevelFeatures(level);
  return features.timeRange.description;
};

export const canAccessHistoricalData = (level: userLevel): boolean => {
  return level !== userLevel.none;
};

export const canCreatePolls = (level: userLevel): boolean => {
  return level !== userLevel.none;
};

export const canAccessHeatMap = (level: userLevel): boolean => {
  return level !== userLevel.none;
};

export const canAccessTimeBar = (level: userLevel): boolean => {
  return level !== userLevel.none;
};

export const canAccessAnalytics = (level: userLevel): boolean => {
  return level >= userLevel.gold;
};

export const canAccessAI = (level: userLevel): boolean => {
  return level === userLevel.platinum;
};

export const getLevelDescription = (level: userLevel): string => {
  const features = getAccessLevelFeatures(level);
  return features.description;
};

export const getNextLevel = (currentLevel: userLevel): userLevel | null => {
  const levels = Object.values(userLevel).filter(value => typeof value === 'number') as userLevel[];
  const currentIndex = levels.indexOf(currentLevel);
  return currentIndex < levels.length - 1 ? levels[currentIndex + 1] : null;
};

export const getPreviousLevel = (currentLevel: userLevel): userLevel | null => {
  const levels = Object.values(userLevel).filter(value => typeof value === 'number') as userLevel[];
  const currentIndex = levels.indexOf(currentLevel);
  return currentIndex > 0 ? levels[currentIndex - 1] : null;
};

export const getLevelName = (level: userLevel): string => {
  return userLevel[level].toLowerCase();
};

export const isLevelUpgradeAvailable = (currentLevel: userLevel): boolean => {
  return getNextLevel(currentLevel) !== null;
}; 