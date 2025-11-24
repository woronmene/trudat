import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Platform, Linking } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useSession } from '@/hooks/useSession';
import { useTranslation } from '@/contexts/MobileTranslationContext';

export default function AdvertiseScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { data: session } = useSession();

  // For MVP, point users to web purchase flow in-app browser
  const goToWeb = () => {
    const url = 'https://app.trudat.ai/ads/purchase';
    Linking.openURL(url);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background.primary }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: colors.text.primary }]}>{t('advertise.title')}</Text>
      <Text style={[styles.subtitle, { color: colors.text.secondary }]}>{t('advertise.subtitle')}</Text>

      <View style={[styles.card, { backgroundColor: colors.background.secondary, borderColor: colors.ui.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text.primary }]}>{t('advertise.createManageAds')}</Text>
        <Text style={[styles.cardText, { color: colors.text.secondary }]}>{t('advertise.webFlowDescription')}</Text>
        <TouchableOpacity style={[styles.button, { backgroundColor: colors.brand.primary }]} onPress={goToWeb}>
          <Text style={[styles.buttonText, { color: colors.text.inverse }]}>{t('advertise.openOnWeb')}</Text>
        </TouchableOpacity>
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
    fontSize: 22,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 4,
    marginBottom: 16,
    fontSize: 14,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  cardText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  button: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});


