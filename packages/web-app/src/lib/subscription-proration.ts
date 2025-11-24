import prisma from '@/lib/prisma';

export interface ProrationCalculation {
  currentTier: string;
  newTier: string;
  currentPrice: number;
  newPrice: number;
  currentStartDate: Date;
  currentEndDate: Date;
  upgradeDate: Date;
  totalDays: number;
  usedDays: number;
  unusedDays: number;
  dailyRate: number;
  newDailyRate: number;
  credit: number;
  newCharge: number;
  netCharge: number;
  prorationType: 'upgrade' | 'downgrade';
}

export interface SubscriptionTier {
  name: string;
  price: number;
  duration: number; // in months
  features: string[];
}

// Subscription tier definitions
export const SUBSCRIPTION_TIERS: Record<string, SubscriptionTier> = {
  bronze: {
    name: 'Bronze',
    price: 0,
    duration: 1,
    features: ['Basic features', 'Ads shown']
  },
  silver: {
    name: 'Silver',
    price: 9.99,
    duration: 1,
    features: ['Geo data access', 'Extended analytics', 'No ads']
  },
  gold: {
    name: 'Gold',
    price: 19.99,
    duration: 1,
    features: ['Sharing capabilities', 'Advanced analytics', 'Priority support']
  },
  platinum: {
    name: 'Platinum',
    price: 29.99,
    duration: 1,
    features: ['Admin features', 'Unlimited access', 'Dedicated support']
  }
};

/**
 * Calculate proration for subscription changes
 */
