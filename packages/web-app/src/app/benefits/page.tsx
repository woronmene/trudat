'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, X, Crown, Star, Shield, Award, TrendingUp, Map, Clock, BarChart3, Users, Zap } from 'lucide-react';
import Link from 'next/link';
import SubscriptionUpgrade from '@/components/SubscriptionUpgrade';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';

interface UserProfile {
  id: string;
  email: string;
  username: string;
  userLevel: string;
  emailVerified?: Date | null;
  phoneVerified?: Date | null;
  phoneNumber?: string | null;
  firstName?: string | null;
  lastName?: string | null;
}

const getButtonText = (currentLevel: string, targetLevelId: string, t: any) => {
  const tierOrder = ['bronze', 'silver', 'gold', 'platinum'];
  const currentIndex = tierOrder.indexOf(currentLevel.toLowerCase());
  const targetIndex = tierOrder.indexOf(targetLevelId.toLowerCase());
  
  if (targetIndex > currentIndex) {
    return t('benefits.upgrade');
  } else {
    return t('benefits.modifyPlan');
  }
};

const getSubscriptionLevels = (t: any) => [
  {
    id: 'bronze',
    name: t('benefits.bronze'),
    icon: <Shield className="w-6 h-6" />,
    price: t('benefits.free'),
    color: 'from-yellow-800 to-yellow-600',
    features: [
      { name: t('benefits.bronzeFeatures.activePolls'), included: true },
      { name: t('benefits.bronzeFeatures.history'), included: true },
      { name: t('benefits.bronzeFeatures.keyDates'), included: true },
      { name: t('benefits.bronzeFeatures.analytics'), included: true },
    ]
  },
  {
    id: 'silver',
    name: t('benefits.silver'),
    icon: <Star className="w-6 h-6" />,
    price: '$9.99/month',
    color: 'from-gray-200 to-gray-400',
    features: [
      { name: t('benefits.silverFeatures.activePolls'), included: true },
      { name: t('benefits.silverFeatures.history'), included: true },
      { name: t('benefits.silverFeatures.keyDates'), included: true },
      { name: t('benefits.silverFeatures.heatMap'), included: true },
    ]
  },
  {
    id: 'gold',
    name: t('benefits.gold'),
    icon: <Award className="w-6 h-6" />,
    price: '$19.99/month',
    color: 'from-yellow-300 to-yellow-500',
    features: [
      { name: t('benefits.goldFeatures.activePolls'), included: true },
      { name: t('benefits.goldFeatures.history'), included: true },
      { name: t('benefits.goldFeatures.keyDates'), included: true },
      { name: t('benefits.goldFeatures.heatMap'), included: true },
      { name: t('benefits.goldFeatures.analytics'), included: true },
    ]
  },
  {
    id: 'platinum',
    name: t('benefits.platinum'),
    icon: <Crown className="w-6 h-6" />,
    price: '$29.99/month',
    color: 'from-yellow-400 via-pink-400 to-purple-500',
    features: [
      { name: t('benefits.platinumFeatures.activePolls'), included: true },
      { name: t('benefits.platinumFeatures.history'), included: true },
      { name: t('benefits.platinumFeatures.keyDates'), included: true },
      { name: t('benefits.platinumFeatures.heatMap'), included: true },
      { name: t('benefits.platinumFeatures.analytics'), included: true },
    ]
  }
];

