'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { FiArrowLeft, FiStar, FiTrendingUp, FiMap, FiBarChart } from 'react-icons/fi';

export default function SubscriptionPage() {
  const searchParams = useSearchParams();
  const feature = searchParams.get('feature');

  const getFeatureInfo = (feature: string | null) => {
    switch (feature) {
      case 'heatmap':
        return {
          title: 'Heat Map Analytics',
          description: 'Visualize voting patterns and trends with interactive heat maps',
          icon: <FiMap className="w-8 h-8" />,
          requiredLevel: 'Gold or Platinum'
        };
      case 'analytics':
        return {
          title: 'Advanced Analytics',
          description: 'Get detailed insights and analytics for your polls',
          icon: <FiBarChart className="w-8 h-8" />,
          requiredLevel: 'Gold or Platinum'
        };
      default:
        return {
          title: 'Premium Features',
          description: 'Access exclusive features and advanced analytics',
          icon: <FiStar className="w-8 h-8" />,
          requiredLevel: 'Gold or Platinum'
        };
    }
  };

  const featureInfo = getFeatureInfo(feature);

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-white hover:text-gray-300 transition-colors"
          >
            <FiArrowLeft className="w-5 h-5" />
            <span>Back to Home</span>
          </Link>
        </div>

        <div className="bg-white/10 rounded-lg p-8 border border-white/10">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="bg-yellow-500 text-black p-3 rounded-full">
                {featureInfo.icon}
              </div>
            </div>
            <h1 className="text-3xl font-bold text-white mb-4">
              {featureInfo.title}
            </h1>
            <p className="text-gray-300 text-lg mb-6">
              {featureInfo.description}
            </p>
            <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-lg p-4 mb-6">
              <p className="text-yellow-400 font-medium">
                Requires {featureInfo.requiredLevel} subscription
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-gray-800/50 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-white mb-4">Subscription Levels</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-700/50 rounded">
                  <div>
                    <h3 className="font-medium text-white">Bronze</h3>
                    <p className="text-sm text-gray-400">Basic features</p>
                  </div>
                  <span className="text-gray-400">Free</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-700/50 rounded">
                  <div>
                    <h3 className="font-medium text-white">Silver</h3>
                    <p className="text-sm text-gray-400">Enhanced features</p>
                  </div>
                  <span className="text-gray-400">$9.99/month</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-yellow-500/20 border border-yellow-500/30 rounded">
                  <div>
                    <h3 className="font-medium text-white">Gold</h3>
                    <p className="text-sm text-yellow-400">Premium features including Heat Maps</p>
                  </div>
                  <span className="text-yellow-400 font-medium">$19.99/month</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-500/20 border border-purple-500/30 rounded">
                  <div>
                    <h3 className="font-medium text-white">Platinum</h3>
                    <p className="text-sm text-purple-400">All features + priority support</p>
                  </div>
                  <span className="text-purple-400 font-medium">$29.99/month</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/subscription/compare"
                className="flex-1 bg-yellow-500 text-black font-medium py-3 px-6 rounded-lg hover:bg-yellow-400 transition-colors text-center"
              >
                Compare Plans
              </Link>
              <Link
                href="/profile"
                className="flex-1 bg-gray-600 text-white font-medium py-3 px-6 rounded-lg hover:bg-gray-500 transition-colors text-center"
              >
                Manage Subscription
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 