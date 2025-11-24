import { prisma } from '@/lib/prisma';
// Load per-language packs from the web app language packs
import { loadLanguagePack } from '@/lib/i18n/languagePacks';
import type { Language } from '@/lib/i18n/useTranslation';

export interface MarketplaceNotificationData {
  type: 'sale_completed' | 'purchase_completed' | 'bid_placed' | 'bid_outbid' | 'highest_bidder' | 'bid_won' | 'bidding_closed' | 'poll_delisted' | 'listing_sold' | 'payout_scheduled' | 'dispute_created' | 'dispute_resolved';
  transactionId?: string;
  listingId?: string;
  bidId?: string;
  buyerId?: string;
  sellerId?: string;
  bidderId?: string; // Add bidderId for bidder-specific notifications
  amount?: number;
  pollTitle?: string;
  disputeReason?: string;
  resolution?: string;
  userLanguage?: Language;
}

export async function createMarketplaceNotification(data: MarketplaceNotificationData) {
  try {
    const { type, transactionId, listingId, bidId, buyerId, sellerId, bidderId, amount, pollTitle, disputeReason, resolution, userLanguage = 'English' } = data;

    // Determine notification recipients
    const recipients: string[] = [];
    if (buyerId) recipients.push(buyerId);
    if (sellerId) recipients.push(sellerId);
    if (bidderId) recipients.push(bidderId);

    console.log(`Creating marketplace notification: type=${type}, recipients=${recipients.join(',')}, pollTitle=${pollTitle}, amount=${amount}`);

    // Get user language preferences and notification preferences for each recipient
    const userLanguages = await Promise.all(
      recipients.map(async (userId) => {
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { 
            preferredLanguage: true,
            notificationPrefs: {
              select: {
                marketplaceNotifications: true,
                inAppNotifications: true
              }
            }
          }
        });
        const lang = (user?.preferredLanguage as Language) || 'English';
        
        // Check if user wants marketplace notifications (default to true if not set)
        const wantsMarketplaceNotifications = user?.notificationPrefs?.marketplaceNotifications ?? true;
        const wantsInAppNotifications = user?.notificationPrefs?.inAppNotifications ?? true;
        
        return { 
          userId, 
          language: lang, 
          shouldNotify: wantsMarketplaceNotifications && wantsInAppNotifications 
        };
      })
    );

    // Filter out users who don't want marketplace notifications
    const usersToNotify = userLanguages.filter(user => user.shouldNotify);
    
    if (usersToNotify.length === 0) {
      console.log('No users want marketplace notifications, skipping notification creation');
      return { success: true, notificationsCreated: 0 };
    }

    // Create notification content based on type
    let titleKey = '';
    let messageKey = '';
    let actionUrl = '';

    switch (type) {
      case 'sale_completed':
        titleKey = 'notifications.marketplace.saleCompleted.title';
        messageKey = 'notifications.marketplace.saleCompleted.message';
        actionUrl = `/marketplace/transactions/${transactionId}`;
        break;
      
      case 'purchase_completed':
        titleKey = 'notifications.marketplace.purchaseCompleted.title';
        messageKey = 'notifications.marketplace.purchaseCompleted.message';
        actionUrl = `/marketplace/transactions/${transactionId}`;
        break;
      
      case 'bid_placed':
        titleKey = 'notifications.marketplace.bidPlaced.title';
        messageKey = 'notifications.marketplace.bidPlaced.message';
        actionUrl = `/marketplace/listing/${listingId}`;
        break;
      
      case 'bid_outbid':
        titleKey = 'notifications.marketplace.bidOutbid.title';
        messageKey = 'notifications.marketplace.bidOutbid.message';
        actionUrl = `/marketplace/listing/${listingId}`;
        break;
      
      case 'highest_bidder':
        titleKey = 'notifications.marketplace.highestBidder.title';
        messageKey = 'notifications.marketplace.highestBidder.message';
        actionUrl = `/marketplace/listing/${listingId}`;
        break;
      
      case 'bid_won':
        titleKey = 'notifications.marketplace.bidWon.title';
        messageKey = 'notifications.marketplace.bidWon.message';
        actionUrl = `/marketplace/listing/${listingId}`;
        break;
      
      case 'bidding_closed':
        titleKey = 'notifications.marketplace.biddingClosed.title';
        messageKey = 'notifications.marketplace.biddingClosed.message';
        actionUrl = `/marketplace/listing/${listingId}`;
        break;
      
      case 'poll_delisted':
        titleKey = 'notifications.marketplace.pollDelisted.title';
        messageKey = 'notifications.marketplace.pollDelisted.message';
        actionUrl = `/marketplace`; // Link to marketplace browse since listing is delisted
        break;
      
      case 'listing_sold':
        titleKey = 'notifications.marketplace.saleCompleted.title';
        messageKey = 'notifications.marketplace.saleCompleted.message';
        actionUrl = `/marketplace/transactions/${transactionId}`;
        break;
      
      case 'payout_scheduled':
        titleKey = 'notifications.marketplace.payoutScheduled.title';
        messageKey = 'notifications.marketplace.payoutScheduled.message';
        actionUrl = `/marketplace/transactions/${transactionId}`;
        break;
      
      case 'dispute_created':
        titleKey = 'notifications.marketplace.disputeCreated.title';
        messageKey = 'notifications.marketplace.disputeCreated.message';
        actionUrl = `/marketplace/transactions/${transactionId}`;
        break;
      
      case 'dispute_resolved':
        titleKey = 'notifications.marketplace.disputeResolved.title';
        messageKey = 'notifications.marketplace.disputeResolved.message';
        actionUrl = `/marketplace/transactions/${transactionId}`;
        break;
    }

    // Cache language packs by language to avoid repeated loads
    const packCache = new Map<Language, Promise<Record<string, string>>>();

    const notifications = await Promise.all(
      usersToNotify.map(async ({ userId, language }) => {
        if (!packCache.has(language)) {
          packCache.set(language, loadLanguagePack(language));
        }
        const pack = await packCache.get(language)!;

        const titleTemplate = pack[titleKey] || pack['notifications.titles.generic'] || 'Notification';
        let messageTemplate = pack[messageKey] || 'Notification message';

        // Replace placeholders in templates
        const amountStr = typeof amount === 'number' ? amount.toFixed(2) : '0.00';
        const title = titleTemplate
          .replace(/{pollTitle}/g, pollTitle || 'Unknown Poll')
          .replace(/{amount}/g, amountStr);

        const message = messageTemplate
          .replace(/{pollTitle}/g, pollTitle || 'Unknown Poll')
          .replace(/{amount}/g, amountStr)
          .replace(/{disputeReason}/g, disputeReason || '')
          .replace(/{resolution}/g, resolution || '');

        return {
          userId,
          type: 'marketplace',
          title,
          message,
          data: {
            marketplaceType: type,
            transactionId,
            listingId,
            bidId,
            amount,
            pollTitle,
            disputeReason,
            resolution,
            language
          },
          actionUrl,
          isRead: false
        };
      })
    );

    await prisma.notification.createMany({
      data: notifications
    });

    console.log(`Successfully created ${notifications.length} marketplace notifications`);
    return { success: true, notificationsCreated: notifications.length };
  } catch (error) {
    console.error('Error creating marketplace notification:', error);
    return { success: false, error: error.message };
  }
}