export function calculateProration(
  currentTier: string,
  newTier: string,
  currentStartDate: Date,
  currentEndDate: Date,
  upgradeDate: Date = new Date()
): ProrationCalculation {
  const currentTierData = SUBSCRIPTION_TIERS[currentTier.toLowerCase()];
  const newTierData = SUBSCRIPTION_TIERS[newTier.toLowerCase()];

  if (!currentTierData || !newTierData) {
    throw new Error(`Invalid tier: ${currentTier} or ${newTier}`);
  }

  const currentPrice = currentTierData.price;
  const newPrice = newTierData.price;

  // Calculate total days in current subscription period
  const totalDays = Math.ceil(
    (currentEndDate.getTime() - currentStartDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  // Calculate used days (from start to upgrade date)
  const usedDays = Math.ceil(
    (upgradeDate.getTime() - currentStartDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  // Calculate unused days
  const unusedDays = Math.max(0, totalDays - usedDays);

  // Calculate daily rates
  const dailyRate = currentPrice / totalDays;
  const newDailyRate = newPrice / totalDays;

  // Calculate credit for unused portion of current subscription
  const credit = dailyRate * unusedDays;

  // Calculate charge for new subscription for remaining days
  const newCharge = newDailyRate * unusedDays;

  // Calculate net charge (new charge minus credit)
  const netCharge = Math.max(0, newCharge - credit);

  // Determine if this is an upgrade or downgrade
  const prorationType = newPrice > currentPrice ? 'upgrade' : 'downgrade';

  return {
    currentTier,
    newTier,
    currentPrice,
    newPrice,
    currentStartDate,
    currentEndDate,
    upgradeDate,
    totalDays,
    usedDays,
    unusedDays,
    dailyRate,
    newDailyRate,
    credit,
    newCharge,
    netCharge,
    prorationType
  };
}

/**
 * Process subscription upgrade with proration
 */
export async function processSubscriptionUpgrade(
  userId: string,
  newTier: string,
  paymentMethodId?: string,
  autoDeactivatePolls: boolean = false
): Promise<{
  success: boolean;
  proration: ProrationCalculation;
  stripeInvoiceId?: string;
  error?: string;
  downgradeValidation?: any;
}> {
  try {
    // Get current subscription
    const currentSubscription = await prisma.userSubscription.findFirst({
      where: {
        userId,
        isActive: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    if (!currentSubscription) {
      // New subscription - no proration needed
      const newSubscription = await createNewSubscription(userId, newTier, paymentMethodId);
      return {
        success: true,
        proration: {
          currentTier: 'none',
          newTier,
          currentPrice: 0,
          newPrice: SUBSCRIPTION_TIERS[newTier.toLowerCase()].price,
          currentStartDate: new Date(),
          currentEndDate: new Date(),
          upgradeDate: new Date(),
          totalDays: 0,
          usedDays: 0,
          unusedDays: 0,
          dailyRate: 0,
          newDailyRate: 0,
          credit: 0,
          newCharge: 0,
          netCharge: SUBSCRIPTION_TIERS[newTier.toLowerCase()].price,
          prorationType: 'upgrade'
        },
        stripeInvoiceId: newSubscription.stripeInvoiceId
      };
    }

    // Check if this is a downgrade using tier order instead of price (more robust)
    const TIER_ORDER = ['bronze', 'silver', 'gold', 'platinum'] as const;
    const currentRank = TIER_ORDER.indexOf(currentSubscription.tierName.toLowerCase() as any);
    const newRank = TIER_ORDER.indexOf(newTier.toLowerCase() as any);
    const isDowngrade = newRank < currentRank;
    
    if (isDowngrade) {
      // Block mid-cycle downgrades for yearly subscriptions
      const termDays = Math.ceil(
        (currentSubscription.endDate.getTime() - currentSubscription.startDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      const isYearly = termDays >= 330; // treat ~11+ months as yearly
      if (isYearly) {
        return {
          success: false,
          proration: {
            currentTier: currentSubscription.tierName,
            newTier,
            currentPrice: SUBSCRIPTION_TIERS[currentSubscription.tierName.toLowerCase()].price,
            newPrice: SUBSCRIPTION_TIERS[newTier.toLowerCase()].price,
            currentStartDate: currentSubscription.startDate,
            currentEndDate: currentSubscription.endDate,
            upgradeDate: new Date(),
            totalDays: 0,
            usedDays: 0,
            unusedDays: 0,
            dailyRate: 0,
            newDailyRate: 0,
            credit: 0,
            newCharge: 0,
            netCharge: 0,
            prorationType: 'downgrade'
          },
          error: 'You are on a yearly plan and cannot downgrade mid-cycle. You may schedule a downgrade at renewal.'
        };
      }

      // Validate downgrade and check for excess active polls
      const downgradeValidation = await validateSubscriptionDowngrade(userId, newTier);
      
      if (!downgradeValidation.canDowngrade) {
        return {
          success: false,
          proration: {
            currentTier: currentSubscription.tierName,
            newTier,
            currentPrice: SUBSCRIPTION_TIERS[currentSubscription.tierName.toLowerCase()].price,
            newPrice: SUBSCRIPTION_TIERS[newTier.toLowerCase()].price,
            currentStartDate: currentSubscription.startDate,
            currentEndDate: currentSubscription.endDate,
            upgradeDate: new Date(),
            totalDays: 0,
            usedDays: 0,
            unusedDays: 0,
            dailyRate: 0,
            newDailyRate: 0,
            credit: 0,
            newCharge: 0,
            netCharge: 0,
            prorationType: 'downgrade'
          },
          error: `Cannot downgrade: You have ${downgradeValidation.currentActivePolls} active polls but your new tier only allows ${downgradeValidation.newTierLimit}. Please deactivate ${downgradeValidation.excessPolls} polls first.`,
          downgradeValidation
        };
      }

      // If auto-deactivate is requested and there are excess polls, handle them
      if (autoDeactivatePolls && downgradeValidation.excessPolls > 0) {
        const deactivationResult = await autoDeactivateExcessPolls(userId, newTier);
        if (!deactivationResult.success) {
          return {
            success: false,
            proration: {
              currentTier: currentSubscription.tierName,
              newTier,
              currentPrice: SUBSCRIPTION_TIERS[currentSubscription.tierName.toLowerCase()].price,
              newPrice: SUBSCRIPTION_TIERS[newTier.toLowerCase()].price,
              currentStartDate: currentSubscription.startDate,
              currentEndDate: currentSubscription.endDate,
              upgradeDate: new Date(),
              totalDays: 0,
              usedDays: 0,
              unusedDays: 0,
              dailyRate: 0,
              newDailyRate: 0,
              credit: 0,
              newCharge: 0,
              netCharge: 0,
              prorationType: 'downgrade'
            },
            error: 'Failed to auto-deactivate excess polls'
          };
        }
      }
    }

    // Calculate proration
    const proration = calculateProration(
      currentSubscription.tierName,
      newTier,
      currentSubscription.startDate,
      currentSubscription.endDate,
      new Date()
    );

    // If net charge is 0 (downgrade or same tier), just update the subscription
    if (proration.netCharge === 0) {
      await updateSubscriptionTier(userId, newTier, currentSubscription.endDate);
      return {
        success: true,
        proration
      };
    }

    // Process payment for upgrade
    const stripeInvoiceId = await processProratedPayment(userId, proration, paymentMethodId);

    // Update subscription
    await updateSubscriptionTier(userId, newTier, currentSubscription.endDate);

    // Note: Poll reactivation requires admin approval - no automatic reactivation
    // Users can request poll reactivation through support, which admins can approve

    return {
      success: true,
      proration,
      stripeInvoiceId
    };

  } catch (error) {
    console.error('Error processing subscription upgrade:', error);
    return {
      success: false,
      proration: {} as ProrationCalculation,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Create new subscription (no proration)
 */
async function createNewSubscription(
  userId: string,
  tierName: string,
  paymentMethodId?: string
): Promise<{ stripeInvoiceId?: string }> {
  const tierData = SUBSCRIPTION_TIERS[tierName.toLowerCase()];
  const startDate = new Date();
  const endDate = new Date();
  endDate.setMonth(endDate.getMonth() + tierData.duration);

  // Create subscription record
  await prisma.userSubscription.create({
    data: {
      userId,
      tierName: tierName.toLowerCase(),
      isActive: true,
      startDate,
      endDate,
      autoRenew: true,
      amount: tierData.price,
      currency: 'USD'
    }
  });

  // Update user level
  await prisma.user.update({
    where: { id: userId },
    data: { userLevel: tierName.toLowerCase() }
  });

  // Process payment if needed
  if (tierData.price > 0 && paymentMethodId) {
    // TODO: Integrate with Stripe for payment processing
    return { stripeInvoiceId: 'stripe_invoice_id_placeholder' };
  }

  return {};
}

/**
 * Update subscription tier
 */
async function updateSubscriptionTier(
  userId: string,
  newTier: string,
  endDate: Date
): Promise<void> {
  // Deactivate current subscription
  await prisma.userSubscription.updateMany({
    where: {
      userId,
      isActive: true
    },
    data: {
      isActive: false
    }
  });

  // Create new subscription starting from now
  const startDate = new Date();
  const tierData = SUBSCRIPTION_TIERS[newTier.toLowerCase()];
  const newEndDate = new Date(endDate); // Keep the same end date

  await prisma.userSubscription.create({
    data: {
      userId,
      tierName: newTier.toLowerCase(),
      isActive: true,
      startDate,
      endDate: newEndDate,
      autoRenew: true,
      amount: tierData.price,
      currency: 'USD'
    }
  });

  // Update user level
  await prisma.user.update({
    where: { id: userId },
    data: { userLevel: newTier.toLowerCase() }
  });
}

/**
 * Process prorated payment
 */
async function processProratedPayment(
  userId: string,
  proration: ProrationCalculation,
  paymentMethodId?: string
): Promise<string> {
  // TODO: Integrate with Stripe for actual payment processing
  // This is a placeholder implementation
  
  console.log('Processing prorated payment:', {
    userId,
    netCharge: proration.netCharge,
    credit: proration.credit,
    newCharge: proration.newCharge
  });

  // For now, return a placeholder invoice ID
  return `stripe_invoice_${Date.now()}`;
}

/**
 * Get subscription summary for user
 */
export async function getSubscriptionSummary(userId: string) {
  const subscription = await prisma.userSubscription.findFirst({
    where: {
      userId,
      isActive: true
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  if (!subscription) {
    return {
      currentTier: 'bronze',
      isActive: false,
      daysRemaining: 0,
      canUpgrade: true,
      canDowngrade: false
    };
  }

  const now = new Date();
  const daysRemaining = Math.ceil(
    (subscription.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );

  return {
    currentTier: subscription.tierName,
    isActive: subscription.isActive,
    startDate: subscription.startDate,
    endDate: subscription.endDate,
    daysRemaining,
    canUpgrade: subscription.tierName !== 'platinum',
    canDowngrade: subscription.tierName !== 'bronze',
    autoRenew: subscription.autoRenew
  };
}

/**
 * Validate subscription downgrade and check for excess active polls
 */
export async function validateSubscriptionDowngrade(
  userId: string,
  newTier: string
): Promise<{
  canDowngrade: boolean;
  currentActivePolls: number;
  newTierLimit: number;
  excessPolls: number;
  activePolls: Array<{
    id: string;
    title: string;
    userPollNumber: string;
    createdAt: Date;
    voteCount: number;
  }>;
  error?: string;
  isAtEndOfPeriod?: boolean;
  daysUntilRenewal?: number;
}> {
  try {
    // Get current subscription to check if user is at end of period
    const currentSubscription = await prisma.userSubscription.findFirst({
      where: {
        userId,
        isActive: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Check if user is at the end of their subscription period (within 7 days of renewal)
    let isAtEndOfPeriod = false;
    let daysUntilRenewal = 0;
    
    if (currentSubscription) {
      const now = new Date();
      const endDate = new Date(currentSubscription.endDate);
      const timeUntilRenewal = endDate.getTime() - now.getTime();
      daysUntilRenewal = Math.ceil(timeUntilRenewal / (1000 * 60 * 60 * 24));
      
      // Allow downgrade if within 7 days of renewal (end of period)
      isAtEndOfPeriod = daysUntilRenewal <= 7;
    }

    // Get current user and their active polls
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        userLevel: true,
        polls: {
          where: { status: 'live' },
          select: {
            id: true,
            title: true,
            userPollNumber: true,
            createdAt: true,
            _count: {
              select: { votes: true }
            }
          },
          orderBy: { createdAt: 'asc' } // Oldest first
        }
      }
    });

    if (!user) {
      return {
        canDowngrade: false,
        currentActivePolls: 0,
        newTierLimit: 0,
        excessPolls: 0,
        activePolls: [],
        error: 'User not found',
        isAtEndOfPeriod,
        daysUntilRenewal
      };
    }

    // Get new tier limit
    const newTierLimit = getMaxActivePollsForTier(newTier);
    const currentActivePolls = user.polls.length;
    const excessPolls = Math.max(0, currentActivePolls - newTierLimit);

    // Format active polls data
    const activePolls = user.polls.map(poll => ({
      id: poll.id,
      title: poll.title,
      userPollNumber: poll.userPollNumber,
      createdAt: poll.createdAt,
      voteCount: poll._count.votes
    }));

    // NEW RULE: Users can only downgrade at the end of their subscription period
    if (!isAtEndOfPeriod) {
      return {
        canDowngrade: false,
        currentActivePolls,
        newTierLimit,
        excessPolls,
        activePolls,
        error: `You can only downgrade at the end of your subscription period. Your subscription renews in ${daysUntilRenewal} days.`,
        isAtEndOfPeriod,
        daysUntilRenewal
      };
    }

    // If at end of period, check for excess polls
    return {
      canDowngrade: excessPolls === 0,
      currentActivePolls,
      newTierLimit,
      excessPolls,
      activePolls,
      isAtEndOfPeriod,
      daysUntilRenewal,
      error: excessPolls > 0 ? `You have ${excessPolls} active polls that exceed the ${newTier} tier limit. Please deactivate some polls before downgrading.` : undefined
    };
  } catch (error) {
    console.error('Error validating subscription downgrade:', error);
    return {
      canDowngrade: false,
      currentActivePolls: 0,
      newTierLimit: 0,
      excessPolls: 0,
      activePolls: [],
      error: 'Failed to validate downgrade'
    };
  }
}

/**
 * Get maximum active polls for a given tier
 */
function getMaxActivePollsForTier(tier: string): number {
  switch (tier.toLowerCase()) {
    case 'bronze':
      return 1;
    case 'silver':
      return 3;
    case 'gold':
      return 10;
    case 'platinum':
      return 30;
    default:
      return 1;
  }
}

/**
 * Auto-deactivate excess polls (oldest first)
 */
export async function autoDeactivateExcessPolls(
  userId: string,
  newTier: string
): Promise<{
  success: boolean;
  deactivatedPolls: number;
  error?: string;
}> {
  try {
    const validation = await validateSubscriptionDowngrade(userId, newTier);
    
    if (validation.excessPolls <= 0) {
      return {
        success: true,
        deactivatedPolls: 0
      };
    }

    // Get the oldest polls to deactivate
    const pollsToDeactivate = validation.activePolls
      .slice(0, validation.excessPolls)
      .map(poll => poll.id);

    // Deactivate the polls (set to archived)
    const result = await prisma.poll.updateMany({
      where: {
        id: { in: pollsToDeactivate },
        userId: userId,
        status: 'live'
      },
      data: { status: 'archived' }
    });

    return {
      success: true,
      deactivatedPolls: result.count
    };
  } catch (error) {
    console.error('Error auto-deactivating excess polls:', error);
    return {
      success: false,
      deactivatedPolls: 0,
      error: 'Failed to deactivate excess polls'
    };
  }
}

/**
 * Auto-reactivate archived polls when user upgrades (newest first)
 */
export async function autoReactivateArchivedPolls(
  userId: string,
  newTier: string
): Promise<{
  success: boolean;
  reactivatedPolls: number;
  error?: string;
}> {
  try {
    // Get new tier limit
    const newTierLimit = getMaxActivePollsForTier(newTier);
    
    // Get current active polls count
    const currentActivePolls = await prisma.poll.count({
      where: {
        userId: userId,
        status: 'live'
      }
    });

    // Calculate how many polls we can reactivate
    const availableSlots = newTierLimit - currentActivePolls;
    
    if (availableSlots <= 0) {
      return {
        success: true,
        reactivatedPolls: 0
      };
    }

    // Get archived polls (newest first) to reactivate
    const archivedPolls = await prisma.poll.findMany({
      where: {
        userId: userId,
        status: 'archived'
      },
      select: {
        id: true,
        title: true,
        createdAt: true
      },
      orderBy: {
        createdAt: 'desc' // Newest first
      },
      take: availableSlots
    });

    if (archivedPolls.length === 0) {
      return {
        success: true,
        reactivatedPolls: 0
      };
    }

    // Reactivate the polls (set to live)
    const result = await prisma.poll.updateMany({
      where: {
        id: { in: archivedPolls.map(poll => poll.id) },
        userId: userId,
        status: 'archived'
      },
      data: { status: 'live' }
    });

    return {
      success: true,
      reactivatedPolls: result.count
    };
  } catch (error) {
    console.error('Error auto-reactivating archived polls:', error);
    return {
      success: false,
      reactivatedPolls: 0,
      error: 'Failed to reactivate archived polls'
    };
  }
}
