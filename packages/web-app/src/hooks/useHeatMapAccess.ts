import { useAuth } from './useAuth';
import { useState, useEffect } from 'react';

interface HeatMapUsage {
  callsRemaining: number;
  lastReset: Date;
  totalCalls: number;
  monthlyQuota: number;
}

interface SubscriptionQuota {
  GOLD: number;
  PLATINUM: number;
}

// Default quotas (can be overridden by admin settings)
const DEFAULT_QUOTAS: SubscriptionQuota = {
  GOLD: 600,    // 600 API calls per month
  PLATINUM: 1200 // 1200 API calls per month
};

export const useHeatMapAccess = () => {
  const { user } = useAuth();
  const [usage, setUsage] = useState<HeatMapUsage>({
    callsRemaining: 0,
    lastReset: new Date(),
    totalCalls: 0,
    monthlyQuota: 0
  });

  // Fetch quota settings from public API (admin routes moved to admin app)
  const fetchQuotaSettings = async () => {
    try {
      // For now, return default quotas since admin routes were moved
      return {
        maxRequestsPerDay: 100,
        maxRequestsPerHour: 20
      };
    } catch (error) {
      console.error('Failed to fetch quota settings:', error);
    }
    return DEFAULT_QUOTAS;
  };

  // Check if user has access to HeatMap
  const hasAccess = () => {
    if (!user) return false;
    return ['SILVER', 'GOLD', 'PLATINUM'].includes(user.subscriptionLevel);
  };

  // Get monthly quota based on subscription
  const getMonthlyQuota = async () => {
    if (!user) return 0;
    const quotas = await fetchQuotaSettings();
    return quotas[user.subscriptionLevel as keyof SubscriptionQuota] || 0;
  };

  // Check if user has remaining calls
  const hasRemainingCalls = () => {
    return usage.callsRemaining > 0;
  };

  // Record a HeatMap API call
  const recordCall = async () => {
    if (!user) return;

    const now = new Date();
    const lastReset = new Date(usage.lastReset);
    
    // Check if we're in a new month
    if (now.getMonth() !== lastReset.getMonth() || now.getFullYear() !== lastReset.getFullYear()) {
      setUsage(prev => ({
        ...prev,
        callsRemaining: prev.monthlyQuota,
        lastReset: now,
        totalCalls: 1
      }));
    } else {
      setUsage(prev => ({
        ...prev,
        callsRemaining: prev.callsRemaining - 1,
        totalCalls: prev.totalCalls + 1
      }));
    }

    // Record usage in database
    try {
      await fetch('/api/heatmap/record-usage', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: user.id,
          subscriptionLevel: user.subscriptionLevel
        })
      });
    } catch (error) {
      console.error('Failed to record usage:', error);
    }
  };

  // Initialize usage on mount
  useEffect(() => {
    const initializeUsage = async () => {
      if (hasAccess()) {
        const quota = await getMonthlyQuota();
        setUsage({
          callsRemaining: quota,
          lastReset: new Date(),
          totalCalls: 0,
          monthlyQuota: quota
        });
      }
    };
    initializeUsage();
  }, [user]);

  // Get days remaining in current month
  const getDaysRemaining = () => {
    const now = new Date();
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return lastDay.getDate() - now.getDate();
  };

  return {
    hasAccess,
    hasRemainingCalls,
    recordCall,
    usage,
    daysRemaining: getDaysRemaining()
  };
}; 