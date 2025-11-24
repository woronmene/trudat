import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useTheme } from '@/contexts/MobileThemeContext';
import type { Poll } from '@/types/poll';
import type { UserLevel } from '@/types/user';

interface BarChartConsoleProps {
  poll: Poll;
  userLevel: UserLevel;
  isLoggedIn: boolean;
  isPollCreator: boolean;
  onLike: () => void;
  onDislike: () => void;
  onSubscribe: () => void;
  onShare: () => void;
  onQrCode: () => void;
  onTimeBar: () => void;
  onTrendAnalysis: () => void;
  onHeatMap: () => void;
  onAdvancedAnalytics: () => void;
  onDiscuss: () => void;
  hasForumAccess: boolean;
  hasTimeBarData: boolean;
  onToggleFullscreen: () => void;
  isFullscreen: boolean;
}

export default function BarChartConsole({
  poll,
  userLevel,
  isLoggedIn,
  isPollCreator,
  onLike,
  onDislike,
  onSubscribe,
  onShare,
  onQrCode,
  onTimeBar,
  onTrendAnalysis,
  onHeatMap,
  onAdvancedAnalytics,
  onDiscuss,
  hasForumAccess,
  hasTimeBarData,
  onToggleFullscreen,
  isFullscreen,
}: BarChartConsoleProps) {
  const { colors } = useTheme();
  
  const renderFeatureButton = (
    icon: string,
    label: string,
    onPress: () => void,
    disabled = false,
    isActive = false
  ) => (
      <TouchableOpacity
      style={[
        styles.featureButton,
        { 
          backgroundColor: colors.background.primary,
          borderColor: colors.ui.border
        },
        disabled && { 
          backgroundColor: colors.background.tertiary,
          borderColor: colors.ui.border
        },
        isActive && { 
          backgroundColor: colors.brand.primary + '20',
          borderColor: colors.brand.primary
        },
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <Icon name={icon} size={20} color={disabled ? colors.text.tertiary : isActive ? colors.brand.primary : colors.text.secondary} />
      <Text
        style={[
          styles.featureLabel,
          { color: colors.text.secondary },
          disabled && { color: colors.text.tertiary },
          isActive && { color: colors.brand.primary },
        ]}
      >
        {label}
      </Text>
      </TouchableOpacity>
  );

  const isBronzeUser = userLevel === 'BRONZE';

  return (
    <View style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      <View style={styles.row}>
        {renderFeatureButton('thumbs-up', 'Like', onLike, !isLoggedIn)}
        {renderFeatureButton('thumbs-down', 'Dislike', onDislike, !isLoggedIn)}
        {renderFeatureButton('bell', 'Subscribe', onSubscribe, !isLoggedIn)}
        {renderFeatureButton('share-2', 'Share', onShare)}
        {renderFeatureButton('maximize-2', isFullscreen ? 'Exit Fullscreen' : 'Fullscreen', onToggleFullscreen)}
      </View>

      <View style={styles.row}>
        {renderFeatureButton('qr-code', 'QR Code', onQrCode)}
        {renderFeatureButton('clock', 'TimeBar', onTimeBar, !hasTimeBarData)}
        {renderFeatureButton('trending-up', 'Trend Analysis', onTrendAnalysis, isBronzeUser)}
        {renderFeatureButton('map', 'HeatMap', onHeatMap, isBronzeUser)}
        {renderFeatureButton('bar-chart-2', 'Advanced Analytics', onAdvancedAnalytics, isBronzeUser)}
      </View>

      <View style={styles.row}>
        {renderFeatureButton('message-square', 'Discuss', onDiscuss, !hasForumAccess)}
        {isPollCreator && renderFeatureButton('edit', 'Edit Poll', () => {}, false)}
        {isPollCreator && renderFeatureButton('trash-2', 'Delete Poll', () => {}, false)}
        </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 8,
    gap: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  featureButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    gap: 4,
  },
  featureLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
}); 