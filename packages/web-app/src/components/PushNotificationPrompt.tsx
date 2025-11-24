'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Bell } from 'lucide-react';

export default function PushNotificationPrompt() {
  const { data: session } = useSession();
  const [isSupported, setIsSupported] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkPushSupport();
  }, []);

  const checkPushSupport = async () => {
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        setIsSupported(false);
        return;
      }

      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      setIsSubscribed(!!subscription);
      setIsSupported(true);
    } catch (error) {
      console.error('Error checking push support:', error);
      setIsSupported(false);
    } finally {
      setIsLoading(false);
    }
  };

  const subscribeToPush = async () => {
    try {
      setIsLoading(true);

      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
      });

      // Send subscription to server
      await fetch('/api/notifications/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subscription)
      });

      setIsSubscribed(true);
    } catch (error) {
      console.error('Error subscribing to push:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const unsubscribeFromPush = async () => {
    try {
      setIsLoading(true);

      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      
      if (subscription) {
        await subscription.unsubscribe();
        
        // Notify server about unsubscription
        await fetch('/api/notifications/push/unsubscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: subscription.endpoint })
        });

        setIsSubscribed(false);
      }
    } catch (error) {
      console.error('Error unsubscribing from push:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!session?.user || !isSupported || isLoading) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-gray-800 rounded-lg shadow-lg p-4 max-w-sm">
      <div className="flex items-start space-x-3">
        <Bell className="w-6 h-6 text-blue-500 flex-shrink-0 mt-1" />
        <div className="flex-1">
          <h3 className="text-white font-medium mb-1">
            {isSubscribed ? 'Push Notifications Enabled' : 'Enable Push Notifications'}
          </h3>
          <p className="text-gray-400 text-sm mb-3">
            {isSubscribed
              ? 'You will receive notifications for important updates.'
              : 'Get instant notifications for important updates and activities.'}
          </p>
          <button
            onClick={isSubscribed ? unsubscribeFromPush : subscribeToPush}
            disabled={isLoading}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              isSubscribed
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {isLoading
              ? 'Loading...'
              : isSubscribed
              ? 'Disable Notifications'
              : 'Enable Notifications'}
          </button>
        </div>
      </div>
    </div>
  );
} 