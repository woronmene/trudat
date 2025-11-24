import prisma from './prisma';
import { sendPushNotification } from './push-notifications';
import { getNotificationTranslation } from './messagingTranslations';
import type { Language } from '@/lib/i18n/useTranslation';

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
  | 'POLL_TREND';

interface CreateNotificationParams {
  userId: string;
  type: NotificationType;
  message: string;
}

async function getUserLanguage(userId: string): Promise<Language> {
  try {
    const user = await prisma.user.findUnique({ 
      where: { id: userId }, 
      select: { language: true, preferredLanguage: true } 
    });
    const lang = (user?.language as Language) || (user?.preferredLanguage as Language) || 'English';
    return lang;
  } catch {
    return 'English';
  }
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
    default:
      return true;
  }
}

export async function createNotification({ userId, type, message }: CreateNotificationParams) {
  try {
    // Check if user wants this type of notification
    const shouldSend = await shouldSendNotification(userId, type);
    if (!shouldSend) return null;

    // Determine user's preferred language for notifications
    const language = await getUserLanguage(userId);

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
        getNotificationTitle(type, language),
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

function getNotificationTitle(type: NotificationType, language: Language = 'English'): string {
  switch (type) {
    case 'POLL_UPDATE':
      return getNotificationTranslation('titles.pollUpdated', language);
    case 'AD_APPROVAL':
      return getNotificationTranslation('titles.adApproved', language);
    case 'AD_REJECTION':
      return getNotificationTranslation('titles.adRejected', language);
    case 'SUBSCRIPTION':
      return getNotificationTranslation('titles.subscriptionUpdate', language);
    case 'SUBSCRIPTION_EXPIRING':
      return getNotificationTranslation('titles.subscriptionExpiring', language);
    case 'SUBSCRIPTION_EXPIRED':
      return getNotificationTranslation('titles.subscriptionExpired', language);
    case 'POLL_REACTION':
      return getNotificationTranslation('titles.pollReaction', language);
    case 'POLL_COMMENT':
      return getNotificationTranslation('titles.pollComment', language);
    case 'POLL_SHARE':
      return getNotificationTranslation('titles.pollShared', language);
    case 'POLL_TREND':
      return getNotificationTranslation('titles.pollTrending', language);
    default:
      return getNotificationTranslation('titles.generic', language);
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

  const language = await getUserLanguage(userId);
  const message = getNotificationTranslation('ad.approved', language, { title: ad.title });
  return createNotification({ userId, type: 'AD_APPROVAL', message });
}

export async function createAdRejectionNotification(adId: string, userId: string, reason: string) {
  const ad = await prisma.ad.findUnique({
    where: { id: adId },
    select: { title: true }
  });

  if (!ad) return;

  const language = await getUserLanguage(userId);
  const message = getNotificationTranslation('ad.rejected', language, { title: ad.title, reason });
  return createNotification({ userId, type: 'AD_REJECTION', message });
}

export async function createSubscriptionNotification(userId: string, tierName: string, daysLeft: number) {
  const language = await getUserLanguage(userId);
  const message = getNotificationTranslation('subscription.expiring', language, { tier: tierName, days: daysLeft });
  return createNotification({ userId, type: 'SUBSCRIPTION_EXPIRING', message });
}

export async function createSubscriptionExpiredNotification(userId: string, tierName: string) {
  const language = await getUserLanguage(userId);
  const message = getNotificationTranslation('subscription.expired', language, { tier: tierName });
  return createNotification({ userId, type: 'SUBSCRIPTION_EXPIRED', message });
}

export async function createPollReactionNotification(pollNumber: string, userId: string, reactionType: string) {
  const poll = await prisma.poll.findFirst({
    where: { secureHash: pollNumber },
  });

  if (!poll) {
    throw new Error('Poll not found');
  }

  const language = await getUserLanguage(userId);
  const message = getNotificationTranslation('poll.reaction', language, { reaction: reactionType, title: poll.title || '' });
  return prisma.pollNotification.create({
    data: { userId, pollNumber, type: 'REACTION', message },
  });
}

export async function createPollCommentNotification(pollNumber: string, userId: string) {
  const poll = await prisma.poll.findFirst({
    where: { secureHash: pollNumber },
  });

  if (!poll) {
    throw new Error('Poll not found');
  }

  const language = await getUserLanguage(userId);
  const message = getNotificationTranslation('poll.comment', language, { title: poll.title || '' });
  return prisma.pollNotification.create({
    data: { userId, pollNumber, type: 'COMMENT', message },
  });
}

export async function createPollShareNotification(pollNumber: string, userId: string) {
  const poll = await prisma.poll.findFirst({
    where: { secureHash: pollNumber },
  });

  if (!poll) {
    throw new Error('Poll not found');
  }

  const language = await getUserLanguage(userId);
  const message = getNotificationTranslation('poll.shared', language, { title: poll.title || '' });
  return prisma.pollNotification.create({
    data: { userId, pollNumber, type: 'SHARE', message },
  });
}

export async function createPollTrendNotification(pollNumber: string, userId: string, trend: string) {
  const poll = await prisma.poll.findFirst({
    where: { secureHash: pollNumber },
  });

  if (!poll) {
    throw new Error('Poll not found');
  }

  const language = await getUserLanguage(userId);
  const message = getNotificationTranslation('poll.trending', language, { title: poll.title || '', trend });
  return prisma.pollNotification.create({
    data: { userId, pollNumber, type: 'TREND', message },
  });
} 