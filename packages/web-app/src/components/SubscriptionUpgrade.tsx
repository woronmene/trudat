'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Crown, Star, Award, Shield, Check, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import DowngradeValidationModal from './DowngradeValidationModal';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';

interface ProrationCalculation {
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

interface SubscriptionTier {
  name: string;
  price: number;
  duration: number;
  features: string[];
  icon: React.ReactNode;
  color: string;
}

const SUBSCRIPTION_TIERS: Record<string, SubscriptionTier> = {
  bronze: {
    name: 'Bronze',
    price: 0,
    duration: 1,
    features: ['Basic features', 'Ads shown'],
    icon: <Shield className="w-6 h-6" />,
    color: 'from-yellow-800 to-yellow-600'
  },
  silver: {
    name: 'Silver',
    price: 9.99,
    duration: 1,
    features: ['Geo data access', 'Extended analytics', 'No ads'],
    icon: <Star className="w-6 h-6" />,
    color: 'from-gray-200 to-gray-400'
  },
  gold: {
    name: 'Gold',
    price: 19.99,
    duration: 1,
    features: ['Sharing capabilities', 'Advanced analytics', 'Priority support'],
    icon: <Award className="w-6 h-6" />,
    color: 'from-yellow-300 to-yellow-500'
  },
  platinum: {
    name: 'Platinum',
    price: 29.99,
    duration: 1,
    features: ['Admin features', 'Unlimited access', 'Dedicated support'],
    icon: <Crown className="w-6 h-6" />,
    color: 'from-yellow-400 via-pink-400 to-purple-500'
  }
};

interface SubscriptionUpgradeProps {
  currentTier: string;
  onUpgradeSuccess?: () => void;
  trigger?: React.ReactNode;
}

export default function SubscriptionUpgrade({ 
  currentTier, 
  onUpgradeSuccess,
  trigger 
}: SubscriptionUpgradeProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [proration, setProration] = useState<ProrationCalculation | null>(null);
  const [loading, setLoading] = useState(false);
  const [upgrading, setUpgrading] = useState(false);
  const [downgradeValidation, setDowngradeValidation] = useState<any>(null);
  const [showDowngradeModal, setShowDowngradeModal] = useState(false);

  const currentTierData = SUBSCRIPTION_TIERS[currentTier.toLowerCase()];
  const availableTiers = Object.entries(SUBSCRIPTION_TIERS).filter(
    ([key]) => key !== currentTier.toLowerCase()
  );

  useEffect(() => {
    if (selectedTier && isOpen) {
      loadProrationPreview(selectedTier);
    }
  }, [selectedTier, isOpen]);

    const loadProrationPreview = async (newTier: string) => {
    if (!session?.user?.id) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/subscriptions/upgrade?newTier=${newTier}`);
      
      if (!response.ok) {
        // Handle different HTTP error statuses for preview
        if (response.status === 401) {
          toast.error('Please sign in to view upgrade options');
          return;
        } else if (response.status === 403) {
          toast.error('Access denied. Please contact support.');
          return;
        } else if (response.status >= 500) {
          toast.error('Server error. Please try again later.');
          return;
        }
      }

      const data = await response.json();

      if (data.success) {
        setProration(data.proration);
      } else {
        const errorMessage = data.error || 'Failed to load upgrade preview';
        toast.error(errorMessage);
        
        // Log detailed error for debugging
        console.error('Proration preview failed:', {
          error: data.error,
          details: data.details,
          newTier,
          userId: session?.user?.id
        });
      }
    } catch (error) {
      console.error('Error loading proration preview:', error);
      
      // Handle network errors
      if (error instanceof TypeError && error.message.includes('fetch')) {
        toast.error('Network error. Please check your connection and try again.');
      } else {
        toast.error('Failed to load upgrade preview. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async () => {
    if (!selectedTier || !session?.user?.id) return;

    // Check if this is a downgrade using tier order (not price)
    const TIER_ORDER = ['bronze', 'silver', 'gold', 'platinum'] as const;
    const currentRank = TIER_ORDER.indexOf(currentTier.toLowerCase() as any);
    const newRank = TIER_ORDER.indexOf(selectedTier.toLowerCase() as any);
    const isDowngrade = newRank < currentRank;
    
    if (isDowngrade) {
      // Validate downgrade first
      try {
        const validationResponse = await fetch('/api/subscription/validate-downgrade', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ newTier: selectedTier })
        });

        const validationData = await validationResponse.json();
        setDowngradeValidation(validationData);
        
        if (!validationData.canDowngrade) {
          // Show downgrade validation modal with new period restriction info
          setDowngradeValidation(validationData);
          setShowDowngradeModal(true);
          return;
        }
      } catch (error) {
        console.error('Error validating downgrade:', error);
        toast.error('Failed to validate downgrade. Please try again.');
        return;
      }
    }

    // Proceed with upgrade/downgrade
    await performUpgrade();
  };

  const performUpgrade = async (autoDeactivatePolls: boolean = false) => {
    if (!selectedTier || !session?.user?.id) return;

    setUpgrading(true);
    try {
      const response = await fetch('/api/subscriptions/upgrade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          newTier: selectedTier,
          autoDeactivatePolls 
        })
      });

      if (!response.ok) {
        // Handle different HTTP error statuses
        if (response.status === 401) {
          toast.error('Please sign in to upgrade your subscription');
          return;
        } else if (response.status === 403) {
          toast.error('Access denied. Please contact support.');
          return;
        } else if (response.status === 429) {
          toast.error('Too many requests. Please try again later.');
          return;
        } else if (response.status >= 500) {
          toast.error('Server error. Please try again later or contact support.');
          return;
        }
      }

      const data = await response.json();

      if (data.success) {
        const TIER_ORDER = ['bronze', 'silver', 'gold', 'platinum'] as const;
        const currentRank = TIER_ORDER.indexOf(currentTier.toLowerCase() as any);
        const newRank = TIER_ORDER.indexOf(selectedTier.toLowerCase() as any);
        const isDowngrade = newRank < currentRank;
        const message = isDowngrade ? 'Subscription downgraded successfully!' : 'Subscription upgraded successfully!';
        toast.success(message);
        setIsOpen(false);
        setSelectedTier(null);
        setProration(null);
        setDowngradeValidation(null);
        setShowDowngradeModal(false);
        onUpgradeSuccess?.();
      } else {
        // Handle specific error messages from the server
        const errorMessage = data.error || 'Failed to upgrade subscription';
        toast.error(errorMessage);
        
        // Log detailed error for debugging
        console.error('Subscription upgrade failed:', {
          error: data.error,
          details: data.details,
          newTier: selectedTier,
          userId: session?.user?.id
        });
      }
    } catch (error) {
      console.error('Error upgrading subscription:', error);
      
      // Handle network errors
      if (error instanceof TypeError && error.message.includes('fetch')) {
        toast.error('Network error. Please check your connection and try again.');
      } else {
        toast.error('An unexpected error occurred. Please try again or contact support.');
      }
    } finally {
      setUpgrading(false);
    }
  };

  const handleDowngradeConfirm = (autoDeactivate: boolean) => {
    performUpgrade(autoDeactivate);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(new Date(date));
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" className="border-primary text-primary hover:bg-primary/10">
            {t('settings.upgradePlan')}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold" style={{ color: colors.text.primary }}>
            {t('settings.upgradeSubscription')}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Current Plan */}
          <Card style={{ backgroundColor: colors.background.tertiary, borderColor: colors.ui.border }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ color: colors.text.primary }}>
                {currentTierData.icon}
                {t('settings.currentPlanLabel')}: {currentTierData.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <span style={{ color: colors.text.secondary }}>
                  {currentTierData.price === 0 ? 'Free' : formatCurrency(currentTierData.price)}/month
                </span>
                <Badge variant="secondary">{t('settings.active')}</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Available Upgrades */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold" style={{ color: colors.text.primary }}>{t('settings.availableUpgrades')}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableTiers.map(([key, tier]) => (
                <Card 
                  key={key}
                  className={`cursor-pointer transition-all ${
                    selectedTier === key 
                      ? 'border-primary bg-primary/10' 
                      : 'bg-gray-800 border-gray-700 hover:border-gray-600'
                  }`}
                  onClick={() => setSelectedTier(key)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`bg-gradient-to-r ${tier.color} p-2 rounded-lg`}>
                        {tier.icon}
                      </div>
                      <div>
                        <h4 className="font-semibold text-white">{tier.name}</h4>
                        <p className="text-sm text-gray-400">
                          {formatCurrency(tier.price)}/month
                          <span className="ml-2 text-xs text-green-400">or save 5% yearly</span>
                        </p>
                      </div>
                    </div>
                    <ul className="space-y-1">
                      {tier.features.slice(0, 3).map((feature, index) => (
                        <li key={index} className="flex items-center gap-2 text-sm text-gray-300">
                          <Check className="w-4 h-4 text-green-400" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Proration Preview */}
          {selectedTier && proration && (
            <Card className="bg-blue-900/20 border-blue-500/30">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  {t('settings.upgradePreview')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-400">{t('settings.currentPlanLabel')}</p>
                    <p className="text-white font-medium">{proration.currentTier}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">New Plan</p>
                    <p className="text-white font-medium">{proration.newTier}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Credit for Unused Days</p>
                    <p className="text-green-400 font-medium">
                      {formatCurrency(proration.credit)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400">New Plan Charge</p>
                    <p className="text-blue-400 font-medium">
                      {formatCurrency(proration.newCharge)}
                    </p>
                  </div>
                </div>
                
                <div className="border-t border-blue-500/30 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-white">Net Charge</span>
                    <span className="text-2xl font-bold text-white">
                      {formatCurrency(proration.netCharge)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-400 mt-1">
                    This amount will be charged immediately. Your new plan will be active until {formatDate(proration.currentEndDate)}.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 justify-end">
            <Button 
              variant="outline" 
              onClick={() => setIsOpen(false)}
              disabled={upgrading}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleUpgrade}
              disabled={!selectedTier || upgrading || loading}
              className="bg-primary hover:bg-primary/90"
            >
              {upgrading ? t('settings.upgrading') : t('settings.confirmUpgrade')}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    {/* Downgrade Validation Modal */}
    {downgradeValidation && (
      <DowngradeValidationModal
        isOpen={showDowngradeModal}
        onClose={() => setShowDowngradeModal(false)}
        validation={downgradeValidation}
        newTier={selectedTier || ''}
        onConfirmDowngrade={handleDowngradeConfirm}
        isLoading={upgrading}
      />
    )}
    </>
  );
}
