import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useSession } from '@/hooks/useSession';
import { Ionicons } from '@expo/vector-icons';
import DowngradeValidationModal from './DowngradeValidationModal';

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
    icon: <Ionicons name="shield" size={24} color="#B45309" />,
    color: '#B45309'
  },
  silver: {
    name: 'Silver',
    price: 9.99,
    duration: 1,
    features: ['Geo data access', 'Extended analytics', 'No ads'],
    icon: <Ionicons name="star" size={24} color="#6B7280" />,
    color: '#6B7280'
  },
  gold: {
    name: 'Gold',
    price: 19.99,
    duration: 1,
    features: ['Sharing capabilities', 'Advanced analytics', 'Priority support'],
    icon: <Ionicons name="help-circle" size={24} color="#EAB308" />,
    color: '#EAB308'
  },
  platinum: {
    name: 'Platinum',
    price: 29.99,
    duration: 1,
    features: ['Admin features', 'Unlimited access', 'Dedicated support'],
    icon: <Ionicons name="help-circle" size={24} color="#A855F7" />,
    color: '#A855F7'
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
  const { colors } = useTheme();
  const { data: session } = useSession();
  const [isVisible, setIsVisible] = useState(false);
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
    if (selectedTier && isVisible) {
      loadProrationPreview(selectedTier);
    }
  }, [selectedTier, isVisible]);

  const loadProrationPreview = async (newTier: string) => {
    if (!session?.user?.id) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/subscriptions/upgrade?newTier=${newTier}`);
      
      if (!response.ok) {
        // Handle different HTTP error statuses for preview
        let errorMessage = 'Failed to load upgrade preview';
        if (response.status === 401) {
          errorMessage = 'Please sign in to view upgrade options';
        } else if (response.status === 403) {
          errorMessage = 'Access denied. Please contact support.';
        } else if (response.status >= 500) {
          errorMessage = 'Server error. Please try again later.';
        }
        Alert.alert('Error', errorMessage);
        return;
      }

      const data = await response.json();
      
      if (data.success) {
        setProration(data.proration);
      } else {
        const errorMessage = data.error || 'Failed to load upgrade preview';
        Alert.alert('Error', errorMessage);
        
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
      let errorMessage = 'Failed to load upgrade preview. Please try again.';
      if (error instanceof TypeError && error.message.includes('fetch')) {
        errorMessage = 'Network error. Please check your connection and try again.';
      }
      Alert.alert('Error', errorMessage);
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
          // Show downgrade validation modal
          setShowDowngradeModal(true);
          return;
        }
      } catch (error) {
        console.error('Error validating downgrade:', error);
        Alert.alert('Error', 'Failed to validate downgrade. Please try again.');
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
        let errorMessage = 'Failed to upgrade subscription';
        if (response.status === 401) {
          errorMessage = 'Please sign in to upgrade your subscription';
        } else if (response.status === 403) {
          errorMessage = 'Access denied. Please contact support.';
        } else if (response.status === 429) {
          errorMessage = 'Too many requests. Please try again later.';
        } else if (response.status >= 500) {
          errorMessage = 'Server error. Please try again later or contact support.';
        }
        Alert.alert('Error', errorMessage);
        return;
      }

      const data = await response.json();

      if (data.success) {
        const TIER_ORDER = ['bronze', 'silver', 'gold', 'platinum'] as const;
        const currentRank = TIER_ORDER.indexOf(currentTier.toLowerCase() as any);
        const newRank = TIER_ORDER.indexOf(selectedTier.toLowerCase() as any);
        const isDowngrade = newRank < currentRank;
        const message = isDowngrade ? 'Subscription downgraded successfully!' : 'Subscription upgraded successfully!';
        Alert.alert('Success', message);
        setIsVisible(false);
        setSelectedTier(null);
        setProration(null);
        setDowngradeValidation(null);
        setShowDowngradeModal(false);
        onUpgradeSuccess?.();
      } else {
        // Handle specific error messages from the server
        const errorMessage = data.error || 'Failed to upgrade subscription';
        Alert.alert('Error', errorMessage);
        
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
      let errorMessage = 'An unexpected error occurred. Please try again or contact support.';
      if (error instanceof TypeError && error.message.includes('fetch')) {
        errorMessage = 'Network error. Please check your connection and try again.';
      }
      Alert.alert('Error', errorMessage);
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
      <TouchableOpacity onPress={() => setIsVisible(true)}>
        {trigger || (
          <View style={[styles.triggerButton, { backgroundColor: colors.brand.primary }]}>
            <Text style={[styles.triggerButtonText, { color: colors.text.primary }]}>
              Upgrade Plan
            </Text>
          </View>
        )}
      </TouchableOpacity>

      <Modal
        visible={isVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsVisible(false)}
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.background.primary }]}>
          {/* Header */}
          <View style={[styles.header, { backgroundColor: colors.background.secondary }]}>
            <Text style={[styles.headerTitle, { color: colors.text.primary }]}>
              Upgrade Your Subscription
            </Text>
            <TouchableOpacity onPress={() => setIsVisible(false)}>
              <Ionicons name="close" size={24} color={colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content}>
            {/* Current Plan */}
            <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
              <View style={styles.sectionHeader}>
                {currentTierData.icon}
                <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
                  Current Plan: {currentTierData.name}
                </Text>
              </View>
              <View style={styles.planInfo}>
                <Text style={[styles.planPrice, { color: colors.text.secondary }]}>
                  {currentTierData.price === 0 ? 'Free' : formatCurrency(currentTierData.price)}/month
                </Text>
                <View style={[styles.badge, { backgroundColor: colors.brand.primary }]}>
                  <Text style={[styles.badgeText, { color: colors.text.primary }]}>Active</Text>
                </View>
              </View>
            </View>

            {/* Available Upgrades */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
                Available Upgrades
              </Text>
              <View style={styles.tiersContainer}>
                {availableTiers.map(([key, tier]) => (
                  <TouchableOpacity
                    key={key}
                    style={[
                      styles.tierCard,
                      { backgroundColor: colors.background.secondary },
                      selectedTier === key && { borderColor: colors.brand.primary, borderWidth: 2 }
                    ]}
                    onPress={() => setSelectedTier(key)}
                  >
                    <View style={styles.tierHeader}>
                      <View style={[styles.tierIcon, { backgroundColor: tier.color + '20' }]}>
                        {tier.icon}
                      </View>
                      <View>
                        <Text style={[styles.tierName, { color: colors.text.primary }]}>
                          {tier.name}
                        </Text>
                        <Text style={[styles.tierPrice, { color: colors.text.secondary }]}>
                          {formatCurrency(tier.price)}/month
                        </Text>
                      </View>
                    </View>
                    <View style={styles.tierFeatures}>
                      {tier.features.slice(0, 3).map((feature, index) => (
                        <View key={index} style={styles.featureItem}>
                          <Ionicons name="checkmark" size={16} color="#10B981" />
                          <Text style={[styles.featureText, { color: colors.text.secondary }]}>
                            {feature}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Proration Preview */}
            {selectedTier && proration && (
              <View style={[styles.section, { backgroundColor: '#1E3A8A20', borderColor: '#3B82F6' }]}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="alert-circle" size={20} color="#3B82F6" />
                  <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
                    Upgrade Preview
                  </Text>
                </View>
                
                <View style={styles.prorationGrid}>
                  <View style={styles.prorationItem}>
                    <Text style={[styles.prorationLabel, { color: colors.text.secondary }]}>
                      Current Plan
                    </Text>
                    <Text style={[styles.prorationValue, { color: colors.text.primary }]}>
                      {proration.currentTier}
                    </Text>
                  </View>
                  
                  <View style={styles.prorationItem}>
                    <Text style={[styles.prorationLabel, { color: colors.text.secondary }]}>
                      New Plan
                    </Text>
                    <Text style={[styles.prorationValue, { color: colors.text.primary }]}>
                      {proration.newTier}
                    </Text>
                  </View>
                  
                  <View style={styles.prorationItem}>
                    <Text style={[styles.prorationLabel, { color: colors.text.secondary }]}>
                      Credit for Unused Days
                    </Text>
                    <Text style={[styles.prorationValue, { color: '#10B981' }]}>
                      {formatCurrency(proration.credit)}
                    </Text>
                  </View>
                  
                  <View style={styles.prorationItem}>
                    <Text style={[styles.prorationLabel, { color: colors.text.secondary }]}>
                      New Plan Charge
                    </Text>
                    <Text style={[styles.prorationValue, { color: '#3B82F6' }]}>
                      {formatCurrency(proration.newCharge)}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.netChargeContainer}>
                  <Text style={[styles.netChargeLabel, { color: colors.text.primary }]}>
                    Net Charge
                  </Text>
                  <Text style={[styles.netChargeValue, { color: colors.text.primary }]}>
                    {formatCurrency(proration.netCharge)}
                  </Text>
                </View>
                
                <Text style={[styles.prorationNote, { color: colors.text.secondary }]}>
                  This amount will be charged immediately. Your new plan will be active until {formatDate(proration.currentEndDate)}.
                </Text>
              </View>
            )}
          </ScrollView>

          {/* Action Buttons */}
          <View style={[styles.footer, { backgroundColor: colors.background.secondary }]}>
            <TouchableOpacity
              style={[styles.footerButton, { backgroundColor: colors.text.secondary }]}
              onPress={() => setIsVisible(false)}
              disabled={upgrading}
            >
              <Text style={[styles.footerButtonText, { color: colors.text.primary }]}>
                Cancel
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.footerButton,
                { backgroundColor: colors.brand.primary },
                (!selectedTier || upgrading || loading) && { opacity: 0.5 }
              ]}
              onPress={handleUpgrade}
              disabled={!selectedTier || upgrading || loading}
            >
              <Text style={[styles.footerButtonText, { color: colors.text.primary }]}>
                {upgrading ? 'Upgrading...' : 'Confirm Upgrade'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Downgrade Validation Modal */}
      {downgradeValidation && (
        <DowngradeValidationModal
          visible={showDowngradeModal}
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

const styles = StyleSheet.create({
  triggerButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  triggerButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#374151',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  planInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  planPrice: {
    fontSize: 16,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  tiersContainer: {
    gap: 12,
  },
  tierCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#374151',
  },
  tierHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  tierIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  tierName: {
    fontSize: 16,
    fontWeight: '600',
  },
  tierPrice: {
    fontSize: 14,
  },
  tierFeatures: {
    gap: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    fontSize: 14,
    marginLeft: 8,
  },
  prorationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  prorationItem: {
    flex: 1,
    minWidth: '45%',
  },
  prorationLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  prorationValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  netChargeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#3B82F6',
    marginBottom: 8,
  },
  netChargeLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  netChargeValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  prorationNote: {
    fontSize: 12,
    lineHeight: 16,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#374151',
  },
  footerButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  footerButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
