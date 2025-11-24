import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useSession } from '@/hooks/useSession';

const plans = [
  {
    name: 'Free',
    price: '$0',
    features: {
      'Vote on polls': true,
      'View poll results': true,
      'Basic analytics': false,
      'Advanced analytics': false,
      'API access': false,
      'Priority support': false,
      'Custom branding': false,
      'Export data': false,
    }
  },
  {
    name: 'Silver',
    price: '$9.99/month',
    features: {
      'Vote on polls': true,
      'View poll results': true,
      'Basic analytics': true,
      'Advanced analytics': false,
      'API access': false,
      'Priority support': false,
      'Custom branding': false,
      'Export data': false,
    }
  },
  {
    name: 'Gold',
    price: '$19.99/month',
    features: {
      'Vote on polls': true,
      'View poll results': true,
      'Basic analytics': true,
      'Advanced analytics': true,
      'API access': true,
      'Priority support': false,
      'Custom branding': false,
      'Export data': true,
    }
  },
  {
    name: 'Platinum',
    price: '$49.99/month',
    features: {
      'Vote on polls': true,
      'View poll results': true,
      'Basic analytics': true,
      'Advanced analytics': true,
      'API access': true,
      'Priority support': true,
      'Custom branding': true,
      'Export data': true,
    }
  }
];

export default function SubscriptionCompareScreen() {  const { colors } = useTheme();

  const { colors } = useTheme();
  const { data: session } = useSession();
  const currentLevel = session?.user?.userLevel?.toLowerCase() || 'silver';

  const getFeatureIcon = (hasFeature: boolean) => {
    if (hasFeature) {
      return <Ionicons name="checkmark" size={20} color={colors.text.secondary} />;
    } else {
      return <Ionicons name="close" size={20} color={colors.text.secondary} />;
    }
  };

  const getPlanStyle = (planName: string) => {
    const isCurrentPlan = planName.toLowerCase() === currentLevel;
    return {
      backgroundColor: isCurrentPlan ? colors.brand.primary : colors.background.secondary,
      borderColor: isCurrentPlan ? colors.brand.primary : colors.ui.border,
    };
  };

  const getPlanTextStyle = (planName: string) => {
    const isCurrentPlan = planName.toLowerCase() === currentLevel;
    return {
      color: isCurrentPlan ? colors.text.primary : colors.text.primary,
    };
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text.primary }]}>Compare Plans</Text>
        
        <View style={styles.plansContainer}>
          {plans.map((plan) => (
            <View
              key={plan.name}
              style={[
                styles.planCard,
                getPlanStyle(plan.name),
                { borderWidth: 1 }
              ]}
            >
              <View style={styles.planHeader}>
                <Text style={[styles.planName, getPlanTextStyle(plan.name)]}>
                  {plan.name}
                </Text>
                <Text style={[styles.planPrice, getPlanTextStyle(plan.name)]}>
                  {plan.price}
                </Text>
              </View>
              
              <View style={styles.featuresList}>
                {Object.entries(plan.features).map(([feature, hasFeature]) => (
                  <View key={feature} style={styles.featureItem}>
                    {getFeatureIcon(hasFeature)}
                    <Text style={[styles.featureText, getPlanTextStyle(plan.name)]}>
                      {feature}
                    </Text>
                  </View>
                ))}
              </View>
              
              {plan.name.toLowerCase() === currentLevel && (
                <View style={[styles.currentPlanBadge, { backgroundColor: colors.text.secondary }]}>
                  <Text style={[styles.currentPlanText, { color: colors.text.primary }]}>
                    Current Plan
                  </Text>
                </View>
              )}
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  plansContainer: {
    gap: 16,
  },
  planCard: {
    borderRadius: 12,
    padding: 16,
  },
  planHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  planName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  planPrice: {
    fontSize: 18,
    fontWeight: '600',
  },
  featuresList: {
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureText: {
    fontSize: 14,
    flex: 1,
  },
  currentPlanBadge: {
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginTop: 16,
  },
  currentPlanText: {
    fontSize: 12,
    fontWeight: '600',
  },
}); 