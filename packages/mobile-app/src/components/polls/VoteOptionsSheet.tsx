import React, { useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { Poll, PollOption } from '@/types/poll';
import { BottomSheetModal, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface VoteOptionsSheetProps {
  poll: Poll;
  currentVote: string | null;
  onVote: (optionId: string) => void;
  onClose: () => void;
  bottomSheetRef: React.RefObject<BottomSheetModal>;
}

export const VoteOptionsSheet: React.FC<VoteOptionsSheetProps> = ({
  poll,
  currentVote,
  onVote,
  onClose,
  bottomSheetRef,
}) => {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const snapPoints = useMemo(() => ['50%', '75%'], []);

  const handleOptionPress = useCallback((option: PollOption) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    if (currentVote === option.id) {
      return;
    }

    Alert.alert(
      t('confirm_vote'),
      `${t('confirm_vote_message')} "${option.text}"?`,
      [
        {
          text: t('cancel'),
          style: 'cancel',
        },
        {
          text: t('vote'),
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            onVote(option.id);
            onClose();
          },
        },
      ]
    );
  }, [currentVote, onVote, onClose, t]);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
      />
    ),
    []
  );

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      index={0}
      snapPoints={snapPoints}
      backdropComponent={renderBackdrop}
      backgroundStyle={{
        backgroundColor: colors.background.primary,
      }}
      handleIndicatorStyle={{
        backgroundColor: colors.text.muted,
      }}
    >
      <View style={styles.container}>
        <Text style={[styles.title, { color: colors.text.primary }]}>
          {poll.title}
        </Text>
        {poll.description && (
          <Text style={[styles.description, { color: colors.text.secondary }]}>
            {poll.description}
          </Text>
        )}
        <View style={styles.optionsContainer}>
          {poll.options.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.option,
                {
                  backgroundColor: colors.background.card,
                  borderColor: currentVote === option.id ? colors.brand.primary : colors.ui.border,
                },
              ]}
              onPress={() => handleOptionPress(option)}
              disabled={currentVote === option.id}
            >
              <Text style={[styles.optionText, { color: colors.text.primary }]}>
                {option.text}
              </Text>
              {currentVote === option.id && (
                <Ionicons name="checkmark" size={20} color={colors.brand.primary} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    marginBottom: 24,
  },
  optionsContainer: {
    gap: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  optionText: {
    fontSize: 16,
    flex: 1,
  },
}); 