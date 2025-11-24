/**
 * System-critical feature flags that cannot be deleted
 * These are core platform features that should only be enabled/disabled
 */

export const SYSTEM_FEATURE_FLAGS = [
  // Core Platform Features
  'MARKETPLACE_ENABLED',
  'SUBSCRIPTION_SYSTEM',
  'REAL_TIME_ANALYTICS',
  
  // Essential Analytics
  'HEAT_MAP_VISUALIZATION',
  'USER_BEHAVIOR_ANALYTICS',
  
  // Core Translation Features
  'TRANSLATION_CACHE_ENABLED',
  'TRANSLATION_QUALITY_SCORE',
  
  // Essential AI Features
  'BOT_DETECTION',
  'CONTENT_MODERATION',
] as const;

export type SystemFeatureFlag = typeof SYSTEM_FEATURE_FLAGS[number];

/**
 * Check if a feature flag is a system-critical flag
 */
export function isSystemFeatureFlag(flagName: string): boolean {
  return SYSTEM_FEATURE_FLAGS.includes(flagName as SystemFeatureFlag);
}

/**
 * Get the list of system feature flags
 */
export function getSystemFeatureFlags(): readonly string[] {
  return SYSTEM_FEATURE_FLAGS;
}