export async function notifySaleCompleted(transactionId: string, pollTitle: string, amount: number, sellerId: string, buyerId: string) {
  return createMarketplaceNotification({
    type: 'sale_completed',
    transactionId,
    sellerId,
    pollTitle,
    amount
  });
}

export async function notifyPurchaseCompleted(transactionId: string, pollTitle: string, amount: number, buyerId: string) {
  return createMarketplaceNotification({
    type: 'purchase_completed',
    transactionId,
    buyerId,
    pollTitle,
    amount
  });
}

export async function notifyBidPlaced(listingId: string, pollTitle: string, amount: number, sellerId: string) {
  return createMarketplaceNotification({
    type: 'bid_placed',
    listingId,
    sellerId,
    pollTitle,
    amount
  });
}

export async function notifyBidOutbid(listingId: string, pollTitle: string, amount: number, bidderId: string) {
  return createMarketplaceNotification({
    type: 'bid_outbid',
    listingId,
    bidderId: bidderId,
    pollTitle,
    amount
  });
}

export async function notifyPayoutScheduled(transactionId: string, pollTitle: string, amount: number, sellerId: string) {
  return createMarketplaceNotification({
    type: 'payout_scheduled',
    transactionId,
    sellerId,
    pollTitle,
    amount
  });
}

export async function notifyDisputeCreated(transactionId: string, pollTitle: string, disputeReason: string, buyerId: string, sellerId: string) {
  return createMarketplaceNotification({
    type: 'dispute_created',
    transactionId,
    buyerId,
    sellerId,
    pollTitle,
    disputeReason
  });
}

export async function notifyDisputeResolved(transactionId: string, pollTitle: string, resolution: string, buyerId: string, sellerId: string) {
  return createMarketplaceNotification({
    type: 'dispute_resolved',
    transactionId,
    buyerId,
    sellerId,
    pollTitle,
    resolution
  });
}

export async function notifyHighestBidder(listingId: string, pollTitle: string, amount: number, bidderId: string) {
  return createMarketplaceNotification({
    type: 'highest_bidder',
    listingId,
    bidderId: bidderId,
    pollTitle,
    amount
  });
}

export async function notifyBidWon(listingId: string, pollTitle: string, amount: number, bidderId: string) {
  return createMarketplaceNotification({
    type: 'bid_won',
    listingId,
    bidderId: bidderId,
    pollTitle,
    amount
  });
}

export async function notifyBiddingClosed(listingId: string, pollTitle: string, bidderIds: string[]) {
  const notifications = bidderIds.map(bidderId => 
    createMarketplaceNotification({
      type: 'bidding_closed',
      listingId,
      bidderId: bidderId,
      pollTitle
    })
  );
  return Promise.all(notifications);
}

export async function notifyPollDelisted(listingId: string, pollTitle: string, bidderIds: string[]) {
  const notifications = bidderIds.map(bidderId => 
    createMarketplaceNotification({
      type: 'poll_delisted',
      listingId,
      bidderId: bidderId,
      pollTitle
    })
  );
  return Promise.all(notifications);
}
