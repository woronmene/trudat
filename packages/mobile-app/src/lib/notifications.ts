import prisma from './prisma';
import { sendPushNotification } from './push-notifications';

export type NotificationType = 
  | 'POLL_UPDATE'
  | 'AD_APPROVAL'
  | 'AD_REJECTION'
  | 'SUBSCRIPTION'
  | 'SUBSCRIPTION_EXPIRING'
  | 'SUBSCRIPTION_EXPIRED'
  | 'POLL_REACTION'
  | 'POLL_COMMENT'
  | 'POLL_SHARE'
  | 'POLL_TREND'
  | 'MARKETPLACE';

interface CreateNotificationParams {
  userId: string;
  type: NotificationType;
  message: string;
}

async function shouldSendNotification(userId: string, type: NotificationType): Promise<boolean> {
  const preferences = await prisma.notificationPreferences.findUnique({
    where: { userId }
  });

  if (!preferences) return true; // Default to true if no preferences set

  switch (type) {
    case 'POLL_REACTION':
      return preferences.pollReactions;
    case 'POLL_COMMENT':
      return preferences.pollComments;
    case 'POLL_SHARE':
      return preferences.pollShares;
    case 'POLL_UPDATE':
      return preferences.pollUpdates;
    case 'POLL_TREND':
      return preferences.pollTrends;
    case 'AD_APPROVAL':
    case 'AD_REJECTION':
      return preferences.adApprovals || preferences.adRejections;
    case 'SUBSCRIPTION':
    case 'SUBSCRIPTION_EXPIRING':
    case 'SUBSCRIPTION_EXPIRED':
      return preferences.subscriptionUpdates;
    case 'MARKETPLACE':
      return preferences.marketplaceNotifications;
    default:
      return true;
  }
}

export async function createNotification({ userId, type, message }: CreateNotificationParams) {
  try {
    // Check if user wants this type of notification
    const shouldSend = await shouldSendNotification(userId, type);
    if (!shouldSend) return null;

    const notification = await prisma.notification.create({
      data: {
        userId,
        type,
        message,
      },
    });

    // If push notifications are enabled, send push notification
    const preferences = await prisma.notificationPreferences.findUnique({
      where: { userId }
    });

    if (preferences?.pushNotifications) {
      await sendPushNotification(
        userId,
        getNotificationTitle(type),
        message,
        getNotificationUrl(type, notification.id)
      );
    }

    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
}

function getNotificationTitle(type: NotificationType): string {
  switch (type) {
    case 'POLL_UPDATE':
      return 'Poll Updated';
    case 'AD_APPROVAL':
      return 'Ad Approved';
    case 'AD_REJECTION':
      return 'Ad Rejected';
    case 'SUBSCRIPTION':
      return 'Subscription Update';
    case 'SUBSCRIPTION_EXPIRING':
      return 'Subscription Expiring Soon';
    case 'SUBSCRIPTION_EXPIRED':
      return 'Subscription Expired';
    case 'POLL_REACTION':
      return 'New Poll Reaction';
    case 'POLL_COMMENT':
      return 'New Poll Comment';
    case 'POLL_SHARE':
      return 'Poll Shared';
    case 'POLL_TREND':
      return 'Poll Trending';
    case 'MARKETPLACE':
      return 'Marketplace Update';
    default:
      return 'New Notification';
  }
}

function getNotificationUrl(type: NotificationType, notificationId: string): string {
  switch (type) {
    case 'POLL_UPDATE':
    case 'POLL_REACTION':
    case 'POLL_COMMENT':
    case 'POLL_SHARE':
    case 'POLL_TREND':
      return `/polls/${notificationId}`;
    case 'AD_APPROVAL':
    case 'AD_REJECTION':
      return `/ads/${notificationId}`;
    case 'SUBSCRIPTION':
    case 'SUBSCRIPTION_EXPIRING':
    case 'SUBSCRIPTION_EXPIRED':
      return '/settings/subscription';
    case 'MARKETPLACE':
      return '/marketplace';
    default:
      return '/notifications';
  }
}

export async function createPollUpdateNotification(pollNumber: string, userId: string) {
  const poll = await prisma.poll.findFirst({
    where: { secureHash: pollNumber },
  });

  if (!poll) {
    throw new Error('Poll not found');
  }

  return prisma.pollNotification.create({
    data: {
      userId,
      pollNumber,
      type: 'UPDATE',
      message: `Poll "${poll.title}" has been updated`,
    },
  });
}

export async function createAdApprovalNotification(adId: string, userId: string) {
  const ad = await prisma.ad.findUnique({
    where: { id: adId },
    select: { title: true }
  });

  if (!ad) return;

  return createNotification({
    userId,
    type: 'AD_APPROVAL',
    message: `Your ad "${ad.title}" has been approved.`
  });
}

export async function createAdRejectionNotification(adId: string, userId: string, reason: string) {
  const ad = await prisma.ad.findUnique({
    where: { id: adId },
    select: { title: true }
  });

  if (!ad) return;

  return createNotification({
    userId,
    type: 'AD_REJECTION',
    message: `Your ad "${ad.title}" has been rejected. Reason: ${reason}`
  });
}

export async function createSubscriptionNotification(userId: string, tierName: string, daysLeft: number) {
  return createNotification({
    userId,
    type: 'SUBSCRIPTION_EXPIRING',
    message: `Your ${tierName} subscription will expire in ${daysLeft} days.`
  });
}

export async function createSubscriptionExpiredNotification(userId: string, tierName: string) {
  return createNotification({
    userId,
    type: 'SUBSCRIPTION_EXPIRED',
    message: `Your ${tierName} subscription has expired.`
  });
}

export async function createPollReactionNotification(pollNumber: string, userId: string, reactionType: string) {
  const poll = await prisma.poll.findFirst({
    where: { secureHash: pollNumber },
  });

  if (!poll) {
    throw new Error('Poll not found');
  }

  return prisma.pollNotification.create({
    data: {
      userId,
      pollNumber,
      type: 'REACTION',
      message: `Someone reacted with ${reactionType} to poll "${poll.title}"`,
    },
  });
}

export async function createPollCommentNotification(pollNumber: string, userId: string) {
  const poll = await prisma.poll.findFirst({
    where: { secureHash: pollNumber },
  });

  if (!poll) {
    throw new Error('Poll not found');
  }

  return prisma.pollNotification.create({
    data: {
      userId,
      pollNumber,
      type: 'COMMENT',
      message: `New comment on poll "${poll.title}"`,
    },
  });
}

export async function createPollShareNotification(pollNumber: string, userId: string) {
  const poll = await prisma.poll.findFirst({
    where: { secureHash: pollNumber },
  });

  if (!poll) {
    throw new Error('Poll not found');
  }

  return prisma.pollNotification.create({
    data: {
      userId,
      pollNumber,
      type: 'SHARE',
      message: `Poll "${poll.title}" has been shared`,
    },
  });
}

export async function createPollTrendNotification(pollNumber: string, userId: string, trend: string) {
  const poll = await prisma.poll.findFirst({
    where: { secureHash: pollNumber },
  });

  if (!poll) {
    throw new Error('Poll not found');
  }

  return prisma.pollNotification.create({
    data: {
      userId,
      pollNumber,
      type: 'TREND',
      message: `Poll "${poll.title}" is trending: ${trend}`,
    },
  });
} 