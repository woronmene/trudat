import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Linking } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types/navigation';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'AboutUs'>;

const languagePaths = {
  'Spanish': '/es',
  'French': '/fr',
  'German': '/de',
  'Chinese': '/zh',
  'Italian': '/it',
  'Pidgin': '/pidgin',
  'Swahili': '/sw',
  'Portuguese': '/pt',
  'Russian': '/ru',
  'Japanese': '/ja',
  'Korean': '/ko',
  'Arabic': '/ar',
};

const languageNames = {
  'Spanish': 'Español',
  'French': 'Français',
  'German': 'Deutsch',
  'Chinese': '中文',
  'Italian': 'Italiano',
  'Pidgin': 'Pidgin',
  'Swahili': 'Kiswahili',
  'Portuguese': 'Português',
  'Russian': 'Русский',
  'Japanese': '日本語',
  'Korean': '한국어',
  'Arabic': 'العربية',
};

const languageFlags = {
  'Spanish': '🇪🇸',
  'French': '🇫🇷',
  'German': '🇩🇪',
  'Chinese': '🇨🇳',
  'Italian': '🇮🇹',
  'Pidgin': '🇳🇬',
  'Swahili': '🇹🇿',
  'Portuguese': '🇵🇹',
  'Russian': '🇷🇺',
  'Japanese': '🇯🇵',
  'Korean': '🇰🇷',
  'Arabic': '🇸🇦',
};

export default function AboutUsScreen() {  const { colors } = useTheme();

  const { colors } = useTheme();
  const { language } = useTranslation();
  const navigation = useNavigation<NavigationProp>();

  const handleOpenWebPage = async () => {
    try {
      await Linking.openURL('https://trudat.ai/about-us');
    } catch (error) {
      console.error('Failed to open URL:', error);
    }
  };

  const handleOpenTranslatedPage = async () => {
    const languagePath = languagePaths[language as keyof typeof languagePaths];
    if (languagePath) {
      const translatedUrl = `https://trudat.ai/about-us${languagePath}`;
      try {
        await Linking.openURL(translatedUrl);
      } catch (error) {
        console.error('Failed to open translated page:', error);
      }
    }
  };

  const renderTranslatedPageLink = () => {
    if (language === 'English') return null;

    const languagePath = languagePaths[language as keyof typeof languagePaths];
    const languageName = languageNames[language as keyof typeof languageNames];
    const languageFlag = languageFlags[language as keyof typeof languageFlags];

    if (!languagePath) return null;

    return (
      <TouchableOpacity
        style={[styles.translatedLink, { backgroundColor: colors.brand.primary }]}
        onPress={handleOpenTranslatedPage}
      >
        <View style={styles.translatedLinkContent}>
          <Text style={styles.languageFlag}>{languageFlag}</Text>
          <View style={styles.translatedLinkText}>
            <Text style={styles.translatedLinkTitle}>
              View in {languageName}
            </Text>
            <Text style={styles.translatedLinkSubtitle}>
              Ver en {languageName}
            </Text>
          </View>
        </View>
        <Ionicons name="open" size={16} color="#fff" />
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <View style={[styles.header, { backgroundColor: colors.background.secondary }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text.primary }]}>
          About TruDat
        </Text>
      </View>

      <ScrollView style={styles.content}>
        {renderTranslatedPageLink()}

        <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
            About Us
          </Text>
          <Text style={[styles.sectionText, { color: colors.text.secondary }]}>
            At TruDat, we believe in the power of collective voices. Our platform is built to give people a voice, whether it's for organizing protests, conducting polls, or simply understanding community sentiment. We empower individuals and organizations to make data-driven decisions with real and verified feedback from their communities.
          </Text>
        </View>

        <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
            What is TruDat?
          </Text>
          <View style={styles.featureGrid}>
            <View style={styles.featureItem}>
              <Text style={[styles.featureTitle, { color: colors.text.primary }]}>
                The Meaning of TruDat
              </Text>
              <Text style={[styles.featureText, { color: colors.text.secondary }]}>
                "TruDat" is a combination of "True" and "Data", representing our commitment to accuracy and authenticity in information collection and analysis.
              </Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={[styles.featureTitle, { color: colors.text.primary }]}>
                True Data
              </Text>
              <Text style={[styles.featureText, { color: colors.text.secondary }]}>
                We focus on providing verified and reliable data that reflects real people's opinions, not just numbers, but authentic stories and perspectives.
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
            Our Mission
          </Text>
          <Text style={[styles.sectionText, { color: colors.text.secondary }]}>
            Democratize access to reliable data and meaningful analytics, allowing every voice to be heard and every opinion to be counted. We believe that true data has the power to unite communities, inform decisions, and create positive change.
          </Text>
        </View>

        <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
            How It Works
          </Text>
          
          <View style={styles.featureItem}>
            <View style={styles.featureHeader}>
              <Ionicons name="shield" size={20} color={colors.brand.primary} />
              <Text style={[styles.featureTitle, { color: colors.text.primary }]}>
                Verified Voting
              </Text>
            </View>
            <Text style={[styles.featureText, { color: colors.text.secondary }]}>
              Our voting system ensures the authenticity and accuracy of every vote through identity verification, duplicate prevention, and total transparency.
            </Text>
          </View>

          <View style={styles.featureItem}>
            <View style={styles.featureHeader}>
              <Ionicons name="location" size={20} color={colors.brand.primary} />
              <Text style={[styles.featureTitle, { color: colors.text.primary }]}>
                Location Insights
              </Text>
            </View>
            <Text style={[styles.featureText, { color: colors.text.secondary }]}>
              We understand the importance of geographic context in opinions with precise vote mapping, regional trend analysis, and geographic data visualization.
            </Text>
          </View>

          <View style={styles.featureItem}>
            <View style={styles.featureHeader}>
              <Ionicons name="bar-chart" size={20} color={colors.brand.primary} />
              <Text style={[styles.featureTitle, { color: colors.text.primary }]}>
                Advanced Analytics
              </Text>
            </View>
            <Text style={[styles.featureText, { color: colors.text.secondary }]}>
              Comprehensive analytics tools that help you understand data and make informed decisions with real-time sentiment analysis and predictive modeling.
            </Text>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
            Security & Privacy
          </Text>
          <Text style={[styles.sectionText, { color: colors.text.secondary }]}>
            We prioritize the security and privacy of your data with industry-leading protection measures including end-to-end encryption, GDPR compliance, and anonymous voting options.
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.webButton, { backgroundColor: colors.brand.primary }]}
          onPress={handleOpenWebPage}
        >
          <Ionicons name="globe" size={16} color="#fff" />
          <Text style={styles.webButtonText}>View Full About Page</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  sectionText: {
    fontSize: 16,
    lineHeight: 24,
  },
  featureGrid: {
    gap: 16,
  },
  featureItem: {
    marginBottom: 16,
  },
  featureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  featureText: {
    fontSize: 14,
    lineHeight: 20,
  },
  translatedLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  translatedLinkContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  languageFlag: {
    fontSize: 24,
    marginRight: 12,
  },
  translatedLinkText: {
    flex: 1,
  },
  translatedLinkTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  translatedLinkSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
  },
  webButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
  },
  webButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});
