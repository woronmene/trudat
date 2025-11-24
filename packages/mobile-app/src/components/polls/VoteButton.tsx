import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { useSession } from '@/hooks/useSession';
import { useLocation } from '@/hooks/useLocation';
import { Ionicons } from '@expo/vector-icons';
import { Poll } from '@/types/poll';

interface VoteButtonProps {
  poll: Poll;
  onPress: () => void;
  disabled?: boolean;
  disabledReason?: string;
}

export const VoteButton: React.FC<VoteButtonProps> = ({
  poll,
  onPress,
  disabled = false,
  disabledReason,
}) => {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { session, canVote, getVerificationStatus } = useSession();
  const { isLocationEnabled } = useLocation();

  const { emailVerified, phoneVerified } = getVerificationStatus();
  const isPollEnded = poll.status === 'ended';
  const isPollArchived = poll.status === 'archived';

  const isButtonDisabled = disabled || !canVote() || !isLocationEnabled || isPollEnded || isPollArchived;

  const getDisabledReason = () => {
    if (isPollArchived) return t('poll_archived');
    if (isPollEnded) return t('poll_ended');
    if (!emailVerified) return t('verify_email_to_vote');
    if (!phoneVerified) return t('verify_phone_to_vote');
    if (!isLocationEnabled) return t('enable_location_to_vote');
    return disabledReason;
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.button,
          {
            backgroundColor: isButtonDisabled ? colors.text.muted : colors.brand.primary,
          },
        ]}
        onPress={onPress}
        disabled={isButtonDisabled}
      >
        <Text
          style={[
            styles.buttonText,
            {
              color: isButtonDisabled ? colors.text.muted : colors.text.inverse,
            },
          ]}
        >
          {t('vote')}
        </Text>
      </TouchableOpacity>
      {isButtonDisabled && (
        <View style={styles.infoContainer}>
          <Ionicons name="information-circle" size={16} color={colors.text.muted} />
          <Text style={[styles.infoText, { color: colors.text.muted }]}>
            {getDisabledReason()}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoText: {
    fontSize: 12,
  },
}); 