import { prisma } from '@/lib/prisma';

const RATE_LIMITS = {
  free: { calls: 10, window: 60 }, // 10 calls per minute
  starter: { calls: 100, window: 60 }, // 100 calls per minute
  professional: { calls: 1000, window: 60 }, // 1000 calls per minute
  enterprise: { calls: 10000, window: 60 } // 10000 calls per minute
};

export async function rateLimit(apiKey: string, tier: string) {
  const limit = RATE_LIMITS[tier as keyof typeof RATE_LIMITS] || RATE_LIMITS.free;
  const windowStart = new Date(Date.now() - limit.window * 1000);

  try {
    // Check recent API calls - geniusApiUsage model not implemented yet
    const recentCalls = 0; // await prisma.geniusApiUsage.count({
    //   where: {
    //     apiKey,
    //     timestamp: { gte: windowStart }
    //   }
    // });

    if (recentCalls >= limit.calls) {
      return {
        success: false,
        resetTime: new Date(Date.now() + limit.window * 1000),
        message: `Rate limit exceeded. Maximum ${limit.calls} calls per ${limit.window} seconds.`
      };
    }

    return { 
      success: true,
      remaining: limit.calls - recentCalls
    };
  } catch (error) {
    console.error('TruDat GENIUS rate limiting error:', error);
    return { success: true }; // Fail open for reliability
  }
}

export async function checkMonthlyLimit(apiKey: string) {
  // geniusApiSubscription model not implemented yet
  return { success: true };
  // try {
  //   const subscription = await prisma.geniusApiSubscription.findUnique({
  //     where: { apiKey }
  //   });

  //   if (!subscription) {
  //     return { success: false, message: 'Subscription not found' };
  //   }

  //   // Check if monthly limit exceeded
  //   if (subscription.usedCalls >= subscription.monthlyCalls) {
  //     return { 
  //       success: false, 
  //       message: 'Monthly API call limit exceeded',
  //       resetDate: subscription.resetDate
  //     };
  //   }

  //   return { 
  //     success: true,
  //     remaining: subscription.monthlyCalls - subscription.usedCalls
  //   };
  // } catch (error) {
  //   console.error('TruDat GENIUS monthly limit check error:', error);
  //   return { success: true };
  // }
} 