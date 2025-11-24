import { prisma } from '@/lib/prisma';
import { FEATURE_FLAGS, DEFAULT_FEATURE_FLAGS, type FeatureFlag } from '@trudat/shared';

/**
 * Server-side feature flag checking - no client-side fetch needed
 * This eliminates the abort controller issues and provides better performance
 */
export async function getServerFeatureFlags(): Promise<Record<FeatureFlag, boolean>> {
  try {
    // Get all feature flags from database
    const dbFlags = await prisma.featureFlag.findMany({
      select: {
        name: true,
        isEnabled: true
      }
    });

    // Create a map of database flags
    const dbFlagsMap = new Map(dbFlags.map(flag => [flag.name, flag.isEnabled]));

    // Merge with default flags, prioritizing database values
    const featureFlags = { ...DEFAULT_FEATURE_FLAGS };
    
    // Override with database values if they exist
    Object.keys(FEATURE_FLAGS).forEach(flagKey => {
      const flagName = FEATURE_FLAGS[flagKey as keyof typeof FEATURE_FLAGS];
      if (dbFlagsMap.has(flagName)) {
        featureFlags[flagName] = dbFlagsMap.get(flagName)!;
      }
    });

    return featureFlags;
  } catch (error) {
    console.error('Error fetching server feature flags:', error);
    // Return defaults on error
    return DEFAULT_FEATURE_FLAGS;
  }
}

/**
 * Check if a specific feature is enabled (server-side)
 */
export async function isFeatureEnabled(flag: FeatureFlag): Promise<boolean> {
  const flags = await getServerFeatureFlags();
  return flags[flag] || false;
}

/**
 * Check if marketplace is enabled (server-side)
 */
export async function isMarketplaceEnabled(): Promise<boolean> {
  return await isFeatureEnabled(FEATURE_FLAGS.MARKETPLACE_ENABLED);
}

/**
 * Check if FindMe is enabled (server-side)
 */
// FindMe removed
export async function isFindMeEnabled(): Promise<boolean> {
  return false;
}

/**
 * Check if heat map visualization is enabled (server-side)
 */
export async function isHeatMapEnabled(): Promise<boolean> {
  return await isFeatureEnabled(FEATURE_FLAGS.HEAT_MAP_VISUALIZATION);
}

/**
 * Check if real-time analytics is enabled (server-side)
 */
export async function isRealTimeAnalyticsEnabled(): Promise<boolean> {
  return await isFeatureEnabled(FEATURE_FLAGS.REAL_TIME_ANALYTICS);
}
