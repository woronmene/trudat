'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { FiCheck } from 'react-icons/fi';

interface SubscriptionTier {
  name: string;
  duration: number;
  price: number;
}

interface UserSubscription {
  tierName: string;
  endDate: string;
  isActive: boolean;
}

export default function SubscriptionsPage() {
  const { data: session } = useSession();
  const [tiers, setTiers] = useState<SubscriptionTier[]>([]);
  const [userSubscription, setUserSubscription] = useState<UserSubscription | null>(null);
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);

  useEffect(() => {
    loadSubscriptionData();
  }, []);

  const loadSubscriptionData = async () => {
    try {
      const [tiersResponse, subscriptionResponse] = await Promise.all([
        fetch('/api/subscriptions/tiers'),
        session ? fetch('/api/subscriptions/user') : Promise.resolve(null),
      ]);

      const tiersData = await tiersResponse.json();
      setTiers(tiersData);

      if (subscriptionResponse) {
        const subscriptionData = await subscriptionResponse.json();
        setUserSubscription(subscriptionData);
      }
    } catch (error) {
      console.error('Error loading subscription data:', error);
    }
  };

  const handleSubscribe = async () => {
    if (!session) {
      // Redirect to login
      window.location.href = '/login';
      return;
    }

    if (!selectedTier || !selectedDuration) return;

    try {
      const response = await fetch('/api/subscriptions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tierName: selectedTier,
          duration: selectedDuration,
        }),
      });

      if (response.ok) {
        const { checkoutUrl } = await response.json();
        window.location.href = checkoutUrl;
      }
    } catch (error) {
      console.error('Error creating subscription:', error);
    }
  };

  const getTierPrice = (tierName: string, duration: number) => {
    const tier = tiers.find(t => t.name === tierName && t.duration === duration);
    return tier?.price || 0;
  };

  return (
    <div className="min-h-screen bg-[#1F1F1F] p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Choose Your Plan</h1>

        {userSubscription && (
          <div className="bg-[#272727] rounded-lg p-6 mb-8">
            <h2 className="text-xl font-bold text-white mb-4">Current Subscription</h2>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-white">{userSubscription.tierName}</p>
                <p className="text-gray-400">
                  Expires: {new Date(userSubscription.endDate).toLocaleDateString()}
                </p>
              </div>
              {!userSubscription.isActive && (
                <button
                  onClick={() => setSelectedTier(userSubscription.tierName)}
                  className="px-4 py-2 bg-[#8FAADC] text-white rounded-lg hover:bg-[#7A8FC7]"
                >
                  Renew Subscription
                </button>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {['BRONZE', 'SILVER', 'GOLD', 'PLATINUM'].map((tierName) => (
            <div
              key={tierName}
              className={`bg-[#272727] rounded-lg p-6 ${
                selectedTier === tierName ? 'ring-2 ring-[#8FAADC]' : ''
              }`}
            >
              <h2 className="text-xl font-bold text-white mb-4">{tierName}</h2>
              <div className="space-y-4">
                {[30, 60, 90, 365].map((duration) => {
                  const price = getTierPrice(tierName, duration);
                  const isSelected = selectedTier === tierName && selectedDuration === duration;

                  return (
                    <div
                      key={duration}
                      className={`p-4 rounded-lg cursor-pointer ${
                        isSelected ? 'bg-[#8FAADC]' : 'bg-[#1F1F1F]'
                      }`}
                      onClick={() => {
                        setSelectedTier(tierName);
                        setSelectedDuration(duration);
                      }}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-white">
                          {duration === 365 ? '1 Year' : `${duration} Days`}
                        </span>
                        <span className="text-white font-bold">${price}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-6">
                <button
                  onClick={handleSubscribe}
                  disabled={!selectedTier || !selectedDuration}
                  className={`w-full px-4 py-2 rounded-lg ${
                    selectedTier === tierName
                      ? 'bg-[#8FAADC] text-white hover:bg-[#7A8FC7]'
                      : 'bg-[#1F1F1F] text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {selectedTier === tierName ? 'Subscribe Now' : 'Select Plan'}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 bg-[#272727] rounded-lg p-6">
          <h2 className="text-xl font-bold text-white mb-4">Subscription Benefits</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-2">
              <FiCheck className="w-5 h-5 text-[#8FAADC] mt-1" />
              <div>
                <h3 className="text-white font-medium">Active Polls</h3>
                <p className="text-gray-400">
                  BRONZE: 10 active polls
                  <br />
                  SILVER: 10 active polls
                  <br />
                  GOLD: Unlimited active polls
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <FiCheck className="w-5 h-5 text-[#8FAADC] mt-1" />
              <div>
                <h3 className="text-white font-medium">Ad-Free Experience</h3>
                <p className="text-gray-300">SILVER and above: Ad-free poll results</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <FiCheck className="w-5 h-5 text-[#8FAADC] mt-1" />
              <div>
                <h3 className="text-white font-medium">Analytics</h3>
                <p className="text-gray-400">
                  SILVER and above: Advanced analytics
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <FiCheck className="w-5 h-5 text-[#8FAADC] mt-1" />
              <div>
                <h3 className="text-white font-medium">Priority Support</h3>
                <p className="text-gray-400">
                  GOLD: 24/7 priority support
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 