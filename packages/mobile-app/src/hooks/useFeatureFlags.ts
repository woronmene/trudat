import { useState, useEffect, useRef } from 'react';
import { FEATURE_FLAGS, DEFAULT_FEATURE_FLAGS, type FeatureFlag } from '@trudat/shared';

export function useFeatureFlags() {
  const [featureFlags, setFeatureFlags] = useState<Record<FeatureFlag, boolean>>(DEFAULT_FEATURE_FLAGS);
  const [loading, setLoading] = useState(true);
  const isMountedRef = useRef(true);

  useEffect(() => {
    const fetchFeatureFlags = async () => {
      try {
        const response = await fetch('/api/public/feature-flags');
        if (!response.ok) {
          throw new Error(`Failed to fetch feature flags: ${response.status}`);
        }

        const data = await response.json() as Record<string, { enabled?: boolean; isEnabled?: boolean }>;

        // Normalize response: { [name]: { enabled | isEnabled } }
        const resolved: Record<FeatureFlag, boolean> = { ...DEFAULT_FEATURE_FLAGS };

        Object.keys(data).forEach((key) => {
          const value = data[key];
          const enabled = (value as any)?.enabled ?? (value as any)?.isEnabled ?? false;
          // Only map known flags
          if (key in FEATURE_FLAGS) {
            // key may be name like 'MARKETPLACE_ENABLED' or value may be FeatureFlag; handle both
            const maybeFlag = (FEATURE_FLAGS as any)[key] as FeatureFlag | undefined;
            if (maybeFlag) {
              resolved[maybeFlag] = Boolean(enabled);
            }
          }
        });

        // Only update state if component is still mounted
        if (isMountedRef.current) {
          setFeatureFlags(resolved);
          console.log('Mobile feature flags loaded:', resolved);
        }
      } catch (error) {
        if (error.name !== 'AbortError' && isMountedRef.current) {
          console.error('Error loading mobile feature flags:', error);
          // Fallback to defaults on error
          setFeatureFlags(DEFAULT_FEATURE_FLAGS);
        }
      } finally {
        if (isMountedRef.current) {
          setLoading(false);
        }
      }
    };

    fetchFeatureFlags();

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const isFeatureEnabled = (flag: FeatureFlag): boolean => {
    return featureFlags[flag] || false;
  };

  const updateFeatureFlag = (flag: FeatureFlag, enabled: boolean) => {
    setFeatureFlags(prev => ({
      ...prev,
      [flag]: enabled
    }));
  };

  return {
    featureFlags,
    isFeatureEnabled,
    updateFeatureFlag,
    loading
  };
}

// Convenience hook for Marketplace feature
export function useMarketplaceFeature() {
  const { isFeatureEnabled } = useFeatureFlags();
  
  return {
    isEnabled: isFeatureEnabled(FEATURE_FLAGS.MARKETPLACE_ENABLED),
    isAdminOnly: isFeatureEnabled(FEATURE_FLAGS.MARKETPLACE_ADMIN_ONLY),
  };
} 