export default function BenefitsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { language, t } = useTranslation();
  const { colors } = useTheme();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const currentLevel = session?.user?.userLevel || 'bronze';


  useEffect(() => {
    const fetchUserProfile = async () => {
      if (session?.user) {
        try {
          const response = await fetch('/api/user/profile');
          if (response.ok) {
            const data = await response.json();
            setUserProfile(data.user);
          }
        } catch (error) {
          console.error('Error fetching user profile:', error);
        }
      }
      setIsLoading(false);
    };

    fetchUserProfile();
  }, [session]);

  const needsVerification = !userProfile?.emailVerified || !userProfile?.phoneVerified;

  if (isLoading) {
    return (
      <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8" style={{ backgroundColor: colors.background.primary }}>
        <div className="max-w-7xl mx-auto text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 mx-auto" style={{ borderColor: colors.brand.primary }}></div>
        </div>
      </div>
    );
  }

  const subscriptionLevels = getSubscriptionLevels(t);

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8" style={{ backgroundColor: colors.background.primary }}>
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4" style={{ color: colors.text.primary }}>
            {t('benefits.title')}
          </h1>
          <p className="text-xl max-w-3xl mx-auto" style={{ color: colors.text.secondary }}>
            {t('benefits.subtitle')}
          </p>
        </div>

        {/* Profile Update Alert */}
        {needsVerification && (
          <div className="mb-8 rounded-lg p-6" style={{ backgroundColor: colors.warning + '20', border: `1px solid ${colors.warning}50` }}>
            <h3 className="text-lg font-semibold mb-2" style={{ color: colors.warning }}>
              {t('benefits.completeProfile')}
            </h3>
            <p className="mb-4" style={{ color: colors.text.secondary }}>
              {t('benefits.completeProfileDesc')}
            </p>
            <ul className="space-y-1 mb-4" style={{ color: colors.text.secondary }}>
              {!userProfile?.emailVerified && <li>• {t('benefits.verifyEmail')}</li>}
              {!userProfile?.phoneVerified && <li>• {t('benefits.verifyPhone')}</li>}
              {!userProfile?.firstName && <li>• {t('benefits.addFirstName')}</li>}
              {!userProfile?.lastName && <li>• {t('benefits.addLastName')}</li>}
              {!userProfile?.phoneNumber && <li>• {t('benefits.addPhoneNumber')}</li>}
            </ul>
            <Link href="/profile">
              <Button style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}>
                {t('benefits.updateProfile')}
              </Button>
            </Link>
          </div>
        )}

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="rounded-lg p-6" style={{ backgroundColor: colors.background.secondary, border: `1px solid ${colors.ui.border}` }}>
            <div className="flex items-center mb-4">
              <TrendingUp className="w-8 h-8 mr-3" style={{ color: colors.brand.primary }} />
              <h3 className="text-xl font-semibold" style={{ color: colors.text.primary }}>{t('benefits.sentimentAnalytics')}</h3>
            </div>
            <p style={{ color: colors.text.secondary }}>
              {t('benefits.sentimentAnalyticsDesc')}
            </p>
          </div>
          
          <div className="rounded-lg p-6" style={{ backgroundColor: colors.background.secondary, border: `1px solid ${colors.ui.border}` }}>
            <div className="flex items-center mb-4">
              <Map className="w-8 h-8 mr-3" style={{ color: colors.success }} />
              <h3 className="text-xl font-semibold" style={{ color: colors.text.primary }}>{t('benefits.geographicMapping')}</h3>
            </div>
            <p style={{ color: colors.text.secondary }}>
              {t('benefits.geographicMappingDesc')}
            </p>
          </div>
          
          <div className="rounded-lg p-6" style={{ backgroundColor: colors.background.secondary, border: `1px solid ${colors.ui.border}` }}>
            <div className="flex items-center mb-4">
              <Clock className="w-8 h-8 mr-3" style={{ color: colors.warning }} />
              <h3 className="text-xl font-semibold" style={{ color: colors.text.primary }}>{t('benefits.keyDates')}</h3>
            </div>
            <p style={{ color: colors.text.secondary }}>
              {t('benefits.keyDatesDesc')}
            </p>
          </div>
        </div>

        {/* Subscription Plans */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {subscriptionLevels.map((level) => (
            <Card 
              key={level.name}
              className={`relative overflow-hidden ${
                currentLevel.toLowerCase() === level.name.toLowerCase()
                  ? 'ring-2 shadow-lg'
                  : ''
              }`}
              style={{ 
                backgroundColor: colors.background.secondary, 
                borderColor: colors.ui.border,
                ringColor: currentLevel.toLowerCase() === level.id.toLowerCase() ? colors.brand.primary : 'transparent'
              }}
            >
              {currentLevel.toLowerCase() === level.id.toLowerCase() && (
                <div className="absolute top-0 left-0 right-0 text-center py-1 text-sm font-medium" style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}>
                  {t('benefits.currentPlan')}
                </div>
              )}
              
              <div className={`bg-gradient-to-r ${level.color} p-6 text-center`}>
                <div className="flex justify-center mb-2">
                  {level.icon}
                </div>
                <CardTitle className="text-xl font-bold text-white mb-2">
                  {level.name}
                </CardTitle>
                <p className="text-2xl font-bold text-white">{level.price}</p>
              </div>
              
              <CardContent className="p-6">
                <ul className="space-y-3">
                  {level.features.map((feature) => (
                    <li key={feature.name} className="flex items-start gap-2">
                      {feature.included ? (
                        <Check className="mt-0.5 flex-shrink-0" size={16} style={{ color: colors.success }} />
                      ) : (
                        <X className="mt-0.5 flex-shrink-0" size={16} style={{ color: colors.error }} />
                      )}
                      <span className="text-sm" style={{ color: colors.text.secondary }}>{feature.name}</span>
                  </li>
                ))}
              </ul>
                
                <div className="mt-6">
                  {currentLevel.toLowerCase() === level.id.toLowerCase() ? (
                  <Button
                    className="w-full"
                    variant="outline"
                    disabled
                    style={{ 
                      borderColor: colors.ui.border, 
                      color: colors.text.primary,
                      backgroundColor: colors.background.secondary,
                      opacity: 0.8
                    }}
                  >
                    {t('benefits.currentPlan')}
                  </Button>
                  ) : (
                    <SubscriptionUpgrade
                      currentTier={currentLevel}
                      trigger={
                        <Button className="w-full" style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}>
                          {getButtonText(currentLevel, level.id, t)}
                        </Button>
                      }
                      onUpgradeSuccess={() => {
                        // Refresh the page to show updated subscription
                        window.location.reload();
                      }}
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Removed 3xPlay section per requirements */}

        {/* Key Features Comparison */}
        <div className="rounded-lg p-6 mb-8" style={{ backgroundColor: colors.background.secondary, border: `1px solid ${colors.ui.border}` }}>
          <h3 className="text-2xl font-bold mb-6 text-center" style={{ color: colors.text.primary }}>{t('benefits.keyFeaturesComparison')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 place-items-center">
            <div className="text-center">
              <BarChart3 className="w-12 h-12 mx-auto mb-2" style={{ color: colors.brand.primary }} />
              <h4 className="font-semibold mb-1" style={{ color: colors.text.primary }}>{t('benefits.heatMapAccess')}</h4>
              <p className="text-sm" style={{ color: colors.text.secondary }}>{t('benefits.silverPlus')}</p>
            </div>
            <div className="text-center">
              <Map className="w-12 h-12 mx-auto mb-2" style={{ color: colors.success }} />
              <h4 className="font-semibold mb-1" style={{ color: colors.text.primary }}>{t('benefits.advancedAnalytics')}</h4>
              <p className="text-sm" style={{ color: colors.text.secondary }}>{t('benefits.goldPlus')}</p>
            </div>
            <div className="text-center">
              <Users className="w-12 h-12 mx-auto mb-2" style={{ color: colors.warning }} />
              <h4 className="font-semibold mb-1" style={{ color: colors.text.primary }}>{t('benefits.anonymousPollAnalytics')}</h4>
              <p className="text-sm" style={{ color: colors.text.secondary }}>{t('benefits.platinumOnly')}</p>
            </div>
            {/* AI Analytics removed per requirements */}
          </div>
        </div>

        {/* Removed CTA: Ready to upgrade + View Detailed Comparison button */}
      </div>
    </div>
  );
} 