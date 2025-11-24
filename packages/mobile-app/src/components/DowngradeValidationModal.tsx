import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/MobileThemeContext';

interface ActivePoll {
  id: string;
  title: string;
  userPollNumber: string;
  createdAt: Date;
  voteCount: number;
}

interface DowngradeValidation {
  canDowngrade: boolean;
  currentActivePolls: number;
  newTierLimit: number;
  excessPolls: number;
  activePolls: ActivePoll[];
  error?: string;
}

interface DowngradeValidationModalProps {
  visible: boolean;
  onClose: () => void;
  validation: DowngradeValidation;
  newTier: string;
  onConfirmDowngrade: (autoDeactivate: boolean) => void;
  isLoading?: boolean;
}

export default function DowngradeValidationModal({
  visible,
  onClose,
  validation,
  newTier,
  onConfirmDowngrade,
  isLoading = false
}: DowngradeValidationModalProps) {
  const { colors } = useTheme();
  const [autoDeactivate, setAutoDeactivate] = useState(false);

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleConfirm = () => {
    onConfirmDowngrade(autoDeactivate);
  };

  const handleAutoDeactivateToggle = () => {
    if (!autoDeactivate) {
      Alert.alert(
        'Auto-deactivate Polls',
        `This will automatically deactivate your ${validation.excessPolls} oldest polls to proceed with the downgrade. These polls will be archived but can be reactivated later if you upgrade again.`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Continue', onPress: () => setAutoDeactivate(true) }
        ]
      );
    } else {
      setAutoDeactivate(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.background.secondary }]}>
          <View style={styles.headerContent}>
            <AlertTriangle size={24} color={colors.text.warning} />
            <Text style={[styles.headerTitle, { color: colors.text.primary }]}>
              Subscription Downgrade
            </Text>
          </View>
          <TouchableOpacity onPress={onClose} disabled={isLoading}>
            <Text style={[styles.closeButton, { color: colors.text.secondary }]}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Summary Alert */}
          <View style={[
            styles.alert,
            {
              backgroundColor: validation.canDowngrade 
                ? colors.background.success 
                : colors.background.warning,
              borderColor: validation.canDowngrade 
                ? colors.border.success 
                : colors.border.warning
            }
          ]}>
            <AlertTriangle 
              size={20} 
              color={validation.canDowngrade ? colors.text.success : colors.text.warning} 
            />
            <Text style={[
              styles.alertText,
              { color: validation.canDowngrade ? colors.text.success : colors.text.warning }
            ]}>
              {validation.canDowngrade ? (
                `Ready to downgrade! You have ${validation.currentActivePolls} active polls, which is within the ${newTier} tier limit of ${validation.newTierLimit} polls.`
              ) : (
                `Cannot downgrade yet. You have ${validation.currentActivePolls} active polls, but the ${newTier} tier only allows ${validation.newTierLimit} polls. You need to deactivate ${validation.excessPolls} more polls.`
              )}
            </Text>
          </View>

          {/* Poll Limits Summary */}
          <View style={[styles.summaryContainer, { backgroundColor: colors.background.secondary }]}>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: colors.text.primary }]}>
                {validation.currentActivePolls}
              </Text>
              <Text style={[styles.summaryLabel, { color: colors.text.secondary }]}>
                Current Active
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: colors.text.primary }]}>
                {validation.newTierLimit}
              </Text>
              <Text style={[styles.summaryLabel, { color: colors.text.secondary }]}>
                {newTier} Tier Limit
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[
                styles.summaryValue,
                { color: validation.excessPolls > 0 ? colors.text.error : colors.text.success }
              ]}>
                {validation.excessPolls}
              </Text>
              <Text style={[styles.summaryLabel, { color: colors.text.secondary }]}>
                Excess Polls
              </Text>
            </View>
          </View>

          {/* Active Polls List */}
          {validation.activePolls.length > 0 && (
            <View style={[styles.pollsSection, { backgroundColor: colors.background.secondary }]}>
              <View style={styles.sectionHeader}>
                <Users size={20} color={colors.text.primary} />
                <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
                  Active Polls ({validation.activePolls.length})
                </Text>
              </View>
              
              {validation.activePolls.map((poll, index) => (
                <View
                  key={poll.id}
                  style={[
                    styles.pollItem,
                    {
                      backgroundColor: index < validation.excessPolls 
                        ? colors.background.warning 
                        : colors.background.success,
                      borderColor: index < validation.excessPolls 
                        ? colors.border.warning 
                        : colors.border.success
                    }
                  ]}
                >
                  <View style={styles.pollHeader}>
                    <Text style={[styles.pollTitle, { color: colors.text.primary }]}>
                      {poll.title}
                    </Text>
                    {index < validation.excessPolls && (
                      <View style={[styles.badge, { backgroundColor: colors.background.error }]}>
                        <Text style={[styles.badgeText, { color: colors.text.error }]}>
                          Will be deactivated
                        </Text>
                      </View>
                    )}
                  </View>
                  
                  <View style={styles.pollDetails}>
                    <View style={styles.pollDetail}>
                      <Calendar size={16} color={colors.text.secondary} />
                      <Text style={[styles.pollDetailText, { color: colors.text.secondary }]}>
                        {formatDate(poll.createdAt)}
                      </Text>
                    </View>
                    <View style={styles.pollDetail}>
                      <Users size={16} color={colors.text.secondary} />
                      <Text style={[styles.pollDetailText, { color: colors.text.secondary }]}>
                        {poll.voteCount} votes
                      </Text>
                    </View>
                    <Text style={[styles.pollNumber, { color: colors.text.secondary }]}>
                      #{poll.userPollNumber}
                    </Text>
                  </View>
                  
                  {index < validation.excessPolls && (
                    <Archive size={20} color={colors.text.warning} style={styles.archiveIcon} />
                  )}
                </View>
              ))}
            </View>
          )}

          {/* Auto-deactivate Option */}
          {validation.excessPolls > 0 && (
            <View style={[styles.autoDeactivateSection, { backgroundColor: colors.background.warning }]}>
              <TouchableOpacity
                style={styles.checkboxContainer}
                onPress={handleAutoDeactivateToggle}
                disabled={isLoading}
              >
                <View style={[
                  styles.checkbox,
                  {
                    backgroundColor: autoDeactivate ? colors.background.primary : 'transparent',
                    borderColor: colors.border.primary
                  }
                ]}>
                  {autoDeactivate && (
                    <CheckCircle size={16} color={colors.text.primary} />
                  )}
                </View>
                <View style={styles.checkboxContent}>
                  <Text style={[styles.checkboxTitle, { color: colors.text.primary }]}>
                    Auto-deactivate excess polls
                  </Text>
                  <Text style={[styles.checkboxDescription, { color: colors.text.secondary }]}>
                    Automatically deactivate the {validation.excessPolls} oldest polls to proceed with the downgrade. These polls will be archived but can be reactivated later if you upgrade again.
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>

        {/* Footer */}
        <View style={[styles.footer, { backgroundColor: colors.background.secondary }]}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton, { borderColor: colors.border.primary }]}
            onPress={onClose}
            disabled={isLoading}
          >
            <Text style={[styles.buttonText, { color: colors.text.primary }]}>
              Cancel
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.button,
              styles.confirmButton,
              {
                backgroundColor: validation.canDowngrade || autoDeactivate 
                  ? colors.background.primary 
                  : colors.background.disabled
              }
            ]}
            onPress={handleConfirm}
            disabled={isLoading || (!validation.canDowngrade && !autoDeactivate)}
          >
            {isLoading ? (
              <ActivityIndicator color={colors.text.primary} />
            ) : (
              <Text style={[styles.buttonText, { color: colors.text.primary }]}>
                {validation.canDowngrade 
                  ? 'Confirm Downgrade'
                  : `Downgrade & Deactivate ${validation.excessPolls} Polls`
                }
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeButton: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  alert: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    gap: 12,
  },
  alertText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  summaryLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  pollsSection: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  pollItem: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
  },
  pollHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  pollTitle: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  pollDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  pollDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pollDetailText: {
    fontSize: 12,
  },
  pollNumber: {
    fontSize: 12,
    marginLeft: 'auto',
  },
  archiveIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  autoDeactivateSection: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxContent: {
    flex: 1,
  },
  checkboxTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  checkboxDescription: {
    fontSize: 12,
    lineHeight: 16,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  confirmButton: {
    // backgroundColor handled dynamically
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
