'use client';

import React from 'react';
import { useUserLevel } from '@/contexts/UserLevelContext';
import { UserLevel } from '@prisma/client';
import { Star } from 'lucide-react';

const UserLevelBenefits: React.FC = () => {
  const { userLevel, maxDraftPolls, maxActivePolls, canViewGeoMappedResults, canShareGeoMappedResults, canShareGeoMappedResultsOnWeb } = useUserLevel();

  const levels: { name: UserLevel; features: string[] }[] = [
    {
      name: 'BRONZE',
      features: [
        'Basic sentiment tracking',
        'Basic time filtering',
        'Basic location view',
        `${maxActivePolls} active polls`,
        `${maxDraftPolls} draft polls`,
        'View up to 24 hours of historical poll data'
      ]
    },
    {
      name: 'SILVER',
      features: [
        'Advanced time filtering',
        'Sentiment hotspots',
        'Basic trends',
        '3 active polls',
        '3 draft polls',
        'View geo-mapped results',
        'View up to 30 days of historical poll data'
      ]
    },
    {
      name: 'GOLD',
      features: [
        'Sentiment clusters',
        'Advanced trends',
        'Sentiment correlations',
        'Data export',
        '10 active polls',
        '5 draft polls',
        'Share geo-mapped results',
        'View up to 90 days of historical poll data'
      ]
    },
    {
      name: 'PLATINUM',
      features: [
        'Sentiment prediction',
        'Advanced analytics',
        'User behavior analysis',
        'Admin controls',
        '30 active polls',
        '30 draft polls',
        'Share geo-mapped results on web',
        'View unlimited days of historical poll data'
      ]
    }
  ];

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">Your Plan: {userLevel}</h2>
      
      {/* 3xPlay Feature Section */}
      <div className="mb-8 p-6 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg text-white">
        <div className="flex items-center gap-3 mb-3">
          <Star className="w-6 h-6" />
          <h3 className="text-xl font-bold">3xPlay Feature</h3>
        </div>
        <p className="mb-3 text-yellow-100">
          <strong>3xPlay</strong> is a special feature automatically enabled for users with 3+ live polls scoring 3+ stars each.
        </p>
        <div className="text-sm space-y-1 text-yellow-100">
          <p>• <strong>Automatic Qualification:</strong> System checks twice daily</p>
          <p>• <strong>Requirements:</strong> 3+ live polls with 3+ stars each</p>
          <p>• <strong>Exclusion:</strong> Anonymous polls don't count</p>
          <p>• <strong>Benefit:</strong> Enhanced poll discoverability</p>
          <p>• <strong>Dynamic:</strong> Status updates automatically if requirements change</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {levels.map((level) => (
          <div 
            key={level.name} 
            className={`border rounded-lg p-4 ${
              userLevel === level.name
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200'
            }`}
          >
            <h3 className="font-semibold mb-2">{level.name}</h3>
            <ul className="space-y-2">
              {level.features.map((feature, index) => (
                <li key={index} className="flex items-center">
                  <span className="mr-2">✓</span>
                  {feature}
              </li>
              ))}
            </ul>
            {userLevel !== level.name && (
              <button
                className={`mt-4 w-full py-2 rounded ${
                  (userLevel === 'BRONZE' && level.name === 'SILVER') ||
                  (userLevel === 'SILVER' && level.name === 'GOLD') ||
                  (userLevel === 'GOLD' && level.name === 'PLATINUM')
                    ? 'bg-blue-500 text-white hover:bg-blue-600'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
                disabled={
                  !(
                    (userLevel === 'BRONZE' && level.name === 'SILVER') ||
                    (userLevel === 'SILVER' && level.name === 'GOLD') ||
                    (userLevel === 'GOLD' && level.name === 'PLATINUM')
                  )
                }
              >
                Upgrade
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default UserLevelBenefits; 