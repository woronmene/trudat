import prisma from './prisma';

interface PushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export async function registerPushSubscription(userId: string, subscription: PushSubscription) {
  try {
    await prisma.pushSubscription.upsert({
      where: {
        userId_endpoint: {
          userId,
          endpoint: subscription.endpoint
        }
      },
      update: {
        p256dh: subscription.keys.p256dh,
        auth: subscription.keys.auth
      },
      create: {
        userId,
        endpoint: subscription.endpoint,
        p256dh: subscription.keys.p256dh,
        auth: subscription.keys.auth
      }
    });
  } catch (error) {
    console.error('Error registering push subscription:', error);
    throw error;
  }
}

export async function unregisterPushSubscription(userId: string, endpoint: string) {
  try {
    await prisma.pushSubscription.delete({
      where: {
        userId_endpoint: {
          userId,
          endpoint
        }
      }
    });
  } catch (error) {
    console.error('Error unregistering push subscription:', error);
    throw error;
  }
}

export async function sendPushNotification(userId: string, title: string, message: string, url?: string) {
  try {
    const subscriptions = await prisma.pushSubscription.findMany({
      where: { userId }
    });

    const webpush = require('web-push');

    // Configure web-push with VAPID keys
    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT || 'mailto:support@trudat.ai',
      process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
      process.env.VAPID_PRIVATE_KEY
    );

    const payload = JSON.stringify({
      title,
      message,
      url
    });

    const notifications = subscriptions.map(subscription => {
      const pushSubscription = {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.p256dh,
          auth: subscription.auth
        }
      };

      return webpush.sendNotification(pushSubscription, payload)
        .catch(error => {
          if (error.statusCode === 410) {
            // Subscription has expired or is no longer valid
            return unregisterPushSubscription(userId, subscription.endpoint);
          }
          throw error;
        });
    });

    await Promise.all(notifications);
  } catch (error) {
    console.error('Error sending push notification:', error);
    throw error;
  }
} 